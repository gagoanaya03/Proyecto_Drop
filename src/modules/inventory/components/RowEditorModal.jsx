import React, { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { EXCEL_COLUMNS } from '../../../shared/constants/excelColumns.js';
import { BRAND_OPTIONS, CATEGORY_OPTIONS } from '../../../shared/constants/brands.js';
import { Save, Plus, AlertCircle } from 'lucide-react';

export function RowEditorModal({
  isOpen,
  onClose,
  initialData,
  onSave,
  isCreating = false,
  nextSuggestedCode = 'P00001',
  nextSuggestedAlmacen = '0001',
  defaultBrand = 'JORDAN',
  defaultCategory = 'UNISEX'
}) {
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setFormErrors({});
      if (initialData) {
        setFormData({ ...initialData });
      } else {
        setFormData({
          isNew: true,
          Codigo: nextSuggestedCode,
          Descripcion: '',
          CodigoFabrica: '',
          MarcaDescripcion: defaultBrand || 'JORDAN',
          ClasificacionProductoServicioDescripcion: 'ZAPATILLAS',
          Activo: 'True',
          CategoriaProductoDescripcion: defaultCategory || 'UNISEX',
          ArticuloCompra: 'True',
          ArticuloVenta: 'True',
          ArticuloIventario: 'True',
          DescripcionAlternativa: '',
          UnidadDescripcion: 'UNIDAD',
          UnidadCompra: 'True',
          UnidadAlmacenamiento: 'True',
          PersonaCodigo: '',
          ImpuestoAbreviacion: 'IGV',
          AlmacenCodigo: nextSuggestedAlmacen,
          CategoriaContableDescripcion: 'MERCADERIA NACIONALES'
        });
      }
    }
  }, [isOpen, initialData, nextSuggestedCode, nextSuggestedAlmacen, defaultBrand, defaultCategory]);

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    const newErrors = {};
    if (!formData.Codigo?.trim()) {
      newErrors.Codigo = 'El campo Código es obligatorio.';
    }
    if (!formData.Descripcion?.trim()) {
      newErrors.Descripcion = 'El campo Descripción es obligatorio.';
    }
    if (Object.keys(newErrors).length > 0) {
      setFormErrors(newErrors);
      return;
    }

    setFormErrors({});
    onSave(formData);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCreating ? 'Agregar Nuevo Producto al Inventario' : `Editar Producto: ${formData.Codigo || ''}`}
      subtitle="Modifica los campos respetando la estructura de 18 columnas requerida por el sistema de la empresa."
      maxWidth="max-w-4xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={isCreating ? Plus : Save}
            onClick={handleSubmit}
          >
            {isCreating ? 'Agregar Registro' : 'Guardar Cambios'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
        {/* Banner de error de validación con diseño estilizado */}
        {Object.keys(formErrors).length > 0 && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2.5 text-xs text-red-800 shadow-2xs">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <div className="font-medium">
              Por favor completa los campos obligatorios para continuar.
            </div>
          </div>
        )}

        {/* Sección 1: Campos Variables Principales */}
        <div>
          <h4 className="text-xs font-bold text-graphite-900 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-graphite-900" />
            Campos Variables (Requeridos para Generación y Búsqueda)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-surface-subtle p-4 border border-border rounded-lg">
            <Input
              label="Código Correlativo (A)"
              value={formData.Codigo || ''}
              onChange={(e) => handleChange('Codigo', e.target.value)}
              placeholder="Ej. P00275"
              error={formErrors.Codigo}
            />
            <Input
              label="Código de Fábrica (C)"
              value={formData.CodigoFabrica || ''}
              onChange={(e) => handleChange('CodigoFabrica', e.target.value)}
              placeholder="Ej. FD1412 003"
            />
            <Input
              label="Código de Almacén (Q)"
              value={formData.AlmacenCodigo || ''}
              onChange={(e) => handleChange('AlmacenCodigo', e.target.value)}
              placeholder="Ej. 0199"
              helperText="Conserva ceros iniciales como texto"
            />
            <div className="md:col-span-3">
              <Input
                label="Descripción Completa: MODELO + TALLA (B)"
                value={formData.Descripcion || ''}
                onChange={(e) => handleChange('Descripcion', e.target.value)}
                placeholder="Ej. FD1412 003 - AIR JORDAN HIGH KID 33.5"
                error={formErrors.Descripcion}
              />
            </div>
            <div>
              <Select
                label="Marca Comercial (D)"
                value={formData.MarcaDescripcion || 'JORDAN'}
                onChange={(e) => handleChange('MarcaDescripcion', e.target.value)}
                options={BRAND_OPTIONS}
              />
            </div>
            <div>
              <Select
                label="Categoría (G)"
                value={formData.CategoriaProductoDescripcion || 'UNISEX'}
                onChange={(e) => handleChange('CategoriaProductoDescripcion', e.target.value)}
                options={CATEGORY_OPTIONS}
              />
            </div>
          </div>
        </div>

        {/* Sección 2: Campos Estándar Heredados */}
        <div>
          <h4 className="text-xs font-bold text-neutralText-secondary uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-neutralText-muted" />
            Campos Estándar de la Empresa (Valores de Sistema)
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-surface p-4 border border-border rounded-lg text-xs">
            <Input
              label="Clasificación (E)"
              value={formData.ClasificacionProductoServicioDescripcion || ''}
              onChange={(e) => handleChange('ClasificacionProductoServicioDescripcion', e.target.value)}
            />
            <Select
              label="Activo (F)"
              value={formData.Activo || 'True'}
              onChange={(e) => handleChange('Activo', e.target.value)}
              options={[{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]}
            />
            <Select
              label="Artículo Compra (H)"
              value={formData.ArticuloCompra || 'True'}
              onChange={(e) => handleChange('ArticuloCompra', e.target.value)}
              options={[{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]}
            />
            <Select
              label="Artículo Venta (I)"
              value={formData.ArticuloVenta || 'True'}
              onChange={(e) => handleChange('ArticuloVenta', e.target.value)}
              options={[{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]}
            />
            <Select
              label="ArticuloIventario (J)"
              value={formData.ArticuloIventario || 'True'}
              onChange={(e) => handleChange('ArticuloIventario', e.target.value)}
              options={[{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]}
            />
            <Input
              label="Descripción Alt. (K)"
              value={formData.DescripcionAlternativa || ''}
              onChange={(e) => handleChange('DescripcionAlternativa', e.target.value)}
              placeholder="(Vacío)"
            />
            <Input
              label="Unidad Medida (L)"
              value={formData.UnidadDescripcion || 'UNIDAD'}
              onChange={(e) => handleChange('UnidadDescripcion', e.target.value)}
            />
            <Select
              label="Unidad Compra (M)"
              value={formData.UnidadCompra || 'True'}
              onChange={(e) => handleChange('UnidadCompra', e.target.value)}
              options={[{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]}
            />
            <Select
              label="Unidad Almacén (N)"
              value={formData.UnidadAlmacenamiento || 'True'}
              onChange={(e) => handleChange('UnidadAlmacenamiento', e.target.value)}
              options={[{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]}
            />
            <Input
              label="Persona Código (O)"
              value={formData.PersonaCodigo || ''}
              onChange={(e) => handleChange('PersonaCodigo', e.target.value)}
              placeholder="(Vacío)"
            />
            <Input
              label="Impuesto (P)"
              value={formData.ImpuestoAbreviacion || 'IGV'}
              onChange={(e) => handleChange('ImpuestoAbreviacion', e.target.value)}
            />
            <Input
              label="Cat. Contable (R)"
              value={formData.CategoriaContableDescripcion || 'MERCADERIA NACIONALES'}
              onChange={(e) => handleChange('CategoriaContableDescripcion', e.target.value)}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
}
