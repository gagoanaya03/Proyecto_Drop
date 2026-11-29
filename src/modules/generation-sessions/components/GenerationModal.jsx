import React, { useState, useMemo, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { DEFAULT_SIZE_PROFILES, SIZE_PROFILE_OPTIONS, generateSizeRange } from '../../../shared/constants/sizeRanges.js';
import { CATEGORY_OPTIONS } from '../../../shared/constants/brands.js';
import { 
  parseDescription, 
  getExistingSizesForProduct, 
  generateSizeRows 
} from '../../size-engine/services/sizeGenerator.js';
import { 
  Sparkles, 
  CheckCircle2, 
  Trash2, 
  RotateCcw, 
  Settings2, 
  ArrowRight 
} from 'lucide-react';

export function GenerationModal({
  isOpen,
  onClose,
  modelRow,
  allRows = [],
  lastProductCode,
  lastAlmacenCode,
  onConfirmGenerate
}) {
  const [profileKey, setProfileKey] = useState('RANGE_35_5_40');
  const [continueFromCurrent, setContinueFromCurrent] = useState(true);
  const [customStart, setCustomStart] = useState('35');
  const [customEnd, setCustomEnd] = useState('42');
  const [customStep, setCustomStep] = useState('0.5');
  const [incrementAlmacen, setIncrementAlmacen] = useState(true);
  const [customCodigoFabrica, setCustomCodigoFabrica] = useState('');
  const [customModeloBase, setCustomModeloBase] = useState('');
  const [customCategoria, setCustomCategoria] = useState('');
  const [excludedSizes, setExcludedSizes] = useState([]);

  // Sincronizar datos del modelo cuando se abre
  const parsedModel = useMemo(() => {
    if (!modelRow) return { codigoFabrica: '', modeloBase: '', talla: '' };
    return parseDescription(modelRow.Descripcion, modelRow.CodigoFabrica);
  }, [modelRow]);

  // Selección inteligente del perfil según los datos del modelo
  useEffect(() => {
    if (modelRow && isOpen) {
      const descUpper = (modelRow.Descripcion || '').toUpperCase();
      const catUpper = (modelRow.CategoriaProductoDescripcion || '').toUpperCase();
      const numTalla = parseFloat(parsedModel.talla ? String(parsedModel.talla).replace(',', '.') : '0');

      if (numTalla >= 18.5 && numTalla <= 27) {
        setProfileKey('RANGE_18_5_27');
      } else if (numTalla >= 27.5 && numTalla <= 35) {
        setProfileKey('RANGE_27_5_35');
      } else if (catUpper === 'HOMBRE' || numTalla > 40) {
        setProfileKey('RANGE_40_44');
      } else if (catUpper === 'DAMA' || (numTalla >= 35.5 && numTalla <= 40)) {
        setProfileKey('RANGE_35_5_40');
      } else if (descUpper.includes('TDV') || descUpper.includes('BEBE') || descUpper.includes('INFANT')) {
        setProfileKey('RANGE_18_5_27');
      } else if (descUpper.includes('KID') || descUpper.includes('NIÑO') || descUpper.includes('NINO') || descUpper.includes('PS') || descUpper.includes('GS')) {
        setProfileKey('RANGE_27_5_35');
      } else {
        setProfileKey('RANGE_35_5_40');
      }

      setContinueFromCurrent(Boolean(parsedModel.talla));
      setCustomCodigoFabrica(modelRow.CodigoFabrica || '');
      setCustomModeloBase(parsedModel.modeloBase || (modelRow.Descripcion ? modelRow.Descripcion.replace(modelRow.CodigoFabrica || '', '').trim() : ''));
      setCustomCategoria(modelRow.CategoriaProductoDescripcion || 'UNISEX');
      setExcludedSizes([]);
    }
  }, [modelRow, isOpen, parsedModel]);

  // Si cambia el perfil o el modo de continuidad, reiniciar exclusiones
  useEffect(() => {
    setExcludedSizes([]);
  }, [profileKey, continueFromCurrent]);

  const effectiveCodigoFabrica = customCodigoFabrica.trim() || modelRow?.CodigoFabrica || parsedModel.codigoFabrica || '';
  const effectiveModeloBase = customModeloBase.trim() || parsedModel.modeloBase || '';

  const existingSizes = useMemo(() => {
    if (!modelRow) return [];
    return getExistingSizesForProduct(allRows, effectiveCodigoFabrica, modelRow.MarcaDescripcion);
  }, [modelRow, allRows, effectiveCodigoFabrica]);

  // Lista de tallas deseadas según el perfil (excluyendo las descartadas por el usuario)
  const targetSizes = useMemo(() => {
    let raw = [];
    if (profileKey === 'CUSTOM') {
      raw = generateSizeRange(customStart, customEnd, customStep);
    } else {
      const prof = DEFAULT_SIZE_PROFILES[profileKey];
      raw = prof ? prof.sizes : [];
    }

    if (excludedSizes.length > 0) {
      return raw.filter(s => !excludedSizes.includes(s));
    }
    return raw;
  }, [profileKey, customStart, customEnd, customStep, excludedSizes]);

  const handleRemoveSize = (talla) => {
    setExcludedSizes(prev => [...prev, talla]);
  };

  // Previsualización de generación en tiempo real
  const preview = useMemo(() => {
    if (!modelRow || targetSizes.length === 0) return { generatedRows: [], omittedSizes: [] };

    return generateSizeRows({
      modelRow,
      targetSizes,
      existingRows: allRows,
      lastProductCode,
      lastAlmacenCode,
      brand: modelRow.MarcaDescripcion,
      category: customCategoria || modelRow.CategoriaProductoDescripcion,
      customCodigoFabrica: effectiveCodigoFabrica,
      customModeloBase: effectiveModeloBase,
      incrementAlmacen,
      continueFromCurrent: Boolean(continueFromCurrent && parsedModel.talla)
    });
  }, [
    modelRow,
    targetSizes,
    allRows,
    lastProductCode,
    lastAlmacenCode,
    customCategoria,
    effectiveCodigoFabrica,
    effectiveModeloBase,
    parsedModel.talla,
    incrementAlmacen,
    continueFromCurrent
  ]);

  if (!modelRow) return null;

  const handleConfirm = () => {
    if (preview.generatedRows.length === 0) return;
    onConfirmGenerate({
      newRows: preview.generatedRows,
      omittedSizes: preview.omittedSizes,
      modelRow
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generación Inteligente de Tallas"
      subtitle="Genera correlativos y almacenes continuos respetando la plantilla oficial sin duplicados."
      maxWidth="max-w-5xl"
      footer={
        <>
          <Button variant="secondary" size="md" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={Sparkles}
            onClick={handleConfirm}
            disabled={preview.generatedRows.length === 0}
          >
            {preview.generatedRows.length > 0
              ? `Insertar ${preview.generatedRows.length} Tallas Siguientes`
              : 'Sin tallas para generar'}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5 animate-fade-in text-xs">
        {/* Apartado 1: Panel Unificado de Opciones y Edición */}
        <div className="bg-surface border border-border/80 rounded-xl p-3.5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-border/60">
            <div className="flex items-center gap-1.5 text-graphite-900 font-semibold text-xs">
              <Settings2 className="w-3.5 h-3.5 text-graphite-600" />
              <span>Opciones de Edición y Generación</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-neutralText-secondary">
              <span>Fila Base: <strong className="font-mono text-graphite-900">{modelRow.Codigo || 'P00001'}</strong></span>
              <span>•</span>
              <span>Marca: <strong className="text-graphite-900">{modelRow.MarcaDescripcion || 'JORDAN'}</strong></span>
              {existingSizes.length > 0 && (
                <>
                  <span>•</span>
                  <span>Tallas previas: <strong className="text-graphite-900 font-mono">{existingSizes.length}</strong></span>
                </>
              )}
            </div>
          </div>

          {/* Grilla Principal de Campos Editables */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <Input
              label="Cód. Fábrica (C)"
              value={customCodigoFabrica}
              onChange={(e) => setCustomCodigoFabrica(e.target.value)}
              placeholder="Ej. HQ6999 600"
              className="font-mono text-xs"
            />

            <Input
              label="Modelo Base (Descripción)"
              value={customModeloBase}
              onChange={(e) => setCustomModeloBase(e.target.value)}
              placeholder="Ej. AIR JORDAN LOW"
              className="text-xs"
            />

            <Select
              label="Perfil de Tallas"
              value={profileKey}
              onChange={(e) => {
                const newKey = e.target.value;
                setProfileKey(newKey);
                const prof = DEFAULT_SIZE_PROFILES[newKey];
                if (prof?.categoryExport) {
                  setCustomCategoria(prof.categoryExport);
                }
              }}
              options={SIZE_PROFILE_OPTIONS}
            />

            <Select
              label="Categoría Exportación (G)"
              value={customCategoria || modelRow.CategoriaProductoDescripcion}
              onChange={(e) => setCustomCategoria(e.target.value)}
              options={CATEGORY_OPTIONS}
            />
          </div>

          {/* Opciones Adicionales Inline */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-2 p-1.5 px-2.5 rounded-lg border border-border bg-surface-subtle cursor-pointer hover:border-graphite-400 transition-colors">
                <input
                  type="checkbox"
                  checked={incrementAlmacen}
                  onChange={(e) => setIncrementAlmacen(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-border text-graphite-900 focus:ring-graphite-500 cursor-pointer"
                />
                <span className="text-[11px] text-graphite-800 font-medium">
                  Almacén Secuencial Continuo
                </span>
              </label>

              {parsedModel.talla && (
                <label className="flex items-center gap-2 p-1.5 px-2.5 rounded-lg border border-border bg-surface-subtle cursor-pointer hover:border-graphite-400 transition-colors">
                  <input
                    type="checkbox"
                    checked={continueFromCurrent}
                    onChange={(e) => setContinueFromCurrent(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-border text-graphite-900 focus:ring-graphite-500 cursor-pointer"
                  />
                  <span className="text-[11px] text-graphite-800 font-medium">
                    Continuar desde talla actual ({parsedModel.talla})
                  </span>
                </label>
              )}
            </div>

            {/* Rango previsto de códigos */}
            {preview.generatedRows.length > 0 && (
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-neutralText-secondary bg-surface-subtle px-2.5 py-1 rounded-md border border-border">
                <span>{preview.generatedRows[0].Codigo}</span>
                <ArrowRight className="w-3 h-3 text-neutralText-muted" />
                <span>{preview.generatedRows[preview.generatedRows.length - 1].Codigo}</span>
              </div>
            )}
          </div>

          {/* Configuración Rango Personalizado si aplica */}
          {profileKey === 'CUSTOM' && (
            <div className="p-2.5 bg-surface-subtle border border-border/80 rounded-lg grid grid-cols-3 gap-2.5 animate-fade-in">
              <Input
                label="Talla Inicial"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                placeholder="36"
              />
              <Input
                label="Talla Final"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                placeholder="42"
              />
              <Select
                label="Paso"
                value={customStep}
                onChange={(e) => setCustomStep(e.target.value)}
                options={[
                  { value: '0.5', label: '0.5' },
                  { value: '1', label: '1.0' },
                ]}
              />
            </div>
          )}
        </div>

        {/* Apartado 2: Vista Previa de las Tallas que se van a Agregar */}
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface border border-border/80 shadow-2xs">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="flex items-center gap-1.5 font-semibold text-graphite-950 text-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{preview.generatedRows.length} nuevas tallas a insertar</span>
              </div>
              {preview.omittedSizes.length > 0 && (
                <span className="text-[11px] text-neutralText-secondary bg-surface-subtle px-2 py-0.5 rounded border border-border/60">
                  {preview.omittedSizes.length} omitida(s) existentes
                </span>
              )}
              {excludedSizes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExcludedSizes([])}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-graphite-700 hover:text-graphite-950 underline transition-colors"
                  title="Volver a incluir todas las tallas descartadas"
                >
                  <RotateCcw className="w-3 h-3 text-graphite-600" />
                  Restablecer {excludedSizes.length} descartada(s)
                </button>
              )}
            </div>

            {preview.generatedRows.length > 0 && (
              <div className="flex items-center gap-2 text-[11px] font-mono text-neutralText-secondary">
                <span>Almacenes:</span>
                <span className="font-semibold text-graphite-900 px-1.5 py-0.5 rounded bg-surface-subtle border border-border">
                  {preview.generatedRows[0].AlmacenCodigo} → {preview.generatedRows[preview.generatedRows.length - 1].AlmacenCodigo}
                </span>
              </div>
            )}
          </div>

          {/* Tabla de Vista Previa con Espacio Amplio y Visibilidad Inmediata */}
          <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs bg-surface">
            <div className="max-h-[360px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border text-neutralText-secondary sticky top-0 font-medium z-10">
                  <tr>
                    <th className="py-2.5 px-3">Código (A)</th>
                    <th className="py-2.5 px-3">Descripción Generada (D)</th>
                    <th className="py-2.5 px-3">Fábrica (C)</th>
                    <th className="py-2.5 px-3">Categoría (G)</th>
                    <th className="py-2.5 px-3">Almacén (Q)</th>
                    <th className="py-2.5 px-3 text-right">Talla</th>
                    <th className="py-2.5 px-2.5 text-center w-12">Quitar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-mono text-[11px] bg-surface">
                  {preview.generatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-neutralText-muted">
                        No hay nuevas tallas para generar con los parámetros actuales.
                      </td>
                    </tr>
                  ) : (
                    preview.generatedRows.map((r) => (
                      <tr key={r.Codigo} className="hover:bg-graphite-50/70 transition-colors">
                        <td className="py-1.5 px-3 font-semibold text-graphite-900">{r.Codigo}</td>
                        <td className="py-1.5 px-3 text-graphite-800 font-sans font-medium">{r.Descripcion}</td>
                        <td className="py-1.5 px-3 text-neutralText-secondary">{r.CodigoFabrica}</td>
                        <td className="py-1.5 px-3 text-neutralText-secondary">{r.CategoriaProductoDescripcion}</td>
                        <td className="py-1.5 px-3 text-neutralText-secondary">{r.AlmacenCodigo}</td>
                        <td className="py-1.5 px-3 text-right font-bold text-graphite-950">{r._talla}</td>
                        <td className="py-1.5 px-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveSize(r._talla)}
                            className="p-1 rounded text-neutralText-muted hover:text-red-700 hover:bg-red-50 transition-colors active:scale-90"
                            title={`Descartar talla ${r._talla} de esta generación`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
