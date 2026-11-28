import React from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary capturó un error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      indexedDB.deleteDatabase('InventoryGeneratorDB');
    } catch (e) {
      console.warn('Error al limpiar datos locales:', e);
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-red-200 rounded-2xl p-6 shadow-sm text-center animate-fade-in">
            <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-graphite-950">
              Ocurrió un error en la aplicación
            </h2>
            <p className="text-xs text-neutralText-secondary mt-1.5 leading-relaxed">
              La interfaz no pudo completarse debido a un error inesperado. Puedes intentar recargar la página o restablecer la memoria local.
            </p>
            {this.state.error?.message && (
              <div className="my-4 p-3 bg-red-50/60 border border-red-200/60 rounded-xl text-[11px] font-mono text-red-800 text-left overflow-x-auto max-h-24">
                {this.state.error.message}
              </div>
            )}
            <div className="flex items-center justify-center gap-3 mt-5">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:text-red-800 hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                title="Limpiar datos temporales de almacenamiento"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Limpiar datos locales
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-graphite-900 hover:bg-graphite-800 rounded-lg transition-colors shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Recargar página
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
