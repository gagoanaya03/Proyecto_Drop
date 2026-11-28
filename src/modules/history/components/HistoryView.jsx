import React from 'react';
import { History, RotateCcw, CheckCircle2, Clock } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';

export function HistoryView({ historyBatches = [], onUndoBatch }) {
  if (historyBatches.length === 0) {
    return (
      <div className="p-8 text-center text-neutralText-muted max-w-lg mx-auto">
        <History className="w-12 h-12 mx-auto text-neutralText-muted/50 mb-3" />
        <h3 className="text-base font-semibold text-graphite-800">No hay generaciones registradas</h3>
        <p className="text-xs mt-1">Los lotes de tallas generadas en esta sesión aparecerán aquí con opción de deshacer.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-graphite-900 tracking-tight">Historial de Generaciones de la Sesión</h2>
        <p className="text-xs text-neutralText-secondary mt-0.5">
          Trazabilidad completa de operaciones y control de cambios antes de la exportación final.
        </p>
      </div>

      <div className="space-y-3">
        {historyBatches.map((batch, index) => {
          const isLatest = index === 0;

          return (
            <div
              key={batch.id || index}
              className="p-4 bg-surface border border-border rounded-xl shadow-xs flex items-center justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-graphite-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-4 h-4 text-graphite-700" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-graphite-900">
                      {batch.action}
                    </span>
                    <Badge variant={isLatest ? 'dark' : 'neutral'} size="sm">
                      {batch.rowsCount} tallas
                    </Badge>
                  </div>
                  <div className="text-xs text-neutralText-secondary mt-1">
                    Modelo: <span className="font-mono text-graphite-900">{batch.modelCode}</span> &middot; Códigos generados: <span className="font-mono text-graphite-900">{batch.firstCode}</span> &rarr; <span className="font-mono text-graphite-900">{batch.lastCode}</span>
                  </div>
                  <div className="text-[11px] text-neutralText-muted mt-0.5">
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
        })}
      </div>
    </div>
  );
}
