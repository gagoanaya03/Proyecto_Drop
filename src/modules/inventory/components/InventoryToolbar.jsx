import React, { useRef } from 'react';
import { 
  Upload, 
  Sparkles, 
  PlusCircle, 
  RotateCcw, 
  Search, 
  Plus,
  FileCheck2,
  FilePlus2,
  Columns3
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export function InventoryToolbar({
  onFileSelect,
  onLoadDefaultTemplate,
  onStartWithSingleRow,
  onAddNewRow,
  filterText,
  onFilterTextChange,
  categoryFilter,
  onCategoryFilterChange,
  onOpenGenerateModal,
  onOpenSingleSizeModal,
  onOpenColumnsModal,
  visibleColumnsCount,
  onUndoLastBatch,
  canUndo,
  hasTemplate,
  hasSelectedModel
}) {
  const fileInputRef = useRef(null);

  return (
    <div className="bg-surface border-b border-border px-5 py-3 space-y-2.5 select-none">
      {/* Fila 1: Botones de Carga y Filtros de Búsqueda */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <input
          id="toolbar-file-input"
          type="file"
          ref={fileInputRef}
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              onFileSelect(e.target.files[0]);
            }
          }}
          accept=".xlsx"
          className="hidden"
        />

        <Button
          variant="secondary"
          size="sm"
          icon={Upload}
          onClick={() => fileInputRef.current?.click()}
        >
          Cargar Excel (.xlsx)
        </Button>

        <Button
          variant="subtle"
          size="sm"
          icon={FilePlus2}
          onClick={onStartWithSingleRow}
          title="Comenzar inmediatamente con una plantilla limpia de 1 sola fila base"
        >
          Empezar con 1 Fila Base
        </Button>

        {hasTemplate && (
          <>
            <div className="h-5 w-px bg-border mx-1" />

            <div className="relative w-52">
              <Search className="w-3.5 h-3.5 text-neutralText-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar código o modelo..."
                value={filterText}
                onChange={(e) => onFilterTextChange(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-surface-subtle border border-border rounded-md text-neutralText-primary placeholder:text-neutralText-muted focus:outline-none focus:border-graphite-600 focus:bg-surface"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-surface-subtle border border-border rounded-md text-neutralText-primary focus:outline-none focus:border-graphite-600 cursor-pointer"
            >
              <option value="ALL">Todas las Categorías</option>
              <option value="HOMBRE">HOMBRE</option>
              <option value="DAMA">DAMA</option>
              <option value="UNISEX">UNISEX</option>
            </select>

            {/* Botón Columnas al costado de Todas las Categorías */}
            <Button
              variant="outline"
              size="sm"
              icon={Columns3}
              onClick={onOpenColumnsModal}
              title="Personalizar columnas visibles en la tabla (no afecta la exportación)"
              className="text-xs"
            >
              Columnas {visibleColumnsCount !== undefined ? `(${visibleColumnsCount})` : ''}
            </Button>
          </>
        )}
      </div>

      {/* Fila 2: Acciones en orden fijo debajo de la fila de carga (no se desplazan a la derecha) */}
      {hasTemplate && (
        <div className="flex items-center gap-2 pt-0.5">
          {/* 1. Nueva Fila */}
          <Button
            variant="secondary"
            size="sm"
            icon={Plus}
            onClick={onAddNewRow}
            title="Agregar un nuevo producto manualmente con sus 18 campos"
          >
            Nueva Fila
          </Button>

          {/* 2. + Siguiente Talla */}
          <Button
            variant="secondary"
            size="sm"
            icon={PlusCircle}
            onClick={onOpenSingleSizeModal}
            disabled={!hasSelectedModel}
            title={hasSelectedModel ? 'Agregar una sola talla a este modelo' : 'Selecciona una fila modelo en la tabla'}
          >
            + Siguiente Talla
          </Button>

          {/* 3. Generar Tallas Faltantes */}
          <Button
            variant="primary"
            size="sm"
            icon={Sparkles}
            onClick={onOpenGenerateModal}
            disabled={!hasSelectedModel}
            title={hasSelectedModel ? 'Generar todas las tallas faltantes para este modelo' : 'Selecciona una fila modelo en la tabla'}
          >
            Generar Tallas Faltantes
          </Button>

          {/* 4. Deshacer (por último) */}
          {canUndo && (
            <Button
              variant="outline"
              size="sm"
              icon={RotateCcw}
              onClick={onUndoLastBatch}
              title="Deshacer el último lote de tallas generado"
            >
              Deshacer
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
