import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Record } from '../entities/record.entity';
import { PdfExtractorService } from '../services/pdf-extractor.service';
import * as path from 'path';
import * as fs from 'fs';

export interface AnalyticsResult {
  kpis: {
    total: number;
    totalAmount: number;
    pctActive: number;
    pendingCount: number;
    byStatus: { status: string; count: number; amount: number }[];
  };
  byMonth: { month: string; count: number; amount: number }[];
  topCategories: { category: string; amount: number; count: number }[];
}

@Injectable()
export class RecordsService {
  constructor(
    @InjectRepository(Record)
    private recordsRepository: Repository<Record>,
    private pdfExtractorService: PdfExtractorService,
  ) {}

  async findAll(): Promise<Record[]> {
    return this.recordsRepository.find({ order: { date: 'DESC' } });
  }

  async findOne(id: number): Promise<Record | null> {
    return this.recordsRepository.findOne({ where: { id } });
  }

  async create(createRecordDto: any): Promise<Record> {
    const recordData = {
      ...createRecordDto,
      date: createRecordDto.date instanceof Date
        ? createRecordDto.date
        : new Date(createRecordDto.date),
    };
    const record = this.recordsRepository.create(recordData);
    const saved = await this.recordsRepository.save(record);
    return Array.isArray(saved) ? saved[0] : saved;
  }

  async update(id: number, updateRecordDto: any): Promise<Record> {
    const updateData: any = { ...updateRecordDto };
    if (updateRecordDto.date && typeof updateRecordDto.date === 'string') {
      updateData.date = new Date(updateRecordDto.date);
    }
    await this.recordsRepository.update(id, updateData);
    const updated = await this.findOne(id);
    if (!updated) throw new Error('Record not found');
    return updated;
  }

  async remove(id: number): Promise<void> {
    await this.recordsRepository.delete(id);
  }

  /** Analytics: aggregated stats for dashboards */
  async getAnalytics(): Promise<AnalyticsResult> {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);

    // Run all queries in parallel
    const [total, totalAmountResult, byStatusRaw, byMonthRaw, topCategoriesRaw] =
      await Promise.all([
        this.recordsRepository.count(),

        this.recordsRepository
          .createQueryBuilder('r')
          .select('SUM(r.amount)', 'sum')
          .getRawOne(),

        this.recordsRepository
          .createQueryBuilder('r')
          .select('LOWER(r.status)', 'status')
          .addSelect('COUNT(*)', 'count')
          .addSelect('SUM(r.amount)', 'amount')
          .groupBy('LOWER(r.status)')
          .getRawMany(),

        this.recordsRepository
          .createQueryBuilder('r')
          .select("DATE_FORMAT(r.date, '%Y-%m')", 'month')
          .addSelect('COUNT(*)', 'count')
          .addSelect('SUM(r.amount)', 'amount')
          .where('r.date >= :from', { from: twelveMonthsAgo.toISOString().split('T')[0] })
          .groupBy("DATE_FORMAT(r.date, '%Y-%m')")
          .orderBy("DATE_FORMAT(r.date, '%Y-%m')", 'ASC')
          .getRawMany(),

        this.recordsRepository
          .createQueryBuilder('r')
          .select('r.category', 'category')
          .addSelect('SUM(r.amount)', 'amount')
          .addSelect('COUNT(*)', 'count')
          .groupBy('r.category')
          .orderBy('SUM(r.amount)', 'DESC')
          .limit(5)
          .getRawMany(),
      ]);

    const totalAmount = parseFloat(totalAmountResult?.sum ?? '0') || 0;

    const byStatus = byStatusRaw.map((row) => ({
      status: row.status as string,
      count: parseInt(row.count, 10),
      amount: parseFloat(row.amount) || 0,
    }));

    // Compute derived KPIs in the backend
    const activeCount = byStatus.find((s) => s.status === 'activo')?.count ?? 0;
    const pendingCount = byStatus.find((s) => s.status === 'pendiente')?.count ?? 0;
    const pctActive = total ? Math.round((activeCount / total) * 100) : 0;

    // Fill all 12 months so the frontend receives a complete series
    const now = new Date();
    const allMonths: string[] = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      allMonths.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    const monthMap = new Map(
      byMonthRaw.map((m) => [
        m.month as string,
        { count: parseInt(m.count, 10), amount: parseFloat(m.amount) || 0 },
      ]),
    );
    const byMonth = allMonths.map((month) => ({
      month,
      count: monthMap.get(month)?.count ?? 0,
      amount: monthMap.get(month)?.amount ?? 0,
    }));

    const topCategories = topCategoriesRaw.map((row) => ({
      category: row.category as string,
      amount: parseFloat(row.amount) || 0,
      count: parseInt(row.count, 10),
    }));

    return {
      kpis: { total, totalAmount, pctActive, pendingCount, byStatus },
      byMonth,
      topCategories,
    };
  }

  private saveJsonFile(data: any[], filePath: string): void {
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
      console.error(`Error al guardar JSON ${filePath}:`, error);
    }
  }

  private saveCsvFile(data: any[], filePath: string): void {
    try {
      if (data.length === 0) { fs.writeFileSync(filePath, '', 'utf8'); return; }
      const headers = Object.keys(data[0]);
      const csvRows = [headers.join(',')];
      for (const row of data) {
        const values = headers.map((h) => {
          const v = row[h];
          if (v === null || v === undefined) return '';
          const s = String(v);
          return s.includes(',') || s.includes('"') || s.includes('\n')
            ? `"${s.replace(/"/g, '""')}"`
            : s;
        });
        csvRows.push(values.join(','));
      }
      fs.writeFileSync(filePath, csvRows.join('\n'), 'utf8');
    } catch (error) {
      console.error(`Error al guardar CSV ${filePath}:`, error);
    }
  }

  async ingestFromPdf(pdfBuffer: Buffer): Promise<{ imported: number; updated: number }> {
    const rawRecords = await this.pdfExtractorService.extractFromPdf(pdfBuffer);
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

    this.saveJsonFile(rawRecords, path.join(dataDir, 'raw.json'));
    this.saveCsvFile(rawRecords, path.join(dataDir, 'raw.csv'));

    const normalizedRecords = this.pdfExtractorService.normalizeRecords(rawRecords);
    this.saveJsonFile(normalizedRecords, path.join(dataDir, 'normalized.json'));
    this.saveCsvFile(normalizedRecords, path.join(dataDir, 'normalized.csv'));

    let imported = 0;
    let updated = 0;

    for (const normalized of normalizedRecords) {
      const existing = await this.recordsRepository.findOne({ where: { sourceId: normalized.sourceId } });
      const [year, month, day] = normalized.date.split('-').map(Number);
      const dateObj = new Date(year, month - 1, day);

      if (existing) {
        await this.recordsRepository.update(existing.id, {
          date: dateObj,
          category: normalized.category,
          amount: normalized.amount,
          status: normalized.status,
          description: normalized.description,
        });
        updated++;
      } else {
        await this.recordsRepository.save({
          sourceId: normalized.sourceId,
          date: dateObj,
          category: normalized.category,
          amount: normalized.amount,
          status: normalized.status,
          description: normalized.description,
        });
        imported++;
      }
    }

    return { imported, updated };
  }
}
