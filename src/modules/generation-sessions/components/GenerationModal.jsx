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
import { Sparkles, CheckCircle2, Trash2, RotateCcw } from 'lucide-react';

export function GenerationModal({
  isOpen,
  onClose,
  modelRow,
  allRows = [],
  lastProductCode,
  lastAlmacenCode,
  onConfirmGenerate
}) {
  const [profileKey, setProfileKey] = useState('JORDAN_MUJER');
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

      setContinueFromCurrent(true);
      setCustomCodigoFabrica('');
      setCustomModeloBase('');
      setCustomCategoria('');
      setExcludedSizes([]);
    }
  }, [modelRow, isOpen]);

  // Si cambia el perfil o el modo de continuidad, reiniciar exclusiones
  useEffect(() => {
    setExcludedSizes([]);
  }, [profileKey, continueFromCurrent]);

  const existingSizes = useMemo(() => {
    if (!modelRow) return [];
    const cf = customCodigoFabrica || modelRow.CodigoFabrica || parsedModel.codigoFabrica;
    return getExistingSizesForProduct(allRows, cf, modelRow.MarcaDescripcion);
  }, [modelRow, allRows, customCodigoFabrica, parsedModel]);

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
      customCodigoFabrica: customCodigoFabrica || modelRow.CodigoFabrica,
      customModeloBase: customModeloBase || parsedModel.modeloBase,
      incrementAlmacen,
      continueFromCurrent
    });
  }, [
    modelRow,
    targetSizes,
    allRows,
    lastProductCode,
    lastAlmacenCode,
    customCategoria,
    customCodigoFabrica,
    customModeloBase,
    parsedModel,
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
      subtitle="Genera y valida correlativos en lote respetando la plantilla oficial y evitando duplicados."
      maxWidth="max-w-4xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="sm"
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
      <div className="space-y-4.5 animate-fade-in text-xs">
        {/* Tarjeta 1: Resumen Estructurado del Modelo */}
        <div className="p-4 rounded-xl bg-surface-subtle border border-border/80 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-semibold text-neutralText-muted uppercase tracking-wider block">
                Producto Base Seleccionado
              </span>
              <p className="font-semibold text-graphite-950 text-sm mt-0.5">
                {modelRow.CodigoFabrica} — {parsedModel.modeloBase || modelRow.Descripcion}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-surface border border-border text-graphite-800 font-mono text-xs font-semibold shadow-2xs">
                {modelRow.Codigo}
              </span>
              {parsedModel.talla && (
                <span className="px-2.5 py-1 rounded-md bg-graphite-950 text-white font-mono text-xs font-bold shadow-2xs">
                  Talla: {parsedModel.talla}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-border/60 text-xs">
            <div className="p-2 rounded-lg bg-surface border border-border/60">
              <span className="text-[10px] text-neutralText-muted block font-medium">Marca</span>
              <span className="font-semibold text-graphite-900">{modelRow.MarcaDescripcion}</span>
            </div>
            <div className="p-2 rounded-lg bg-surface border border-border/60">
              <span className="text-[10px] text-neutralText-muted block font-medium">Categoría Original</span>
              <span className="font-semibold text-graphite-900">{modelRow.CategoriaProductoDescripcion}</span>
            </div>
            <div className="p-2 rounded-lg bg-surface border border-border/60">
              <span className="text-[10px] text-neutralText-muted block font-medium">Código de Almacén</span>
              <span className="font-mono font-semibold text-graphite-900">{modelRow.AlmacenCodigo || '0001'}</span>
            </div>
            <div className="p-2 rounded-lg bg-surface border border-border/60">
              <span className="text-[10px] text-neutralText-muted block font-medium">Tallas en Inventario</span>
              <span className="font-mono font-semibold text-graphite-900">{existingSizes.length} registrada(s)</span>
            </div>
          </div>

          {/* Chips de Tallas Existentes */}
          <div className="pt-1">
            <span className="text-[11px] text-neutralText-muted block mb-1.5 font-medium">
              Secuencia ya presente en inventario:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1">
              {existingSizes.length === 0 ? (
                <span className="text-neutralText-muted italic text-[11px]">Ninguna otra talla registrada para este producto</span>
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

        {/* Tarjeta 2: Configuración de Generación */}
        <div className="p-4 rounded-xl bg-surface border border-border/80 space-y-3.5 shadow-2xs">
          {/* Toggle de Continuación Hacia Adelante */}
          {parsedModel.talla && (
            <label className="flex items-center justify-between p-3 rounded-lg bg-graphite-50/80 border border-graphite-200/80 cursor-pointer hover:bg-graphite-100/50 transition-colors">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={continueFromCurrent}
                  onChange={(e) => setContinueFromCurrent(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-graphite-900 focus:ring-graphite-500 cursor-pointer"
                />
                <div>
                  <span className="font-semibold text-graphite-900 text-xs block">
                    Continuar hacia adelante desde la talla actual ({parsedModel.talla})
                  </span>
                  <span className="text-[11px] text-neutralText-secondary">
                    {continueFromCurrent
                      ? `Genera únicamente tallas mayores a ${parsedModel.talla} (sin repetir tallas menores)`
                      : 'Genera todas las tallas ausentes del perfil completo'}
                  </span>
                </div>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface border border-border/80 text-graphite-800">
                {continueFromCurrent ? `> ${parsedModel.talla}` : 'Perfil Completo'}
              </span>
            </label>
          )}

          {/* Selector de Perfil, Categoría y Almacén */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <Select
              label="Escala / Perfil de Tallas"
              value={profileKey}
              onChange={(e) => setProfileKey(e.target.value)}
              options={[
                { value: 'DAMA', label: 'Dama (35.5 - 40)' },
                { value: 'HOMBRE', label: 'Hombre (40 - 44)' },
                { value: 'NINO', label: 'Niño / Kid (18.5 - 35)' },
                { value: 'UNISEX', label: 'Unisex General (35.5 - 45)' },
                { value: 'ADIDAS_ESCALA', label: 'Adidas Oficial (con 1/3, 2/3, 1/2)' },
                { value: 'CUSTOM', label: 'Personalizado (Rango a medida)' },
              ]}
            />

            <Select
              label="Categoría de Exportación"
              value={customCategoria || modelRow.CategoriaProductoDescripcion}
              onChange={(e) => setCustomCategoria(e.target.value)}
              options={CATEGORY_OPTIONS}
            />

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border/80 bg-surface-subtle/50 cursor-pointer hover:bg-surface-subtle transition-colors h-[42px]">
                <input
                  type="checkbox"
                  checked={incrementAlmacen}
                  onChange={(e) => setIncrementAlmacen(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-graphite-900 focus:ring-graphite-500 cursor-pointer"
                />
                <span className="text-xs text-graphite-800 font-medium">
                  Almacén Secuencial (Continuidad)
                </span>
              </label>
            </div>
          </div>

          {/* Configuración Rango Personalizado */}
          {profileKey === 'CUSTOM' && (
            <div className="p-3 bg-surface-subtle border border-border/80 rounded-xl grid grid-cols-3 gap-3 animate-fade-in">
              <Input
                label="Talla Inicial"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                placeholder="Ej. 36"
              />
              <Input
                label="Talla Final"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                placeholder="Ej. 42"
              />
              <Select
                label="Paso / Salto"
                value={customStep}
                onChange={(e) => setCustomStep(e.target.value)}
                options={[
                  { value: '0.5', label: 'Medio número (0.5)' },
                  { value: '1', label: 'Número entero (1.0)' },
                ]}
              />
            </div>
          )}
        </div>

        {/* Tarjeta 3: Resumen y Vista Previa de Filas */}
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-surface-subtle border border-border/80">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 font-semibold text-graphite-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{preview.generatedRows.length} nuevas tallas a insertar</span>
              </div>
              {preview.omittedSizes.length > 0 && (
                <span className="text-[11px] text-neutralText-secondary">
                  ({preview.omittedSizes.length} omitidas por duplicidad o cubiertas)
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
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-surface border border-border font-semibold text-graphite-800 shadow-2xs">
                {preview.generatedRows[0].Codigo} → {preview.generatedRows[preview.generatedRows.length - 1].Codigo}
              </span>
            )}
          </div>

          {/* Tabla de Vista Previa */}
          <div className="border border-border/80 rounded-xl overflow-hidden shadow-2xs">
            <div className="max-h-48 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-subtle border-b border-border text-neutralText-secondary sticky top-0 font-medium">
                  <tr>
                    <th className="py-2 px-3">Código</th>
                    <th className="py-2 px-3">Descripción</th>
                    <th className="py-2 px-3">Fábrica</th>
                    <th className="py-2 px-3">Categoría</th>
                    <th className="py-2 px-3">Almacén</th>
                    <th className="py-2 px-3 text-right">Talla</th>
                    <th className="py-2 px-2.5 text-center w-12">Quitar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-mono text-[11px] bg-surface">
                  {preview.generatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-neutralText-muted">
                        No hay nuevas tallas para generar a partir de la talla actual {parsedModel.talla || ''}.
                      </td>
                    </tr>
                  ) : (
                    preview.generatedRows.map((r) => (
                      <tr key={r.Codigo} className="hover:bg-graphite-50/70 transition-colors">
                        <td className="py-1.5 px-3 font-semibold text-graphite-900">{r.Codigo}</td>
                        <td className="py-1.5 px-3 text-graphite-800 font-sans">{r.Descripcion}</td>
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
