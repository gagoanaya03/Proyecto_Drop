import React from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../shared/utils/classNames';

export function Topbar({
  onExport,
  isExporting,
  hasTemplate,
  isSidebarCollapsed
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
