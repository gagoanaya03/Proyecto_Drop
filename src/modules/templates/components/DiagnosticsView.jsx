import React from 'react';
import { EXCEL_COLUMNS } from '../../../shared/constants/excelColumns';
import { CheckCircle2, FileSpreadsheet, Hash, Layers } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';

export function DiagnosticsView({ diagnostic, totalRows }) {
  if (!diagnostic) {
    return (
      <div className="p-8 text-center text-neutralText-muted max-w-lg mx-auto">
        <FileSpreadsheet className="w-12 h-12 mx-auto text-neutralText-muted/50 mb-3" />
        <h3 className="text-base font-semibold text-graphite-800">No hay plantilla cargada</h3>
        <p className="text-xs mt-1">Carga un archivo Excel (.xlsx) para ver el diagnóstico estructural y de compatibilidad.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-graphite-900 tracking-tight">Diagnóstico de Plantilla Empresarial</h2>
        <p className="text-xs text-neutralText-secondary mt-0.5">
          Verificación estructural, detección de correlativos y validación de 18 columnas.
        </p>
      </div>

      {/* Cards de Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4.5 bg-surface border border-border/80 rounded-2xl shadow-2xs hover:border-graphite-300 transition-colors">
          <div className="flex items-center justify-between text-neutralText-muted text-xs mb-1.5">
            <span className="font-medium">Archivo</span>
            <FileSpreadsheet className="w-4 h-4 text-graphite-600" />
          </div>
          <div className="text-sm font-bold text-graphite-950 truncate" title={diagnostic.filename}>
            {diagnostic.filename}
          </div>
          <div className="text-[11px] text-neutralText-muted mt-1 font-mono">
            Hoja: {diagnostic.sheetName}
          </div>
        </div>

        <div className="p-4.5 bg-surface border border-border/80 rounded-2xl shadow-2xs hover:border-graphite-300 transition-colors">
          <div className="flex items-center justify-between text-neutralText-muted text-xs mb-1.5">
            <span className="font-medium">Registros de Datos</span>
            <Layers className="w-4 h-4 text-graphite-600" />
          </div>
          <div className="text-xl font-bold text-graphite-950 font-mono">
            {totalRows}
          </div>
          <div className="text-[11px] text-neutralText-muted mt-1">
            Última fila con datos: #{diagnostic.lastDataRowNumber}
          </div>
        </div>

        <div className="p-4.5 bg-surface border border-border/80 rounded-2xl shadow-2xs hover:border-graphite-300 transition-colors">
          <div className="flex items-center justify-between text-neutralText-muted text-xs mb-1.5">
            <span className="font-medium">Último Código</span>
            <Hash className="w-4 h-4 text-graphite-600" />
          </div>
          <div className="text-xl font-bold text-graphite-950 font-mono">
            {diagnostic.lastCodigo}
          </div>
          <div className="text-[11px] text-neutralText-muted mt-1">
            Prefijo: {diagnostic.codePrefix} &middot; Padding: {diagnostic.codePadding} dígitos
          </div>
        </div>

        <div className="p-4.5 bg-surface border border-border/80 rounded-2xl shadow-2xs hover:border-graphite-300 transition-colors">
          <div className="flex items-center justify-between text-neutralText-muted text-xs mb-1.5">
            <span className="font-medium">Código de Almacén</span>
            <Hash className="w-4 h-4 text-graphite-600" />
          </div>
          <div className="text-xl font-bold text-graphite-950 font-mono">
            {diagnostic.lastAlmacenCodigo}
          </div>
          <div className="text-[11px] text-neutralText-muted mt-1">
            Preservado como texto estricto
          </div>
        </div>
      </div>

      {/* Checklist de 18 Columnas */}
      <div className="bg-surface border border-border rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-surface-subtle flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-semibold text-graphite-900 uppercase tracking-wider">
              Esquema Oficial de 18 Columnas (100% Compatible)
            </h3>
          </div>
          <Badge variant="neutral" size="sm">Exactitud Posicional A:R</Badge>
        </div>

        <div className="divide-y divide-border text-xs">
          {EXCEL_COLUMNS.map((col) => (
            <div key={col.key} className="px-5 py-2.5 flex items-center justify-between hover:bg-graphite-50/50">
              <div className="flex items-center gap-3">
                <span className="font-mono text-neutralText-muted w-6 text-center text-[11px]">
                  {String.fromCharCode(64 + col.index)}
                </span>
                <span className="font-mono font-medium text-graphite-900 text-xs">
                  {col.label}
                </span>
                <span className="text-neutralText-muted text-[11px]">
                  &mdash; {col.description}
                </span>
              </div>
              <Badge variant={col.isVariable ? 'dark' : 'neutral'} size="sm">
                {col.isVariable ? 'Variable' : 'Heredado'}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
