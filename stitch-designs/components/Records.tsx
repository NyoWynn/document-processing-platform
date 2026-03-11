// Screen: Modern Admin Panel Records View
// Stitch Project: 16250453111682804296
// Screen ID: 2287897a1f784880902322bca97360cd

import React from 'react';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

const records = [
  { id: '136', source: 'INV-2025-136', date: '17/11/2025', category: 'Gastos', amount: '$2707', status: 'cancelado', statusColor: 'bg-red-100 text-red-700' },
  { id: '135', source: 'INV-2025-135', date: '17/11/2025', category: 'Gastos', amount: '$2707', status: 'activo', statusColor: 'bg-emerald-100 text-emerald-700' },
  { id: '134', source: 'INV-2025-134', date: '17/11/2025', category: 'Gastos', amount: '$983', status: 'pendiente', statusColor: 'bg-amber-100 text-amber-700' },
  { id: '133', source: 'INV-2025-133', date: '17/11/2025', category: 'Gastos', amount: '$2707', status: 'activo', statusColor: 'bg-emerald-100 text-emerald-700' },
  { id: '130', source: 'INV-2025-132', date: '17/11/2025', category: 'Gastos', amount: '$2375', status: 'activo', statusColor: 'bg-emerald-100 text-emerald-700' },
  { id: '138', source: 'INV-2025-131', date: '17/11/2025', category: 'Gastos', amount: '$2707', status: 'activo', statusColor: 'bg-emerald-100 text-emerald-700' },
  { id: '137', source: 'INV-2025-130', date: '17/11/2025', category: 'Gastos', amount: '$2706', status: 'pendiente', statusColor: 'bg-amber-100 text-amber-700' },
  { id: '136', source: 'INV-2025-139', date: '17/11/2025', category: 'Gastos', amount: '$2705', status: 'pendiente', statusColor: 'bg-amber-100 text-amber-700' },
];

export default function Records() {
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <header className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Registros</h2>
          <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
            <span>Admin Panel</span>
            <span>/</span>
            <span className="text-slate-900 font-medium">Registros</span>
          </div>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 shadow-md active:scale-95 transition-all">
          <Plus className="w-5 h-5" /> Nuevo Registro
        </button>
      </header>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar registros..."
              className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 text-sm font-bold text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors">Activo</button>
            <button className="px-4 py-2 text-sm font-bold text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors">Pendiente</button>
            <button className="px-4 py-2 text-sm font-bold text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">Cancelado</button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-xs font-bold text-slate-500 uppercase tracking-wide">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Source ID</th>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Categoría</th>
                <th className="px-6 py-4">Monto</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4">Descripción</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((record, index) => (
                <motion.tr
                  key={`${record.id}-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03 }}
                  className="hover:bg-slate-50/50 group transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-medium text-slate-600">{record.id}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{record.source}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{record.date}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{record.category}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">{record.amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${record.statusColor}`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">Pago de gasto operativo</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-all">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-4 text-sm text-slate-600">
          <span>Items per page:</span>
          <select className="border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20">
            <option>25</option>
            <option>50</option>
            <option>100</option>
          </select>
          <span>1–25 of 250</span>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 hover:text-slate-900">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
