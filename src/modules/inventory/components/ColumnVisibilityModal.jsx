import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { EXCEL_COLUMNS } from '../../../shared/constants/excelColumns';
import { Columns3, Check, CheckSquare, Square, Eye, RotateCcw, Sparkles, Info } from 'lucide-react';
import { cn } from '../../../shared/utils/classNames';

const VARIABLE_KEYS = EXCEL_COLUMNS.filter(c => c.isVariable).map(c => c.key);
const ALL_KEYS = EXCEL_COLUMNS.map(c => c.key);

export function ColumnVisibilityModal({
  isOpen,
  onClose,
  visibleColumns = ALL_KEYS,
  onSaveVisibleColumns
}) {
  const [selectedKeys, setSelectedKeys] = useState(visibleColumns);

  // Sincronizar estado cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      setSelectedKeys(visibleColumns);
    }
  }, [isOpen, visibleColumns]);

  const toggleColumn = (key) => {
    setSelectedKeys(prev => {
      if (prev.includes(key)) {
        // No permitir desmarcar todas (debe quedar al menos 1 columna visible)
        if (prev.length <= 1) return prev;
        return prev.filter(k => k !== key);
      } else {
        return [...prev, key];
      }
    });
  };

  const handleSelectAll = () => {
    setSelectedKeys(ALL_KEYS);
  };

  const handleSelectVariablesOnly = () => {
    setSelectedKeys(VARIABLE_KEYS);
  };

  const handleReset = () => {
    setSelectedKeys(ALL_KEYS);
  };

  const handleSave = () => {
    onSaveVisibleColumns(selectedKeys);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configurar Columnas Visibles"
      subtitle="Personaliza qué columnas ver en la tabla de inventario para trabajar más cómodo."
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div className="text-xs text-neutralText-muted">
            <span className="font-semibold text-graphite-900">{selectedKeys.length}</span> de {ALL_KEYS.length} columnas visibles
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              Aplicar Cambios
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Banner informativo de seguridad empresarial */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs leading-relaxed">
          <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Visualización independiente:</span> Ocultar columnas aquí solo afecta lo que ves en la pantalla para evitar scroll innecesario.
            <span className="font-medium text-blue-950 block mt-0.5">
              Al momento de exportar a Excel, el archivo descargado siempre contendrá las 18 columnas oficiales intactas requeridas por la empresa.
            </span>
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="flex items-center justify-between flex-wrap gap-2 pb-1 border-b border-border/60">
          <span className="text-xs font-semibold text-graphite-800">Acciones rápidas:</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-graphite-700 bg-surface-subtle hover:bg-graphite-100 border border-border/80 rounded-md transition-colors"
            >
              <CheckSquare className="w-3.5 h-3.5 text-graphite-600" />
              Ver Todas (18)
            </button>
            <button
              type="button"
              onClick={handleSelectVariablesOnly}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-graphite-700 bg-surface-subtle hover:bg-graphite-100 border border-border/80 rounded-md transition-colors"
              title="Muestra solo las 6 columnas clave que cambian por producto"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Solo Editables (6)
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-neutralText-muted hover:text-graphite-900 transition-colors"
              title="Restablecer vista oficial completa"
            >
              <RotateCcw className="w-3 h-3" />
              Restablecer
            </button>
          </div>
        </div>

        {/* Lista de Columnas agrupadas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
          {EXCEL_COLUMNS.map((col, idx) => {
            const isChecked = selectedKeys.includes(col.key);
            const isVariable = col.isVariable;

            return (
              <label
                key={col.key}
                onClick={() => toggleColumn(col.key)}
                className={cn(
                  'flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer select-none transition-all duration-150',
                  isChecked
                    ? 'border-graphite-900/30 bg-surface shadow-2xs hover:border-graphite-800'
                    : 'border-border/60 bg-surface-subtle/40 opacity-60 hover:opacity-100'
                )}
              >
                <div className="mt-0.5 shrink-0">
                  <div
                    className={cn(
                      'w-4 h-4 rounded border flex items-center justify-center transition-colors',
                      isChecked
                        ? 'border-graphite-950 bg-graphite-950 text-white'
                        : 'border-border-strong bg-surface'
                    )}
                  >
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] text-neutralText-muted">
                      {idx + 1}.
                    </span>
                    <span className="text-xs font-medium text-graphite-900 truncate">
                      {col.label}
                    </span>
                    {isVariable ? (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full font-semibold bg-graphite-100 text-graphite-800 border border-graphite-200">
                        Variable
                      </span>
                    ) : (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full font-normal bg-neutral-100 text-neutralText-muted">
                        Fijo
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutralText-secondary truncate mt-0.5">
                    {col.description}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
