import React from 'react';
import { RotateCcw, Trash2, Clock, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Banner } from '../../../components/ui/Banner';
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
    <Banner
      variant="neutral"
      icon={RotateCcw}
      title="Copia de Seguridad de Sesión Detectada"
      badgeText={`${backup.rowCount || 0} registros`}
      description="Al refrescar la pantalla el espacio se inició limpio, pero se conservó tu última sesión de trabajo como respaldo local en tu navegador."
      metadata={
        <>
          <span className="flex items-center gap-1.5 text-graphite-900 font-medium">
            <FileSpreadsheet className="w-3.5 h-3.5 text-graphite-600" />
            {backup.filename || 'Plantilla.xlsx'}
          </span>
          <span>&bull;</span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {formattedDate}
          </span>
          <span>&bull;</span>
          <span className="bg-graphite-100/90 px-2 py-0.5 rounded text-graphite-700 font-mono">
            Memoria ocupada: {estimatedSize}
          </span>
        </>
      }
      actions={
        <>
          <Button
            variant="danger-soft"
            size="sm"
            icon={Trash2}
            onClick={onDiscard}
            title="Eliminar esta copia de seguridad para liberar memoria local"
          >
            Borrar Copia y Liberar Memoria
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={RotateCcw}
            onClick={onRestore}
            isLoading={isRestoring}
          >
            {isRestoring ? 'Restaurando...' : 'Restaurar y Continuar Sesión'}
          </Button>
        </>
      }
    />
  );
}
