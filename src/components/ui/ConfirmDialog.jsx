import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Trash2, RotateCcw, AlertCircle } from 'lucide-react';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Acción',
  message = '¿Estás seguro de que deseas realizar esta acción?',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger'
}) {
  const isDanger = variant === 'danger';

  // Extraer código de producto o lote si existe en el mensaje para resaltarlo
  const productMatch = typeof message === 'string' ? message.match(/producto\s+([A-Za-z0-9]+)\s*\((.*?)\)/i) : null;
  const batchMatch = typeof message === 'string' ? message.match(/lote\s+"(.*?)"\s*\((.*?)\)/i) : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            {cancelText}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            size="md"
            icon={isDanger ? Trash2 : RotateCcw}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5 py-1 text-xs">
        {/* Encabezado con Icono Estilizado */}
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs border ${
              isDanger
                ? 'bg-red-50 text-red-600 border-red-200/80 shadow-red-950/5'
                : 'bg-graphite-100 text-graphite-900 border-graphite-200/80 shadow-graphite-950/5'
            }`}
          >
            {isDanger ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-graphite-900" />
            )}
          </div>
          <div className="space-y-1">
            <h4 className="font-semibold text-graphite-950 text-sm leading-tight">
              {title}
            </h4>
            <p className="text-neutralText-secondary text-xs leading-relaxed">
              {isDanger
                ? 'Esta acción eliminará los datos seleccionados del inventario activo.'
                : 'Por favor confirma la reversión del último lote registrado.'}
            </p>
          </div>
        </div>

        {/* Tarjeta de Detalle del Elemento Afectado */}
        {productMatch ? (
          <div className="alert-danger-box p-3 rounded-xl border space-y-1.5 animate-scale-in">
            <span className="text-[10px] font-semibold text-red-700 uppercase tracking-wider block">
              Registro a Eliminar
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-white border border-red-200 font-mono font-bold text-red-950 text-xs shadow-2xs">
                {productMatch[1]}
              </span>
              <span className="font-semibold text-graphite-900 text-xs truncate">
                {productMatch[2]}
              </span>
            </div>
          </div>
        ) : batchMatch ? (
          <div className="alert-info-box p-3 rounded-xl border space-y-1.5 animate-scale-in">
            <span className="text-[10px] font-semibold text-sky-800 uppercase tracking-wider block">
              Lote a Revertir
            </span>
            <div className="font-semibold text-graphite-900 text-xs">
              {batchMatch[1]} ({batchMatch[2]})
            </div>
          </div>
        ) : (
          <div
            className={`p-3 rounded-xl border text-xs leading-relaxed ${
              isDanger ? 'alert-danger-box text-red-950' : 'bg-surface-subtle border-border text-graphite-800'
            }`}
          >
            {message}
          </div>
        )}

        {isDanger && (
          <p className="text-[11px] text-neutralText-muted italic">
            Nota: Este cambio no afectará el archivo físico en tu disco hasta que decidas exportar una nueva copia en Excel.
          </p>
        )}
      </div>
    </Modal>
  );
}
