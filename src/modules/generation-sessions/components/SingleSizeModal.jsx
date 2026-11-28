import React, { useState, useMemo } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { 
  parseDescription, 
  getExistingSizesForProduct, 
  getNextSingleSize,
  generateSizeRows 
} from '../../size-engine/services/sizeGenerator';
import { PlusCircle, AlertCircle } from 'lucide-react';

export function SingleSizeModal({
  isOpen,
  onClose,
  modelRow,
  allRows = [],
  lastProductCode,
  lastAlmacenCode,
  onConfirmSingleSize
}) {
  const [errorMessage, setErrorMessage] = useState('');

  const parsedModel = useMemo(() => {
    if (!modelRow) return { codigoFabrica: '', modeloBase: '', talla: '' };
    return parseDescription(modelRow.Descripcion, modelRow.CodigoFabrica);
  }, [modelRow]);

  const existingSizes = useMemo(() => {
    if (!modelRow) return [];
    return getExistingSizesForProduct(allRows, modelRow.CodigoFabrica, modelRow.MarcaDescripcion);
  }, [modelRow, allRows]);

  const suggestedNextSize = useMemo(() => {
    return getNextSingleSize(existingSizes, modelRow);
  }, [existingSizes, modelRow]);

  const [tallaInput, setTallaInput] = useState('');

  // Inicializar con la talla sugerida
  React.useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setTallaInput(suggestedNextSize);
    }
  }, [isOpen, suggestedNextSize]);

  if (!modelRow) return null;

  const handleConfirm = () => {
    const sizeToUse = tallaInput.trim();
    if (!sizeToUse) return;

    const result = generateSizeRows({
      modelRow,
      targetSizes: [sizeToUse],
      existingRows: allRows,
      lastProductCode,
      lastAlmacenCode,
      brand: modelRow.MarcaDescripcion,
      category: modelRow.CategoriaProductoDescripcion,
      customCodigoFabrica: modelRow.CodigoFabrica,
      customModeloBase: parsedModel.modeloBase,
      incrementAlmacen: true
    });

    if (result.generatedRows.length > 0) {
      setErrorMessage('');
      onConfirmSingleSize({
        newRows: result.generatedRows,
        modelRow
      });
      onClose();
    } else {
      setErrorMessage(`La talla ${sizeToUse} ya existe en el inventario para este producto.`);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Agregar Siguiente Talla"
      subtitle="Genera el siguiente correlativo para este producto continuando su secuencia oficial."
      maxWidth="max-w-lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={PlusCircle}
            onClick={handleConfirm}
            disabled={!tallaInput.trim()}
          >
            Insertar Talla {tallaInput || ''}
          </Button>
        </>
      }
    >
      <div className="space-y-4.5 animate-fade-in text-xs">
        {/* Alerta estilizada si la talla ya existe */}
        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-200/90 rounded-xl flex items-center gap-2.5 text-xs text-red-800 shadow-2xs animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <div className="font-medium">{errorMessage}</div>
          </div>
        )}

        {/* Tarjeta de Producto Modelo */}
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border/80 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-semibold text-neutralText-muted uppercase tracking-wider block">
                Producto Base
              </span>
              <p className="font-semibold text-graphite-950 text-sm mt-0.5">
                {modelRow.CodigoFabrica} — {parsedModel.modeloBase || modelRow.Descripcion}
              </p>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface border border-border text-graphite-800 font-medium">
              {modelRow.Codigo}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/50">
            <span className="px-2 py-0.5 rounded-md bg-surface border border-border/70 text-neutralText-secondary">
              Marca: <strong className="text-graphite-900">{modelRow.MarcaDescripcion}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-surface border border-border/70 text-neutralText-secondary">
              Categoría: <strong className="text-graphite-900">{modelRow.CategoriaProductoDescripcion}</strong>
            </span>
            {parsedModel.talla && (
              <span className="px-2 py-0.5 rounded-md bg-graphite-900 text-white font-mono font-medium">
                Talla actual: {parsedModel.talla}
              </span>
            )}
          </div>

          {/* Tallas existentes */}
          <div className="pt-2 border-t border-border/50">
            <span className="text-[11px] text-neutralText-muted block mb-1.5 font-medium">
              Tallas registradas ({existingSizes.length}):
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1">
              {existingSizes.length === 0 ? (
                <span className="text-neutralText-muted italic text-[11px]">Ninguna otra talla registrada</span>
              ) : (
                existingSizes.map(s => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-md bg-surface border border-border/80 font-mono text-[11px] text-graphite-700 font-medium shadow-2xs"
                  >
                    {s}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sección de Selección / Entrada de Talla */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-graphite-900">
            Talla a Generar
          </label>

          {suggestedNextSize && (
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-graphite-50 border border-graphite-200">
              <div className="flex items-center gap-2">
                <span className="text-xs text-graphite-700">Siguiente por secuencia:</span>
                <span className="px-2.5 py-0.5 rounded-md bg-graphite-950 text-white font-mono font-bold text-xs shadow-2xs">
                  {suggestedNextSize}
                </span>
              </div>
              {tallaInput !== suggestedNextSize && (
                <button
                  type="button"
                  onClick={() => setTallaInput(suggestedNextSize)}
                  className="text-xs text-graphite-900 font-semibold underline hover:text-black transition-colors"
                >
                  Usar sugerida
                </button>
              )}
            </div>
          )}

          <Input
            value={tallaInput}
            onChange={(e) => setTallaInput(e.target.value)}
            placeholder="Ej. 38, 38.5, 40"
            className="font-mono text-sm"
          />
        </div>

        {/* Vista Previa de la Fila Resultante */}
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border/80 space-y-1.5">
          <span className="text-[10px] font-semibold text-neutralText-muted uppercase tracking-wider block">
            Descripción que se generará
          </span>
          <div className="font-mono font-semibold text-graphite-950 text-xs bg-surface p-2.5 rounded-lg border border-border/70 break-all">
            {`${modelRow.CodigoFabrica} - ${parsedModel.modeloBase} ${tallaInput}`.trim()}
          </div>
        </div>
      </div>
    </Modal>
  );
}
