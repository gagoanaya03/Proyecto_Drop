import React, { useState, useMemo } from 'react';
import { EXCEL_COLUMNS } from '../../shared/constants/excelColumns.js';
import { BRAND_OPTIONS, CATEGORY_OPTIONS } from '../../shared/constants/brands.js';
import { Badge } from '../ui/Badge';
import { Check, Edit2, Trash2, Plus } from 'lucide-react';
import { cn } from '../../shared/utils/classNames.js';

function getColumnWidthClass(key) {
  switch (key) {
    case 'Codigo': return 'w-28 min-w-[110px]';
    case 'Descripcion': return 'min-w-[380px]';
    case 'CodigoFabrica': return 'min-w-[140px]';
    case 'MarcaDescripcion': return 'min-w-[140px]';
    case 'ClasificacionProductoServicioDescripcion': return 'min-w-[220px]';
    case 'Activo': return 'min-w-[80px]';
    case 'CategoriaProductoDescripcion': return 'min-w-[140px]';
    case 'ArticuloCompra': return 'min-w-[100px]';
    case 'ArticuloVenta': return 'min-w-[100px]';
    case 'ArticuloIventario': return 'min-w-[120px]';
    case 'DescripcionAlternativa': return 'min-w-[160px]';
    case 'UnidadDescripcion': return 'min-w-[110px]';
    case 'UnidadCompra': return 'min-w-[100px]';
    case 'UnidadAlmacenamiento': return 'min-w-[100px]';
    case 'PersonaCodigo': return 'min-w-[110px]';
    case 'ImpuestoAbreviacion': return 'min-w-[100px]';
    case 'AlmacenCodigo': return 'min-w-[110px]';
    case 'CategoriaContableDescripcion': return 'min-w-[200px]';
    default: return 'min-w-[120px]';
  }
}

export function DataTable({
  rows = [],
  selectedModelRow,
  onSelectModelRow,
  onEditRow,
  onDeleteRow,
  onCellEdit,
  onAddNewRow,
  onStartWithSingleRow,
  filterText = '',
  brandFilter = 'ALL',
  categoryFilter = 'ALL',
  visibleColumnKeys = null
}) {
  const [page, setPage] = useState(1);
  const pageSize = 50;

  // Filtrar columnas visibles para la visualización en pantalla
  const displayColumns = useMemo(() => {
    if (!visibleColumnKeys || !Array.isArray(visibleColumnKeys) || visibleColumnKeys.length === 0) {
      return EXCEL_COLUMNS;
    }
    return EXCEL_COLUMNS.filter(c => visibleColumnKeys.includes(c.key));
  }, [visibleColumnKeys]);

  // Estado para edición en línea (celda activa: { rowIndex, columnKey })
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Filtrado de filas
  const filteredRows = useMemo(() => {
    return rows.filter(row => {
      if (brandFilter !== 'ALL' && row.MarcaDescripcion !== brandFilter) return false;
      if (categoryFilter !== 'ALL' && row.CategoriaProductoDescripcion !== categoryFilter) return false;
      if (filterText) {
        const query = filterText.toLowerCase();
        const codigo = (row.Codigo || '').toLowerCase();
        const desc = (row.Descripcion || '').toLowerCase();
        const cf = (row.CodigoFabrica || '').toLowerCase();
        return codigo.includes(query) || desc.includes(query) || cf.includes(query);
      }
      return true;
    });
  }, [rows, filterText, brandFilter, categoryFilter]);

  const totalPages = Math.ceil(filteredRows.length / pageSize) || 1;
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page]);

  const startInlineEdit = (rowIndex, columnKey, currentValue) => {
    setEditingCell({ rowIndex, columnKey });
    setEditValue(currentValue || '');
  };

  const commitInlineEdit = (row) => {
    if (editingCell) {
      const colKey = editingCell.columnKey;
      const valToCommit = editValue;
      setEditingCell(null);
      if (onCellEdit && valToCommit !== row[colKey]) {
        onCellEdit(row, colKey, valToCommit);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-surface overflow-hidden">
      {/* Table Container */}
      <div className="flex-1 overflow-auto border border-border rounded-lg shadow-xs m-4">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-surface-subtle border-b border-border text-neutralText-secondary font-medium sticky top-0 z-10">
            <tr>
              <th className="py-2.5 px-3 w-14 min-w-[56px] text-center border-r border-border bg-surface-subtle">
                Modelo
              </th>
              <th className="py-2.5 px-2.5 w-12 min-w-[48px] text-center border-r border-border bg-surface-subtle">
                #
              </th>
              <th className="py-2.5 px-3 w-20 min-w-[80px] text-center border-r border-border bg-surface-subtle">
                Acciones
              </th>
              {displayColumns.map(col => {
                const widthClass = getColumnWidthClass(col.key);
                return (
                  <th
                    key={col.key}
                    className={cn(
                      'py-2.5 px-3 border-r border-border whitespace-nowrap bg-surface-subtle font-mono text-[11px]',
                      widthClass,
                      col.isVariable ? 'text-graphite-900 font-semibold' : 'text-neutralText-muted'
                    )}
                    title={`${col.label} (${col.isVariable ? 'Variable' : 'Heredado'})`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.label}</span>
                      {col.isVariable && (
                        <span className="w-1.5 h-1.5 rounded-full bg-graphite-500" title="Campo variable" />
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3 + displayColumns.length} className="py-16 text-center text-neutralText-muted">
                  <div className="max-w-md mx-auto space-y-3 animate-fade-in">
                    <p className="text-sm font-semibold text-graphite-900">
                      Esta plantilla no contiene registros previos.
                    </p>
                    <p className="text-xs text-neutralText-secondary">
                      Puedes inicializar un espacio de trabajo con una sola fila base o agregar tu primer producto ahora.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-2">
                      {onStartWithSingleRow && (
                        <button
                          onClick={onStartWithSingleRow}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface border border-border text-graphite-800 rounded-md text-xs font-semibold hover:bg-graphite-50 transition-all active:scale-[0.98] shadow-xs"
                        >
                          Empezar con 1 Fila Modelo
                        </button>
                      )}
                      {onAddNewRow && (
                        <button
                          onClick={onAddNewRow}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-graphite-900 text-white rounded-md text-xs font-semibold hover:bg-graphite-800 transition-all active:scale-[0.98] shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Crear Producto Manualmente
                        </button>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={3 + displayColumns.length} className="py-12 text-center text-neutralText-muted">
                  No hay filas que coincidan con los filtros aplicados.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, idx) => {
                const isSelected = selectedModelRow && selectedModelRow.Codigo === row.Codigo;
                const rowNum = (page - 1) * pageSize + idx + 1;

                return (
                  <tr
                    key={row.Codigo || idx}
                    onClick={() => onSelectModelRow(row)}
                    className={cn(
                      'hover:bg-graphite-50/70 transition-all duration-150 cursor-pointer group',
                      isSelected && 'bg-graphite-100/90 font-medium',
                      row.isNew && 'bg-emerald-50/40 hover:bg-emerald-50/70'
                    )}
                  >
                    {/* Select Model Radio Button */}
                    <td className="py-2 px-3 text-center border-r border-border">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectModelRow(row);
                        }}
                        className={cn(
                          'w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-150 mx-auto active:scale-90',
                          isSelected
                            ? 'border-graphite-900 bg-graphite-900 text-white shadow-xs'
                            : 'border-border-strong bg-surface hover:border-graphite-600'
                        )}
                        title="Seleccionar como Fila Modelo"
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </button>
                    </td>

                    {/* Row Index */}
                    <td className="py-2 px-2.5 text-center text-neutralText-muted font-mono text-[10px] border-r border-border">
                      {rowNum}
                    </td>

                    {/* Actions: Edit & Delete */}
                    <td className="py-1.5 px-2 text-center border-r border-border">
                      <div className="flex items-center justify-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditRow(row);
                          }}
                          className="p-1 rounded text-neutralText-secondary hover:text-graphite-900 hover:bg-graphite-200/60 transition-colors active:scale-90"
                          title="Editar todos los campos de este registro"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteRow(row);
                          }}
                          className="p-1 rounded text-neutralText-muted hover:text-red-700 hover:bg-red-50 transition-colors active:scale-90"
                          title="Eliminar este registro"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Visible Excel Columns */}
                    {displayColumns.map(col => {
                      const val = row[col.key];
                      const isEmpty = val === undefined || val === null || val === '';
                      const isEditingThisCell = editingCell && editingCell.rowIndex === rowNum && editingCell.columnKey === col.key;
                      const widthClass = getColumnWidthClass(col.key);
                      const isSelectColumn = col.key === 'MarcaDescripcion' || col.key === 'CategoriaProductoDescripcion';

                      return (
                        <td
                          key={col.key}
                          onDoubleClick={!isSelectColumn ? (e) => {
                            e.stopPropagation();
                            startInlineEdit(rowNum, col.key, val);
                          } : undefined}
                          className={cn(
                            'py-1.5 px-2.5 border-r border-border font-mono text-[11px] transition-colors',
                            widthClass,
                            col.key === 'Codigo' && 'font-semibold text-graphite-900',
                            col.key === 'Descripcion' && 'text-graphite-800',
                            isEmpty && 'text-neutralText-muted italic'
                          )}
                        >
                          {col.key === 'MarcaDescripcion' ? (
                            <select
                              value={String(val || 'UNISEX').toUpperCase()}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                e.stopPropagation();
                                const upperBrand = e.target.value.toUpperCase();
                                if (onCellEdit) onCellEdit(row, col.key, upperBrand);
                              }}
                              className="w-full px-2 py-1 text-xs bg-surface border border-border/80 rounded-md font-mono font-medium text-graphite-900 cursor-pointer hover:border-graphite-700 focus:border-graphite-900 focus:outline-none transition-colors shadow-2xs"
                            >
                              {BRAND_OPTIONS.map(b => (
                                <option key={b.value} value={b.value}>{b.label}</option>
                              ))}
                            </select>
                          ) : col.key === 'CategoriaProductoDescripcion' ? (
                            <select
                              value={String(val || 'UNISEX').toUpperCase()}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                e.stopPropagation();
                                const upperCat = e.target.value.toUpperCase();
                                if (onCellEdit) onCellEdit(row, col.key, upperCat);
                              }}
                              className="w-full px-2 py-1 text-xs bg-surface border border-border/80 rounded-md font-mono font-medium text-graphite-900 cursor-pointer hover:border-graphite-700 focus:border-graphite-900 focus:outline-none transition-colors shadow-2xs"
                            >
                              {CATEGORY_OPTIONS.map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                              ))}
                            </select>
                          ) : isEditingThisCell ? (
                            <input
                              type="text"
                              autoFocus
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onBlur={() => commitInlineEdit(row)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') commitInlineEdit(row);
                                if (e.key === 'Escape') setEditingCell(null);
                              }}
                              className={cn(
                                "w-full px-2.5 py-1 text-xs bg-surface border-2 border-graphite-900 rounded shadow-xs focus:outline-none animate-scale-in text-graphite-950 font-mono",
                                col.key === 'Descripcion' ? 'min-w-[360px]' : 'min-w-[100px]'
                              )}
                            />
                          ) : (
                            <span className="block truncate" title={String(val || '')}>
                              {isEmpty ? '(vacío)' : String(val)}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination & Status Footer */}
      <div className="px-6 py-2.5 bg-surface border-t border-border flex items-center justify-between text-xs text-neutralText-secondary">
        <div>
          Mostrando <span className="font-medium text-graphite-900">{filteredRows.length}</span> de <span className="font-medium text-graphite-900">{rows.length}</span> registros totales.
          {selectedModelRow && (
            <span className="ml-3 pl-3 border-l border-border">
              Modelo seleccionado: <span className="font-mono font-medium text-graphite-900">{selectedModelRow.Codigo}</span> ({selectedModelRow.Descripcion})
            </span>
          )}
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-2.5 py-1 border border-border rounded text-xs disabled:opacity-40 hover:bg-surface-subtle active:scale-95 transition-all"
            >
              Anterior
            </button>
            <span className="font-mono text-xs">
              Página {page} de {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-2.5 py-1 border border-border rounded text-xs disabled:opacity-40 hover:bg-surface-subtle active:scale-95 transition-all"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
