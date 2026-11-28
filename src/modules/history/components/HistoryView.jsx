import React from 'react';
import { History, RotateCcw, Clock, HardDrive, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { formatBytes } from '../../backup/services/backupService.js';

export function HistoryView({ 
  historyBatches = [], 
  onUndoBatch,
  activeBackup,
  onRestoreBackup,
  onClearBackup
}) {
  const backupSize = activeBackup
    ? formatBytes(
        (activeBackup.workbookBuffer ? activeBackup.workbookBuffer.byteLength : 0) +
        JSON.stringify(activeBackup.rows || []).length
      )
    : '0 KB';

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-graphite-900 tracking-tight">Historial de Operaciones y Respaldo</h2>
        <p className="text-xs text-neutralText-secondary mt-0.5">
          Trazabilidad completa de operaciones, control de cambios y copia de seguridad de la sesión.
        </p>
      </div>

      {/* Tarjeta de Respaldo Local / Copia de Seguridad */}
      <div className="p-5 bg-surface border border-border/90 rounded-2xl shadow-xs space-y-3">
        <div className="flex items-start justify-between gap-4 flex-wrap sm:flex-nowrap">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-graphite-100 text-graphite-900 border border-border/80 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
              <HardDrive className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-graphite-950 tracking-tight">
                  Copia de Seguridad de Sesión
                </span>
                <Badge variant={activeBackup ? 'dark' : 'neutral'} size="sm">
                  {activeBackup ? `${activeBackup.rowCount} registros` : 'Vacía'}
                </Badge>
              </div>
              {activeBackup ? (
                <>
                  <p className="text-xs text-neutralText-secondary mt-1">
                    Copia activa guardada localmente de <span className="font-semibold text-graphite-900">{activeBackup.filename}</span> ({backupSize}).
                  </p>
                  <p className="text-[11px] text-neutralText-muted font-mono mt-1">
                    Última actualización: {new Date(activeBackup.updatedAt).toLocaleString()}
                  </p>
                </>
              ) : (
                <p className="text-xs text-neutralText-muted italic mt-1 leading-relaxed">
                  No hay una copia de seguridad almacenada en este momento. Al trabajar con una plantilla, se guardará aquí automáticamente.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            {activeBackup && onRestoreBackup && (
              <Button
                variant="primary"
                size="sm"
                icon={RotateCcw}
                onClick={onRestoreBackup}
                title="Restaurar esta sesión en la tabla"
              >
                Restaurar
              </Button>
            )}
            {activeBackup && onClearBackup && (
              <Button
                variant="danger-soft"
                size="sm"
                icon={Trash2}
                onClick={onClearBackup}
                title="Borrar copia de seguridad para liberar memoria"
              >
                Liberar Memoria
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Lotes de Tallas Generadas */}
      <div className="space-y-3.5">
        <h3 className="text-sm font-bold text-graphite-900 flex items-center gap-2">
          <History className="w-4 h-4 text-graphite-700" />
          <span>Lotes Generados en la Sesión Activa</span>
        </h3>

        {historyBatches.length === 0 ? (
          <div className="p-8 text-center text-neutralText-muted bg-surface border border-border/80 rounded-2xl shadow-2xs">
            <Clock className="w-8 h-8 mx-auto text-neutralText-muted/40 mb-2" />
            <p className="text-xs font-semibold text-graphite-800">No hay lotes generados aún en esta sesión</p>
            <p className="text-[11px] text-neutralText-muted mt-1">
              Al usar "Generar Tallas Faltantes" o "+ Siguiente Talla", cada lote generado quedará registrado aquí.
            </p>
          </div>
        ) : (
          historyBatches.map((batch, index) => {
            const isLatest = index === 0;

            return (
              <div
                key={batch.id || index}
                className="p-4.5 bg-surface border border-border/80 rounded-2xl shadow-2xs flex items-center justify-between gap-4 transition-all hover:border-graphite-300"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-xl bg-graphite-100 flex items-center justify-center shrink-0 mt-0.5 text-graphite-800 border border-border/60">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-graphite-950">
                        {batch.action}
                      </span>
                      <Badge variant={isLatest ? 'dark' : 'neutral'} size="sm">
                        {batch.rowsCount} tallas
                      </Badge>
                    </div>
                    <div className="text-xs text-neutralText-secondary mt-1">
                      Modelo: <span className="font-mono text-graphite-900 font-medium">{batch.modelCode}</span> &middot; Códigos generados: <span className="font-mono text-graphite-900 font-medium">{batch.firstCode}</span> &rarr; <span className="font-mono text-graphite-900 font-medium">{batch.lastCode}</span>
                    </div>
                    <div className="text-[11px] text-neutralText-muted font-mono mt-1">
                      {new Date(batch.timestamp).toLocaleTimeString()} &middot; Tallas: {batch.sizes.join(', ')}
                    </div>
                  </div>
                </div>

                {isLatest && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={RotateCcw}
                    onClick={() => onUndoBatch(batch.id)}
                  >
                    Deshacer este lote
                  </Button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
