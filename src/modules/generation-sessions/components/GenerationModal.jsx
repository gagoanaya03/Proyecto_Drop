import React, { useState, useMemo, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { DEFAULT_SIZE_PROFILES, generateSizeRange } from '../../../shared/constants/sizeRanges.js';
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
  Layers, 
  Settings2, 
  ArrowRight, 
  Tag, 
  AlertCircle 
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
  const [profileKey, setProfileKey] = useState('UNISEX');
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
      const brandUpper = (modelRow.MarcaDescripcion || '').toUpperCase();
      const catUpper = (modelRow.CategoriaProductoDescripcion || '').toUpperCase();

      if (brandUpper.includes('ADIDAS')) {
        setProfileKey('ADIDAS_ESCALA');
      } else if (descUpper.includes('KID') || descUpper.includes('NIÑO') || catUpper.includes('KID') || catUpper.includes('NIÑO')) {
        setProfileKey('NINO');
      } else if (catUpper === 'DAMA' || catUpper === 'MUJER') {
        setProfileKey('DAMA');
      } else if (catUpper === 'HOMBRE') {
        setProfileKey('HOMBRE');
      } else {
        setProfileKey('UNISEX');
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

  const hasBaseInfo = Boolean(effectiveCodigoFabrica || effectiveModeloBase);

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
      <div className="space-y-4 animate-fade-in text-xs">
        {/* Grilla Superior de 2 Columnas para Máxima Eficiencia de Espacio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* Columna Izquierda: Información del Producto Base (5 columnas) */}
          <div className="lg:col-span-5 bg-surface-subtle border border-border/80 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/60">
                <div className="flex items-center gap-1.5 text-graphite-900 font-semibold text-xs">
                  <Tag className="w-3.5 h-3.5 text-graphite-600" />
                  <span>Producto Base</span>
                </div>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-surface border border-border text-graphite-800 shadow-2xs">
                  {modelRow.Codigo || 'P00001'}
                </span>
              </div>

              {/* Título Principal o Inputs de Asignación */}
              <div className="mt-2.5">
                {hasBaseInfo ? (
                  <div>
                    <h4 className="font-bold text-graphite-950 text-sm leading-snug">
                      {effectiveCodigoFabrica ? `${effectiveCodigoFabrica} — ` : ''}
                      {effectiveModeloBase || 'Sin modelo base'}
                    </h4>
                    <p className="text-[11px] text-neutralText-secondary font-mono mt-0.5 truncate">
                      {modelRow.Descripcion || 'Fila sin descripción previa'}
                    </p>
                  </div>
                ) : (
                  <div className="p-2.5 bg-amber-50/80 border border-amber-200/80 rounded-lg space-y-1">
                    <div className="flex items-center gap-1.5 text-amber-800 font-semibold text-[11px]">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Fila base sin código ni modelo</span>
                    </div>
                    <p className="text-[10px] text-amber-700">
                      Puedes ingresar el código de fábrica y modelo para generar la descripción automáticamente.
                    </p>
                  </div>
                )}
              </div>

              {/* Inputs Rápidos para Código de Fábrica y Modelo Base si se desea ajustar */}
              <div className="grid grid-cols-2 gap-2 mt-2.5">
                <div>
                  <label className="text-[10px] font-semibold text-neutralText-muted uppercase tracking-wider block mb-1">
                    Cód. Fábrica
                  </label>
                  <input
                    type="text"
                    value={customCodigoFabrica}
                    onChange={(e) => setCustomCodigoFabrica(e.target.value)}
                    placeholder="Ej. HQ6999 600"
                    className="w-full px-2.5 py-1.5 text-xs bg-surface border border-border rounded-lg font-mono text-graphite-900 focus:outline-none focus:border-graphite-900 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-neutralText-muted uppercase tracking-wider block mb-1">
                    Modelo Base
                  </label>
                  <input
                    type="text"
                    value={customModeloBase}
                    onChange={(e) => setCustomModeloBase(e.target.value)}
                    placeholder="Ej. AIR JORDAN LOW"
                    className="w-full px-2.5 py-1.5 text-xs bg-surface border border-border rounded-lg text-graphite-900 focus:outline-none focus:border-graphite-900 transition-colors"
                  />
                </div>
              </div>

              {/* Badges de Atributos */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2.5 border-t border-border/60 text-[11px]">
                <span className="px-2 py-0.5 rounded-md bg-surface border border-border text-neutralText-secondary">
                  Marca: <strong className="text-graphite-900">{modelRow.MarcaDescripcion || 'UNISEX'}</strong>
                </span>
                <span className="px-2 py-0.5 rounded-md bg-surface border border-border text-neutralText-secondary">
                  Alm: <strong className="font-mono text-graphite-900">{modelRow.AlmacenCodigo || '0001'}</strong>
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
            </div>

            {/* Secuencia Ya Registrada */}
            <div className="pt-2 border-t border-border/60">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="font-medium text-neutralText-secondary">
                  Tallas en inventario ({existingSizes.length}):
                </span>
              </div>
              <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto pr-0.5">
                {existingSizes.length === 0 ? (
                  <span className="text-neutralText-muted italic text-[11px]">
                    Ninguna otra talla registrada para este código
                  </span>
                ) : (
                  existingSizes.map(s => (
                    <span
                      key={s}
                      className="px-1.5 py-0.5 rounded bg-surface border border-border font-mono text-[10px] text-graphite-700 font-medium"
                    >
                      {s}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Parámetros de Generación (7 columnas) */}
          <div className="lg:col-span-7 bg-surface border border-border/80 rounded-xl p-3.5 space-y-3 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-border/60">
                <div className="flex items-center gap-1.5 text-graphite-900 font-semibold text-xs">
                  <Settings2 className="w-3.5 h-3.5 text-graphite-600" />
                  <span>Configuración de Generación</span>
                </div>
                <span className="text-[11px] text-neutralText-secondary">
                  Reglas de correlatividad oficial
                </span>
              </div>

              {/* Continuación hacia adelante (si el modelo tiene talla) */}
              {parsedModel.talla && (
                <label className="mt-2.5 flex items-center justify-between p-2.5 rounded-lg bg-surface-subtle border border-border/80 cursor-pointer hover:border-graphite-400 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={continueFromCurrent}
                      onChange={(e) => setContinueFromCurrent(e.target.checked)}
                      className="w-4 h-4 rounded border-border text-graphite-900 focus:ring-graphite-500 cursor-pointer"
                    />
                    <div>
                      <span className="font-semibold text-graphite-900 text-xs block">
                        Continuar desde talla actual ({parsedModel.talla})
                      </span>
                      <span className="text-[10px] text-neutralText-secondary">
                        Genera sólo números mayores sin repetir tallas existentes
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-surface border border-border text-graphite-900">
                    {continueFromCurrent ? `> ${parsedModel.talla}` : 'Completo'}
                  </span>
                </label>
              )}

              {/* Controles de Selección */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-2.5">
                <div>
                  <Select
                    label="Perfil de Tallas"
                    value={profileKey}
                    onChange={(e) => setProfileKey(e.target.value)}
                    options={[
                      { value: 'DAMA', label: 'Dama (35.5 - 40)' },
                      { value: 'HOMBRE', label: 'Hombre (40 - 44)' },
                      { value: 'NINO', label: 'Niño / Kid (18.5 - 35)' },
                      { value: 'UNISEX', label: 'Unisex General (35.5 - 45)' },
                      { value: 'ADIDAS_ESCALA', label: 'Adidas (1/3, 2/3, 1/2)' },
                      { value: 'CUSTOM', label: 'Personalizado' },
                    ]}
                  />
                </div>

                <div>
                  <Select
                    label="Categoría Exportación"
                    value={customCategoria || modelRow.CategoriaProductoDescripcion}
                    onChange={(e) => setCustomCategoria(e.target.value)}
                    options={CATEGORY_OPTIONS}
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 p-2 rounded-lg border border-border bg-surface-subtle/60 cursor-pointer hover:bg-surface-subtle transition-colors h-[38px]">
                    <input
                      type="checkbox"
                      checked={incrementAlmacen}
                      onChange={(e) => setIncrementAlmacen(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-border text-graphite-900 focus:ring-graphite-500 cursor-pointer"
                    />
                    <span className="text-[11px] text-graphite-800 font-medium truncate" title="Almacén Secuencial Continuo">
                      Almacén Secuencial
                    </span>
                  </label>
                </div>
              </div>

              {/* Rango Personalizado */}
              {profileKey === 'CUSTOM' && (
                <div className="mt-2.5 p-2.5 bg-surface-subtle border border-border/80 rounded-lg grid grid-cols-3 gap-2 animate-fade-in">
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

            {/* Micro Resumen del Lote Previsto */}
            <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-graphite-600" />
                <span className="text-neutralText-secondary">Resultado previsto:</span>
                <strong className="text-graphite-900 font-semibold font-mono">
                  {preview.generatedRows.length} fila(s)
                </strong>
              </div>
              {preview.generatedRows.length > 0 && (
                <div className="flex items-center gap-1 font-mono text-[10px] text-graphite-700 bg-surface-subtle px-2 py-0.5 rounded border border-border">
                  <span>{preview.generatedRows[0].Codigo}</span>
                  <ArrowRight className="w-3 h-3 text-neutralText-muted" />
                  <span>{preview.generatedRows[preview.generatedRows.length - 1].Codigo}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sección Inferior: Resumen y Vista Previa de Filas a Insertar */}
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

          {/* Tabla de Vista Previa Compacta y Optimizada */}
          <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs bg-surface">
            <div className="max-h-52 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border text-neutralText-secondary sticky top-0 font-medium z-10">
                  <tr>
                    <th className="py-2 px-3">Código (A)</th>
                    <th className="py-2 px-3">Descripción Generada (D)</th>
                    <th className="py-2 px-3">Fábrica (C)</th>
                    <th className="py-2 px-3">Categoría (G)</th>
                    <th className="py-2 px-3">Almacén (Q)</th>
                    <th className="py-2 px-3 text-right">Talla</th>
                    <th className="py-2 px-2.5 text-center w-12">Quitar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-mono text-[11px] bg-surface">
                  {preview.generatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-neutralText-muted">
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
