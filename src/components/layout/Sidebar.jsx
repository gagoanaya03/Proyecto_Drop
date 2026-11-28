import React from 'react';
import { 
  TableProperties, 
  History, 
  Settings, 
  FileCheck,
  BrainCircuit,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { cn } from '../../shared/utils/classNames';

export function Sidebar({
  activeTab,
  onSelectTab,
  newRowsCount,
  historyCount,
  isCollapsed = false,
  onToggleCollapse
}) {
  const navItems = [
    { id: 'inventory', label: 'Inventario', icon: TableProperties, count: null },
    { id: 'diagnostics', label: 'Plantilla & Diagnóstico', icon: FileCheck, count: null },
    { id: 'history', label: 'Historial de Sesión', icon: History, count: historyCount > 0 ? historyCount : null },
    { id: 'rules', label: 'Memoria de Decisiones', icon: BrainCircuit, count: null },
    { id: 'settings', label: 'Configuración', icon: Settings, count: null },
  ];

  return (
    <aside
      className={cn(
        'bg-surface border-r border-border/80 flex flex-col shrink-0 select-none transition-all duration-200 ease-in-out',
        isCollapsed ? 'w-14' : 'w-56'
      )}
    >
      {/* Navigation Items */}
      <div className="p-2 space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={isCollapsed ? `${item.label}${item.count ? ` (${item.count})` : ''}` : undefined}
              className={cn(
                'w-full flex items-center rounded-xl text-xs font-medium transition-all duration-150 relative text-left',
                isCollapsed
                  ? 'justify-center p-2.5'
                  : 'justify-between px-3 py-2',
                isActive
                  ? 'bg-graphite-950 text-white shadow-xs'
                  : 'text-neutralText-secondary hover:text-graphite-950 hover:bg-surface-subtle'
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex items-center justify-center shrink-0">
                  <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-neutralText-muted')} />
                  {isCollapsed && item.count !== null && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-surface" />
                  )}
                </div>
                {!isCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </div>

              {!isCollapsed && item.count !== null && (
                <span
                  className={cn(
                    'text-[10px] font-mono px-1.5 py-0.2 rounded-md',
                    isActive ? 'bg-graphite-800 text-white' : 'bg-graphite-100 text-graphite-700'
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Footer & Toggle Collapse */}
      <div className="p-2 border-t border-border/70 bg-surface-subtle/50">
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={cn(
              "w-full flex items-center rounded-lg text-neutralText-secondary hover:text-graphite-950 hover:bg-surface transition-colors border border-transparent hover:border-border/60 text-xs",
              isCollapsed ? "justify-center p-2.5" : "justify-between px-2.5 py-2"
            )}
            title={isCollapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
            aria-label={isCollapsed ? "Expandir menú lateral" : "Contraer menú lateral"}
          >
            {!isCollapsed && <span className="text-xs font-medium">Contraer menú</span>}
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}
      </div>
    </aside>
  );
}
