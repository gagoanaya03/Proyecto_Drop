import React from 'react';
import { Settings, Database, RefreshCw, ShieldCheck } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export function SettingsView({ onClearSession, onResetDatabase }) {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-graphite-900 tracking-tight">Configuración del Sistema</h2>
        <p className="text-xs text-neutralText-secondary mt-0.5">
          Ajustes de persistencia local, almacenamiento y modo de operación.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl shadow-xs divide-y divide-border text-xs">
        <div className="p-5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="font-semibold text-graphite-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Privacidad y Operación Local-First</span>
            </div>
            <p className="text-neutralText-secondary">
              Todos los archivos y operaciones se procesan directamente en el navegador del cliente. Ningún dato empresarial viaja a servidores externos.
            </p>
          </div>
          <span className="font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
            100% Offline
          </span>
        </div>

        <div className="p-5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="font-semibold text-graphite-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-graphite-600" />
              <span>Base de Datos IndexedDB (Dexie)</span>
            </div>
            <p className="text-neutralText-secondary">
              Almacenamiento persistente de configuraciones, memoria de decisiones y sesiones activas.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onResetDatabase}>
            Limpiar Base Local
          </Button>
        </div>

        <div className="p-5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="font-semibold text-graphite-900 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-graphite-600" />
              <span>Reiniciar Sesión Actual</span>
            </div>
            <p className="text-neutralText-secondary">
              Descarta la plantilla en memoria y las filas agregadas sin afectar la base de datos de reglas.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={onClearSession}>
            Reiniciar Sesión
          </Button>
        </div>
      </div>
    </div>
  );
}
