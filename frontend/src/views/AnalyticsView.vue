<template>
  <div class="analytics-page" :class="{ 'analytics-page--dark': settings.darkMode }">
    <!-- Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ settings.t('page_analytics') }}</h1>
        <nav class="breadcrumb">
          <span>{{ settings.t('admin_panel') }}</span>
          <span class="bc-sep">/</span>
          <span class="bc-cur">{{ settings.t('page_analytics') }}</span>
        </nav>
      </div>
      <button class="btn-refresh" @click="loadData" :disabled="loading">
        <v-icon size="16" :class="loading ? 'spin' : ''">mdi-refresh</v-icon>
        {{ settings.t('btn_refresh') }}
      </button>
    </div>

    <!-- Loading skeletons -->
    <template v-if="loading">
      <div class="kpi-grid">
        <div v-for="i in 4" :key="i" class="kpi-skeleton pulse"></div>
      </div>
      <div class="charts-grid">
        <div class="chart-skeleton pulse"></div>
        <div class="chart-skeleton pulse"></div>
        <div class="chart-skeleton pulse wide pulse"></div>
      </div>
    </template>

    <!-- Error state -->
    <div v-else-if="error" class="error-state">
      <v-icon size="48" color="#94a3b8">mdi-chart-bar-stacked</v-icon>
      <p>{{ settings.t('analytics_error') }}</p>
      <p class="error-hint">{{ error }}</p>
      <button class="btn-primary" @click="loadData">{{ settings.t('btn_retry') }}</button>
    </div>

    <template v-else-if="data">
      <!-- KPI Cards -->
      <div class="kpi-grid">
        <div class="kpi-card" v-for="kpi in kpis" :key="kpi.label">
          <div class="kpi-icon-wrap" :style="{ background: kpi.iconBg }">
            <v-icon :color="kpi.iconColor" size="26">{{ kpi.icon }}</v-icon>
          </div>
          <div class="kpi-body">
            <div class="kpi-value">{{ kpi.value }}</div>
            <div class="kpi-label">{{ kpi.label }}</div>
          </div>
          <div class="kpi-badge" :class="`kpi-badge--${kpi.trend}`">
            <v-icon size="13">{{ kpi.trend === 'up' ? 'mdi-trending-up' : 'mdi-minus' }}</v-icon>
            {{ kpi.trendText }}
          </div>
        </div>
      </div>

      <!-- Charts Row 1: Bar + Doughnut -->
      <div class="charts-grid">
        <!-- Bar chart: records by month -->
        <div class="chart-card">
          <div class="chart-head">
            <div>
              <div class="chart-title">{{ settings.t('chart_by_month') }}</div>
              <div class="chart-sub">{{ settings.t('chart_by_month_sub') }}</div>
            </div>
          </div>
          <div class="chart-body">
            <Bar :data="monthlyChartData" :options="barOptions" />
          </div>
        </div>

        <!-- Doughnut: by status -->
        <div class="chart-card">
          <div class="chart-head">
            <div>
              <div class="chart-title">{{ settings.t('chart_by_status') }}</div>
              <div class="chart-sub">{{ settings.t('chart_by_status_sub') }}</div>
            </div>
          </div>
          <div class="chart-body chart-body--doughnut">
            <Doughnut :data="statusChartData" :options="doughnutOptions" />
            <!-- Legend -->
            <div class="doughnut-legend">
              <div
                v-for="(item, i) in statusLegend"
                :key="item.label"
                class="legend-item"
              >
                <span class="legend-dot" :style="{ background: statusColors[i] }"></span>
                <span class="legend-label">{{ item.label }}</span>
                <span class="legend-value">{{ item.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Row 2: Horizontal bar — top categories -->
      <div class="chart-card chart-card--wide">
        <div class="chart-head">
          <div>
            <div class="chart-title">{{ settings.t('chart_top_cat') }}</div>
            <div class="chart-sub">{{ settings.t('chart_top_cat_sub') }}</div>
          </div>
        </div>
        <div class="chart-body chart-body--hbar">
          <Bar :data="categoriesChartData" :options="hBarOptions" />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'vue-chartjs';
import api from '../services/api';
import { useSettingsStore } from '../stores/settings';

const settings = useSettingsStore();

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend,
);

interface AnalyticsData {
  kpis: {
    total: number;
    totalAmount: number;
    byStatus: { status: string; count: number; amount: number }[];
  };
  byMonth: { month: string; count: number; amount: number }[];
  topCategories: { category: string; amount: number; count: number }[];
}

const data = ref<AnalyticsData | null>(null);
const loading = ref(false);
const error = ref('');

const statusColors = ['#2563eb', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6'];

const loadData = async () => {
  loading.value = true;
  error.value = '';
  try {
    const res = await api.get<AnalyticsData>('/records/analytics');
    data.value = res.data;
  } catch (e: any) {
    error.value = e.response?.data?.message || e.message || 'Error desconocido';
  } finally {
    loading.value = false;
  }
};

onMounted(loadData);

// ── KPI Cards ──
const kpis = computed(() => {
  if (!data.value) return [];
  const { total, totalAmount, byStatus } = data.value.kpis;
  const activeCount = byStatus.find((s) => s.status === 'activo')?.count ?? 0;
  const pctActive = total ? Math.round((activeCount / total) * 100) : 0;
  const pendingCount = byStatus.find((s) => s.status === 'pendiente')?.count ?? 0;

  return [
    {
      label: settings.t('kpi_total_records'),
      value: total.toLocaleString(),
      icon: 'mdi-file-document-multiple-outline',
      iconBg: 'rgba(37,99,235,0.18)',
      iconColor: '#60a5fa',
      trend: 'up', trendText: settings.t('kpi_total_hint'),
    },
    {
      label: settings.t('kpi_total_amount'),
      value: settings.currencySymbol + new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 }).format(totalAmount),
      icon: 'mdi-cash-multiple',
      iconBg: 'rgba(16,185,129,0.18)',
      iconColor: '#34d399',
      trend: 'up', trendText: settings.t('kpi_all_hint'),
    },
    {
      label: settings.t('kpi_active_pct'),
      value: `${pctActive}%`,
      icon: 'mdi-check-circle-outline',
      iconBg: 'rgba(5,150,105,0.18)',
      iconColor: '#6ee7b7',
      trend: pctActive > 50 ? 'up' : 'neutral',
      trendText: `${activeCount} ${settings.t('kpi_active_hint')}`,
    },
    {
      label: settings.t('kpi_pending'),
      value: pendingCount.toLocaleString(),
      icon: 'mdi-clock-outline',
      iconBg: 'rgba(217,119,6,0.18)',
      iconColor: '#fbbf24',
      trend: 'neutral', trendText: settings.t('kpi_pending_hint'),
    },
  ];
});

// ── Monthly bar chart ──
const monthlyChartData = computed(() => {
  if (!data.value) return { labels: [], datasets: [] };
  const months = data.value.byMonth;

  // Fill missing months in last 12
  const now = new Date();
  const allMonths: string[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    allMonths.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }

  const countMap = Object.fromEntries(months.map((m) => [m.month, m.count]));

  return {
    labels: allMonths.map((m) => {
      const [y, mo] = m.split('-');
      return new Date(parseInt(y ?? '2020'), parseInt(mo ?? '1') - 1).toLocaleString('es-ES', { month: 'short', year: '2-digit' });
    }),
    datasets: [
      {
        label: 'Registros',
        data: allMonths.map((m) => countMap[m] ?? 0),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
        borderSkipped: false,
        hoverBackgroundColor: '#2563eb',
      },
    ],
  };
});

const barOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1e293b',
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: settings.darkMode ? '#64748b' : '#94a3b8', font: { size: 11 } },
    },
    y: {
      grid: { color: settings.darkMode ? 'rgba(255,255,255,0.04)' : '#f1f5f9' },
      ticks: { color: settings.darkMode ? '#64748b' : '#94a3b8', font: { size: 11 }, stepSize: 1 },
      beginAtZero: true,
    },
  },
}));

// ── Doughnut: by status ──
const statusLegend = computed(() => {
  return data.value?.kpis.byStatus.map((s) => ({
    label: s.status.charAt(0).toUpperCase() + s.status.slice(1),
    count: s.count,
  })) ?? [];
});

const statusChartData = computed(() => {
  if (!data.value) return { labels: [], datasets: [] };
  const items = data.value.kpis.byStatus;
  return {
    labels: items.map((s) => s.status),
    datasets: [
      {
        data: items.map((s) => s.count),
        backgroundColor: statusColors.slice(0, items.length),
        borderWidth: 0,
        hoverOffset: 8,
      },
    ],
  };
});

const doughnutOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '68%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1e293b',
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      padding: 10,
      cornerRadius: 8,
    },
  },
}));

// ── Horizontal bar: top categories ──
const categoriesChartData = computed(() => {
  if (!data.value) return { labels: [], datasets: [] };
  const cats = data.value.topCategories;
  return {
    labels: cats.map((c) => c.category),
    datasets: [
      {
        label: 'Monto total ($)',
        data: cats.map((c) => c.amount),
        backgroundColor: cats.map((_, i) =>
          ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'][i] ?? '#bfdbfe'
        ),
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };
});

const hBarOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: 'y' as const,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#1e293b',
      titleColor: '#f1f5f9',
      bodyColor: '#94a3b8',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (ctx: any) => ` $${new Intl.NumberFormat('es-ES').format(ctx.raw)}`,
      },
    },
  },
  scales: {
    y: {
      grid: { display: false },
      ticks: { color: settings.darkMode ? '#94a3b8' : '#475569', font: { size: 12, weight: 600 as const } },
    },
    x: {
      grid: { color: settings.darkMode ? 'rgba(255,255,255,0.04)' : '#f1f5f9' },
      ticks: {
        color: settings.darkMode ? '#64748b' : '#94a3b8',
        font: { size: 11 },
        callback: (v: any) => '$' + new Intl.NumberFormat('es-ES', { notation: 'compact' }).format(v),
      },
      beginAtZero: true,
    },
  },
}));
</script>

<style scoped>
.analytics-page {
  padding: 32px;
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Header */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 4px;
  letter-spacing: -0.02em;
}

.analytics-page--dark .page-title { color: #f1f5f9; }
.analytics-page--dark .bc-cur { color: #94a3b8; }

.breadcrumb { font-size: 12.5px; color: #94a3b8; display: flex; align-items: center; gap: 6px; }
.bc-sep { color: #cbd5e1; }
.bc-cur { color: #334155; font-weight: 600; }

.btn-refresh {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  background: #fff;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
}
.btn-refresh:hover:not(:disabled) { background: #f8fafc; }
.btn-refresh:disabled { opacity: 0.5; cursor: not-allowed; }

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.kpi-card {
  background: #fff;
  border: 1px solid #f1f5f9;
  border-radius: 18px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  transition: box-shadow 0.15s, transform 0.15s;
}
.kpi-card:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.08); transform: translateY(-1px); }

/* Dark KPI card — premium style matching reference screenshot */
.analytics-page--dark .kpi-card {
  background: linear-gradient(145deg, #1e293b 0%, #0f172a 100%);
  border: 1px solid rgba(255,255,255,0.06);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.analytics-page--dark .kpi-card:hover {
  box-shadow: 0 8px 28px rgba(0,0,0,0.4);
  transform: translateY(-2px);
  border-color: rgba(255,255,255,0.1);
}

.kpi-icon-wrap {
  width: 52px; height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.analytics-page--dark .kpi-icon-wrap {
  /* icon bg already set inline with semi-transparent rgba */
  border-radius: 14px;
}

.kpi-value {
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.03em;
  line-height: 1;
}
.analytics-page--dark .kpi-value { color: #f1f5f9; }

.kpi-label {
  font-size: 13px;
  color: #64748b;
  margin-top: 2px;
}
.analytics-page--dark .kpi-label { color: #94a3b8; }

.kpi-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  width: fit-content;
}

.kpi-badge--up { background: #f0fdf4; color: #16a34a; }
.kpi-badge--neutral { background: #f8fafc; color: #64748b; }

/* Skeleton */
.kpi-skeleton {
  height: 148px;
  border-radius: 18px;
  background: #f1f5f9;
}
.analytics-page--dark .kpi-skeleton { background: #1e293b; }

.chart-skeleton {
  height: 320px;
  border-radius: 18px;
  background: #f1f5f9;
}
.analytics-page--dark .chart-skeleton { background: #1e293b; }

.pulse {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

/* Charts */
.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 900px) {
  .charts-grid { grid-template-columns: 1fr; }
}

.chart-card {
  background: #fff;
  border: 1px solid #f1f5f9;
  border-radius: 18px;
  padding: 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.analytics-page--dark .chart-card { background: #1e293b; border-color: #334155; }

/* chart-card--wide spans full width naturally in single-column layout */

.chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
}

.chart-title {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.analytics-page--dark .chart-title { color: #f1f5f9; }

.chart-sub {
  font-size: 12.5px;
  color: #94a3b8;
  margin-top: 2px;
}

.chart-body {
  height: 240px;
}

.chart-body--doughnut {
  display: flex;
  align-items: center;
  gap: 24px;
  height: auto;
}

.chart-body--doughnut > canvas {
  max-width: 180px;
}

.chart-body--hbar {
  height: 220px;
}

/* Doughnut legend */
.doughnut-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-label {
  flex: 1;
  color: #475569;
  text-transform: capitalize;
}
.analytics-page--dark .legend-label { color: #94a3b8; }

.legend-value {
  font-weight: 700;
  color: #0f172a;
}
.analytics-page--dark .legend-value { color: #f1f5f9; }

/* Error state */
.error-state {
  text-align: center;
  padding: 60px 20px;
  color: #94a3b8;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.error-hint { font-size: 12px; color: #cbd5e1; }

.btn-primary {
  padding: 10px 22px;
  background: #2563eb;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
  margin-top: 8px;
}

.btn-primary:hover { background: #1d4ed8; }

/* Spin */
@keyframes spin {
  to { transform: rotate(360deg); }
}
.spin { display: inline-block; animation: spin 0.8s linear infinite; }

/* ── Responsive ── */
@media (max-width: 768px) {
  .analytics-page { padding: 16px; gap: 20px; }
  .page-header { flex-direction: column; align-items: flex-start; gap: 10px; }
  .btn-refresh { align-self: flex-start; }
  .kpi-grid { grid-template-columns: 1fr 1fr; }
  .charts-grid { grid-template-columns: 1fr; }
}

@media (max-width: 480px) {
  .kpi-grid { grid-template-columns: 1fr; }
  .kpi-value { font-size: 22px; }
  .page-title { font-size: 20px; }
  .chart-body { height: 220px; }
  .chart-body--hbar { height: 160px; }
}
</style>
