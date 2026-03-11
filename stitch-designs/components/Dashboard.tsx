// Screen: PDF Upload and ETL Processing Screen
// Stitch Project: 16250453111682804296
// Screen ID: 0c16d81196cc4debb3d7451ae30838eb

import React, { useState } from 'react';
import { Upload, FileText, MoreHorizontal, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

const processingFiles = [
  {
    id: 1,
    name: 'informe_financiero_q3.pdf',
    size: '2.4 MB',
    progress: 65,
    status: 'Extrayendo texto',
    statusColor: 'text-blue-600 bg-blue-50',
  },
  {
    id: 2,
    name: 'contrato_servicio_v2.pdf',
    size: '1.1 MB',
    progress: 30,
    status: 'Mapeando datos',
    statusColor: 'text-amber-600 bg-amber-50',
  },
  {
    id: 3,
    name: 'factura_1024.pdf',
    size: '850 KB',
    progress: 100,
    status: 'Completado',
    statusColor: 'text-emerald-600 bg-emerald-50',
  },
];

export default function Dashboard() {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Procesamiento de Documentos</h2>
        <p className="text-slate-500">Sube tus archivos para análisis automático e integración de datos.</p>
      </header>

      {/* Drop Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative mb-12 p-12 border-2 border-dashed rounded-3xl transition-all duration-300 flex flex-col items-center justify-center text-center ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); }}
      >
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mb-6 shadow-lg shadow-blue-200">
          <Upload className="text-white w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Arrastra tu PDF aquí o haz clic para buscar</h3>
        <p className="text-slate-500 mb-8 max-w-xs">Soporta archivos PDF de hasta 50MB. Los datos se procesarán automáticamente.</p>
        <button className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-md active:scale-95">
          Seleccionar Archivo
        </button>
      </motion.div>

      {/* Real-time processing list */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-slate-900">Procesamiento en tiempo real</h3>
          <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">3 archivos activos</span>
        </div>
        <div className="space-y-4">
          {processingFiles.map((file, index) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all"
            >
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <FileText className="text-red-500 w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900 truncate">{file.name}</h4>
                  <span className="text-slate-400 text-sm">{file.size}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${file.progress}%` }}
                      className={`h-full rounded-full ${file.progress === 100 ? 'bg-emerald-500' : 'bg-blue-600'}`}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-600 w-10">{file.progress}%</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap flex items-center gap-2 ${file.statusColor}`}>
                  {file.progress < 100 ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                  {file.status}
                </span>
                <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
