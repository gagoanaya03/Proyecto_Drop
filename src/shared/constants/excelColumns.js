/**
 * Definición canónica de las 18 columnas de la plantilla empresarial de producto.
 * NOTA CRÍTICA: No alterar mayúsculas ni ortografía (ej. 'ArticuloIventario' debe permanecer idéntico).
 */
export const EXCEL_COLUMNS = [
  { key: 'Codigo', label: 'Codigo', index: 1, isVariable: true, description: 'Código correlativo interno (ej. P00275)' },
  { key: 'Descripcion', label: 'Descripcion', index: 2, isVariable: true, description: 'Descripción completa: MODELO + TALLA' },
  { key: 'CodigoFabrica', label: 'CodigoFabrica', index: 3, isVariable: true, description: 'Código de fábrica del producto' },
  { key: 'MarcaDescripcion', label: 'MarcaDescripcion', index: 4, isVariable: true, description: 'Marca comercial (ej. JORDAN)' },
  { key: 'ClasificacionProductoServicioDescripcion', label: 'ClasificacionProductoServicioDescripcion', index: 5, isVariable: false, description: 'Clasificación (ej. ZAPATILLAS)' },
  { key: 'Activo', label: 'Activo', index: 6, isVariable: false, description: 'Estado activo (ej. True)' },
  { key: 'CategoriaProductoDescripcion', label: 'CategoriaProductoDescripcion', index: 7, isVariable: true, description: 'Categoría (DAMA, HOMBRE, UNISEX)' },
  { key: 'ArticuloCompra', label: 'ArticuloCompra', index: 8, isVariable: false, description: 'Artículo para compra (ej. True)' },
  { key: 'ArticuloVenta', label: 'ArticuloVenta', index: 9, isVariable: false, description: 'Artículo para venta (ej. True)' },
  { key: 'ArticuloIventario', label: 'ArticuloIventario', index: 10, isVariable: false, description: 'Artículo para inventario (ortografía original: ArticuloIventario)' },
  { key: 'DescripcionAlternativa', label: 'DescripcionAlternativa', index: 11, isVariable: false, description: 'Descripción alternativa (usualmente vacía)' },
  { key: 'UnidadDescripcion', label: 'UnidadDescripcion', index: 12, isVariable: false, description: 'Unidad de medida (ej. UNIDAD)' },
  { key: 'UnidadCompra', label: 'UnidadCompra', index: 13, isVariable: false, description: 'Unidad compra (ej. True)' },
  { key: 'UnidadAlmacenamiento', label: 'UnidadAlmacenamiento', index: 14, isVariable: false, description: 'Unidad almacenamiento (ej. True)' },
  { key: 'PersonaCodigo', label: 'PersonaCodigo', index: 15, isVariable: false, description: 'Código de persona / proveedor (usualmente vacío)' },
  { key: 'ImpuestoAbreviacion', label: 'ImpuestoAbreviacion', index: 16, isVariable: false, description: 'Impuesto (ej. IGV)' },
  { key: 'AlmacenCodigo', label: 'AlmacenCodigo', index: 17, isVariable: true, description: 'Código de almacén como texto con ceros a la izquierda (ej. 0199)' },
  { key: 'CategoriaContableDescripcion', label: 'CategoriaContableDescripcion', index: 18, isVariable: false, description: 'Categoría contable (ej. MERCADERIA NACIONALES)' },
];

export const EXPECTED_SHEET_NAME = 'Plantilla Producto';

export const VARIABLE_FIELDS = EXCEL_COLUMNS.filter(c => c.isVariable).map(c => c.key);
export const INHERITED_FIELDS = EXCEL_COLUMNS.filter(c => !c.isVariable).map(c => c.key);
