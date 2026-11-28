import React from 'react';
import { Database, RefreshCw, ShieldCheck, HardDrive, Trash2, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { formatBytes } from '../../backup/services/backupService.js';

export function SettingsView({ 
  onClearSession, 
  onResetDatabase,
  activeBackup,
  onRestoreBackup,
  onClearBackup
}) {
  const backupSize = activeBackup
    ? formatBytes(
        (activeBackup.workbookBuffer ? (activeBackup.workbookBuffer.byteLength || activeBackup.workbookBuffer.length || 0) : 0) +
        (activeBackup.rows ? JSON.stringify(activeBackup.rows).length : 0)
      )
    : '0 KB';

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-graphite-900 tracking-tight">Configuración del Sistema</h2>
        <p className="text-xs text-neutralText-secondary mt-0.5">
          Ajustes de persistencia local, almacenamiento, copias de seguridad y memoria.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl shadow-xs divide-y divide-border text-xs">
        {/* Copia de Seguridad de Sesión */}
        <div className="p-5 flex items-center justify-between flex-wrap gap-4">
          <div className="space-y-1 max-w-lg">
            <div className="font-semibold text-graphite-900 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-amber-600" />
              <span>Copia de Seguridad de Sesión (Memoria Local)</span>
            </div>
            <p className="text-neutralText-secondary leading-relaxed">
              Respaldo automático de tu trabajo en IndexedDB para que nunca pierdas datos si la página se refresca o se cierra.
            </p>
            {activeBackup ? (
              <div className="text-[11px] text-graphite-700 font-mono pt-1">
                Estado: <span className="font-semibold text-emerald-700">Guardada</span> &bull; {activeBackup.rowCount} registros &bull; {activeBackup.filename} &bull; Ocupa {backupSize}
              </div>
            ) : (
              <div className="text-[11px] text-neutralText-muted italic pt-1">
                No hay ninguna copia de seguridad almacenada actualmente.
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeBackup && onRestoreBackup && (
              <Button
                variant="outline"
                size="sm"
                icon={RotateCcw}
                onClick={onRestoreBackup}
                title="Cargar esta copia de seguridad en la tabla"
              >
                Restaurar
              </Button>
            )}
            <Button
              variant={activeBackup ? 'outline' : 'subtle'}
              size="sm"
              icon={Trash2}
              onClick={onClearBackup}
              disabled={!activeBackup}
              className={activeBackup ? 'text-red-700 hover:text-red-800 border-red-200' : ''}
              title="Borrar copia de seguridad para liberar memoria local"
            >
              Liberar Memoria
            </Button>
          </div>
        </div>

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
