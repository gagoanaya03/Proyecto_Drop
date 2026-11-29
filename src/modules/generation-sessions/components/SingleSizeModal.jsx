import React, { useState, useMemo, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { 
  parseDescription, 
  getExistingSizesForProduct, 
  getNextSingleSize,
  generateSizeRows 
} from '../../size-engine/services/sizeGenerator';
import { 
  PlusCircle, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';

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
  const [tallaInput, setTallaInput] = useState('');
  const [customCodigoFabrica, setCustomCodigoFabrica] = useState('');
  const [customModeloBase, setCustomModeloBase] = useState('');

  const parsedModel = useMemo(() => {
    if (!modelRow) return { codigoFabrica: '', modeloBase: '', talla: '' };
    return parseDescription(modelRow.Descripcion, modelRow.CodigoFabrica);
  }, [modelRow]);

  useEffect(() => {
    if (modelRow && isOpen) {
      setCustomCodigoFabrica(modelRow.CodigoFabrica || '');
      setCustomModeloBase(parsedModel.modeloBase || (modelRow.Descripcion ? modelRow.Descripcion.replace(modelRow.CodigoFabrica || '', '').trim() : ''));
    }
  }, [modelRow, isOpen, parsedModel]);

  const effectiveCodigoFabrica = customCodigoFabrica.trim() || modelRow?.CodigoFabrica || parsedModel.codigoFabrica || '';
  const effectiveModeloBase = customModeloBase.trim() || parsedModel.modeloBase || '';

  const existingSizes = useMemo(() => {
    if (!modelRow) return [];
    return getExistingSizesForProduct(allRows, effectiveCodigoFabrica, modelRow.MarcaDescripcion);
  }, [modelRow, allRows, effectiveCodigoFabrica]);

  const suggestedNextSize = useMemo(() => {
    return getNextSingleSize(existingSizes, modelRow);
  }, [existingSizes, modelRow]);

  // Inicializar con la talla sugerida
  useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setTallaInput(suggestedNextSize || '');
    }
  }, [isOpen, suggestedNextSize]);

  // Sugerencias rápidas adicionales (siguiente y siguientes dos escalones)
  const quickSuggestions = useMemo(() => {
    const list = [];
    if (suggestedNextSize) {
      list.push(suggestedNextSize);
      const num = parseFloat(suggestedNextSize.replace(',', '.'));
      if (!isNaN(num)) {
        const next1 = String(num + 0.5);
        const next2 = String(num + 1.0);
        if (!existingSizes.includes(next1) && !list.includes(next1)) list.push(next1);
        if (!existingSizes.includes(next2) && !list.includes(next2)) list.push(next2);
      }
    }
    return list;
  }, [suggestedNextSize, existingSizes]);

  // Previsualización de la fila generada
  const preview = useMemo(() => {
    const sizeToUse = tallaInput.trim();
    if (!modelRow || !sizeToUse) return null;

    return generateSizeRows({
      modelRow,
      targetSizes: [sizeToUse],
      existingRows: allRows,
      lastProductCode,
      lastAlmacenCode,
      brand: modelRow.MarcaDescripcion,
      category: modelRow.CategoriaProductoDescripcion,
      customCodigoFabrica: effectiveCodigoFabrica,
      customModeloBase: effectiveModeloBase,
      incrementAlmacen: true
    });
  }, [
    modelRow,
    tallaInput,
    allRows,
    lastProductCode,
    lastAlmacenCode,
    effectiveCodigoFabrica,
    effectiveModeloBase
  ]);

  const isDuplicate = preview && preview.generatedRows.length === 0;

  if (!modelRow) return null;

  const handleConfirm = () => {
    const sizeToUse = tallaInput.trim();
    if (!sizeToUse) return;

    if (!preview || preview.generatedRows.length === 0) {
      setErrorMessage(`La talla ${sizeToUse} ya existe en el inventario para este producto.`);
      return;
    }

    setErrorMessage('');
    onConfirmSingleSize({
      newRows: preview.generatedRows,
      modelRow
    });
    onClose();
  };

  const hasBaseInfo = Boolean(effectiveCodigoFabrica || effectiveModeloBase);
  const targetRow = preview?.generatedRows?.[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Agregar Siguiente Talla"
      subtitle="Genera el siguiente correlativo y almacén oficial para este modelo."
      maxWidth="max-w-lg"
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={PlusCircle}
            onClick={handleConfirm}
            disabled={!tallaInput.trim() || isDuplicate}
          >
            {isDuplicate
              ? 'Talla ya existe'
              : `Insertar Talla ${tallaInput.trim() || ''}`}
          </Button>
        </>
      }
    >
      <div className="space-y-4 animate-fade-in text-xs">
        {/* Alerta si la talla ya existe o hubo error */}
        {(errorMessage || isDuplicate) && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2.5 text-xs text-red-800 shadow-2xs animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <div className="font-medium">
              {errorMessage || `La talla ${tallaInput.trim()} ya se encuentra registrada en el inventario.`}
            </div>
          </div>
        )}

        {/* Tarjeta de Resumen del Producto Base */}
        <div className="p-3.5 rounded-xl bg-surface-subtle border border-border/80 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold text-neutralText-muted uppercase tracking-wider block">
                Producto Base
              </span>
              {hasBaseInfo ? (
                <p className="font-bold text-graphite-950 text-sm mt-0.5 truncate">
                  {effectiveCodigoFabrica ? `${effectiveCodigoFabrica} — ` : ''}
                  {effectiveModeloBase || 'Sin modelo base'}
                </p>
              ) : (
                <p className="font-medium text-amber-700 text-xs mt-0.5">
                  Fila base sin código ni modelo previo
                </p>
              )}
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface border border-border text-graphite-800 font-semibold shadow-2xs shrink-0">
              {modelRow.Codigo || 'P00001'}
            </span>
          </div>

          {/* Badges de Atributos */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60 text-[11px]">
            <span className="px-2 py-0.5 rounded-md bg-surface border border-border/80 text-neutralText-secondary">
              Marca: <strong className="text-graphite-900">{modelRow.MarcaDescripcion || 'JORDAN'}</strong>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-surface border border-border/80 text-neutralText-secondary">
              Categoría: <strong className="text-graphite-900">{modelRow.CategoriaProductoDescripcion || 'UNISEX'}</strong>
            </span>
            {parsedModel.talla ? (
              <span className="px-2 py-0.5 rounded-md bg-graphite-950 text-white font-mono font-bold shadow-2xs">
                Talla actual: {parsedModel.talla}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-neutralText-muted/15 text-neutralText-muted font-medium">
                Sin talla base
              </span>
            )}
          </div>

          {/* Tallas ya existentes */}
          <div className="pt-1.5 border-t border-border/60">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-neutralText-secondary font-medium">
                Tallas registradas ({existingSizes.length}):
              </span>
            </div>
            <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto pr-0.5">
              {existingSizes.length === 0 ? (
                <span className="text-neutralText-muted italic text-[11px]">
                  Ninguna otra talla registrada
                </span>
              ) : (
                existingSizes.map(s => (
                  <span
                    key={s}
                    className="px-1.5 py-0.5 rounded bg-surface border border-border/80 font-mono text-[10px] text-graphite-700 font-medium"
                  >
                    {s}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sección de Selección y Entrada de Talla */}
        <div className="p-3.5 rounded-xl bg-surface border border-border/80 space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-graphite-950">
              Talla a Generar
            </label>
            <span className="text-[11px] text-neutralText-secondary">
              Digita o selecciona una sugerencia
            </span>
          </div>

          {/* Sugerencias Rápidas */}
          {quickSuggestions.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-neutralText-muted font-medium mr-1">
                Sugerencias:
              </span>
              {quickSuggestions.map((s, idx) => {
                const isSelected = tallaInput === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setTallaInput(s);
                      setErrorMessage('');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs font-semibold transition-all shadow-2xs ${
                      isSelected
                        ? 'bg-graphite-950 text-white ring-2 ring-graphite-950 ring-offset-1'
                        : 'bg-surface-subtle border border-border hover:border-graphite-500 text-graphite-800'
                    }`}
                  >
                    {idx === 0 && <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />}
                    <span>{s}</span>
                    {idx === 0 && <span className="text-[10px] font-sans font-normal opacity-90">(Recomendada)</span>}
                  </button>
                );
              })}
            </div>
          )}

          {/* Input de Talla Manual */}
          <div>
            <Input
              value={tallaInput}
              onChange={(e) => {
                setTallaInput(e.target.value);
                setErrorMessage('');
              }}
              placeholder="Ej. 38.5, 39, 40"
              className="font-mono text-sm font-semibold"
            />
          </div>
        </div>

        {/* Vista Previa de la Fila Resultante */}
        {targetRow ? (
          <div className="p-3.5 rounded-xl bg-surface-subtle border border-border/80 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-graphite-950 font-semibold text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Previsualización de la Fila a Crear</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="px-1.5 py-0.5 rounded bg-surface border border-border text-graphite-900 font-semibold">
                  {targetRow.Codigo}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-surface border border-border text-neutralText-secondary">
                  Alm: {targetRow.AlmacenCodigo}
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-surface border border-border/70 font-mono text-xs text-graphite-950 break-all leading-relaxed font-medium">
              {targetRow.Descripcion}
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
