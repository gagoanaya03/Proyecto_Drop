import React from 'react';
import { RotateCcw, Trash2, Clock, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { formatBytes } from '../services/backupService.js';

export function SessionBackupBanner({
  backup,
  onRestore,
  onDiscard,
  isRestoring
}) {
  if (!backup) return null;

  const formattedDate = backup.updatedAt ? new Date(backup.updatedAt).toLocaleString() : 'Reciente';
  const bufferLength = backup.workbookBuffer
    ? (backup.workbookBuffer.byteLength || backup.workbookBuffer.length || 0)
    : 0;
  const rowsLength = backup.rows ? JSON.stringify(backup.rows).length : 0;
  const estimatedSize = formatBytes(bufferLength + rowsLength);

  return (
    <div className="w-full max-w-2xl mx-auto mb-6 p-4.5 rounded-2xl bg-amber-50/70 border border-amber-200/90 shadow-sm animate-fade-in text-xs text-amber-950">
      <div className="flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-800 shadow-2xs">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-graphite-950">
                Copia de Seguridad de Sesión Detectada
              </h4>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-200/70 text-amber-900 border border-amber-300">
                {backup.rowCount} registros
              </span>
            </div>
            <p className="text-neutralText-secondary mt-1 leading-relaxed">
              Al refrescar la pantalla el espacio se inició limpio, pero se conservó tu última sesión de trabajo como respaldo local.
            </p>
            <div className="flex items-center gap-3 mt-2 text-[11px] text-neutralText-muted font-mono flex-wrap">
              <span className="flex items-center gap-1 text-graphite-800">
                <FileSpreadsheet className="w-3.5 h-3.5 text-graphite-600" />
                {backup.filename}
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
              <span>&bull;</span>
              <span>Memoria ocupada: {estimatedSize}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 mt-4 pt-3 border-t border-amber-200/70">
        <Button
          variant="outline"
          size="sm"
          icon={Trash2}
          onClick={onDiscard}
          className="text-xs text-red-700 hover:text-red-800 hover:bg-red-50 border-red-200"
          title="Eliminar esta copia de seguridad para liberar memoria"
        >
          Borrar Copia y Liberar Memoria
        </Button>
        <Button
          variant="primary"
          size="sm"
          icon={RotateCcw}
          onClick={onRestore}
          disabled={isRestoring}
          className="text-xs"
        >
          {isRestoring ? 'Restaurando...' : 'Restaurar y Continuar Sesión'}
        </Button>
      </div>
    </div>
  );
}
