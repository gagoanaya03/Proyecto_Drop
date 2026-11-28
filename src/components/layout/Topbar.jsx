import React from 'react';
import { Download, FileSpreadsheet, CheckCircle2, Eraser } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../shared/utils/classNames';

export function Topbar({
  onExport,
  onClearAll,
  isExporting,
  isClearing = false,
  hasTemplate,
  hasData = false,
  isSidebarCollapsed,
  saveStatus = null
}) {
  return (
    <header className="h-14 bg-surface border-b border-border/80 flex items-center justify-between sticky top-0 z-20 shadow-2xs select-none">
      {/* Brand / Logo: Alineado de forma estricta con la columna del Sidebar */}
      <div
        className={cn(
          "h-full flex items-center border-r border-border/80 shrink-0 transition-all duration-200 ease-in-out",
          isSidebarCollapsed ? "w-14 justify-center" : "w-56 px-4 justify-start"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-graphite-950 text-white flex items-center justify-center shadow-xs shrink-0">
            <FileSpreadsheet className="w-4.5 h-4.5" />
          </div>
          {!isSidebarCollapsed && (
            <span className="text-sm font-bold text-graphite-950 tracking-tight leading-none truncate">
              Inventor de Excel
            </span>
          )}
        </div>
      </div>

      {/* Acciones principales a la derecha */}
      <div className="flex-1 h-full px-5 flex items-center justify-end">
        {/* Indicador sutil de guardado automático (sin alertas intrusivas) */}
        {saveStatus === 'saving' && (
          <div className="flex items-center gap-1.5 text-xs text-graphite-600 mr-4 animate-fade-in font-medium select-none">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>Guardando cambios...</span>
          </div>
        )}
        {saveStatus === 'saved' && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full mr-4 animate-fade-in font-medium select-none shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Guardado</span>
          </div>
        )}

        {/* Botón Limpiar: Limpia el espacio de trabajo activo de forma inmediata */}
        <Button
          variant="outline"
          size="sm"
          icon={Eraser}
          onClick={onClearAll}
          disabled={(!hasTemplate && !hasData) || isClearing}
          className="text-graphite-700 hover:text-red-700 hover:bg-red-50/80 hover:border-red-200/90 transition-all mr-2.5"
          title="Limpiar todo el espacio de trabajo actual sin afectar tus reglas guardadas"
        >
          {isClearing ? 'Limpiando...' : 'Limpiar'}
        </Button>

        <Button
          variant="primary"
          size="sm"
          icon={Download}
          onClick={onExport}
          disabled={!hasTemplate || isExporting}
        >
          {isExporting ? 'Exportando...' : 'Descargar Excel (.xlsx)'}
        </Button>
      </div>
    </header>
  );
}
