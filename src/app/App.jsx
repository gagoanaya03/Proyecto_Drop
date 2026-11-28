import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Topbar } from '../components/layout/Topbar';
import { Sidebar } from '../components/layout/Sidebar';
import { DataTable } from '../components/data-display/DataTable';
import { InventoryToolbar } from '../modules/inventory/components/InventoryToolbar';
import { GenerationModal } from '../modules/generation-sessions/components/GenerationModal';
import { SingleSizeModal } from '../modules/generation-sessions/components/SingleSizeModal';
import { RowEditorModal } from '../modules/inventory/components/RowEditorModal';
import { ColumnVisibilityModal } from '../modules/inventory/components/ColumnVisibilityModal';
import { DiagnosticsView } from '../modules/templates/components/DiagnosticsView';
import { HistoryView } from '../modules/history/components/HistoryView';
import { RulesView } from '../modules/intelligence/components/RulesView';
import { SettingsView } from '../modules/settings/components/SettingsView';
import { ToastProvider, useToast } from '../components/ui/Toast';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EXCEL_COLUMNS } from '../shared/constants/excelColumns.js';
import { importExcelFile, createSingleRowWorkspace } from '../modules/excel/services/importExcel.js';
import { exportExcelWorkbook, triggerFileDownload } from '../modules/excel/services/exportExcel.js';
import { 
  generateNextProductCodes, 
  generateNextAlmacenCodes, 
  getMaxAlmacenCode, 
  parseProductCode, 
  formatProductCode 
} from '../modules/size-engine/services/codeGenerator.js';
import { db } from '../database/db';
import { 
  saveActiveSessionBackup, 
  getActiveSessionBackup, 
  clearActiveSessionBackup, 
  restoreWorkbookFromBackup 
} from '../modules/backup/services/backupService.js';
import { SessionBackupBanner } from '../modules/backup/components/SessionBackupBanner.jsx';
import { FilePlus2, Upload } from 'lucide-react';

const STORAGE_KEY_COLUMNS = 'inventory_generator_visible_columns_v1';

function InventoryApp() {
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('inventory');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('inventory_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('inventory_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const [workbook, setWorkbook] = useState(null);
  const [rows, setRows] = useState([]);
  const [diagnostic, setDiagnostic] = useState(null);
  const [selectedModelRow, setSelectedModelRow] = useState(null);

  // Filtros
  const [filterText, setFilterText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');

  // Estado de visibilidad de columnas con persistencia en localStorage
  const [visibleColumnKeys, setVisibleColumnKeys] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COLUMNS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed.filter(k => EXCEL_COLUMNS.some(c => c.key === k));
          if (valid.length > 0) return valid;
        }
      }
    } catch (e) {
      console.warn('Error reading columns from localStorage', e);
    }
    return EXCEL_COLUMNS.map(c => c.key);
  });

  const [isColumnsModalOpen, setIsColumnsModalOpen] = useState(false);

  const handleSaveVisibleColumns = (newKeys) => {
    setVisibleColumnKeys(newKeys);
    try {
      localStorage.setItem(STORAGE_KEY_COLUMNS, JSON.stringify(newKeys));
    } catch (e) {
      console.warn('Error saving columns to localStorage', e);
    }
  };

  // Estado sutil de guardado para ediciones directas (reemplaza alertas invasivas)
  const [saveStatus, setSaveStatus] = useState(null);
  const saveTimeoutRef = useRef(null);

  // Copia de seguridad automática de sesión (IndexedDB)
  const [activeBackup, setActiveBackup] = useState(null);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const backupTimerRef = useRef(null);

  // Al iniciar la aplicación, comprobar si existe una copia de seguridad previa
  useEffect(() => {
    async function checkSavedBackup() {
      const backup = await getActiveSessionBackup();
      if (backup && Array.isArray(backup.rows) && backup.rows.length > 0) {
        setActiveBackup(backup);
      }
    }
    checkSavedBackup();
  }, []);

  // Guardado automático en segundo plano con debounce para no saturar
  useEffect(() => {
    if (rows.length > 0 && diagnostic) {
      if (backupTimerRef.current) clearTimeout(backupTimerRef.current);
      backupTimerRef.current = setTimeout(async () => {
        const saved = await saveActiveSessionBackup({
          workbook,
          rows,
          diagnostic,
          selectedModelRow,
          historyBatches,
          visibleColumnKeys
        });
        if (saved) {
          setActiveBackup(saved);
        }
      }, 1000);
    }
    return () => {
      if (backupTimerRef.current) clearTimeout(backupTimerRef.current);
    };
  }, [rows, workbook, diagnostic, selectedModelRow, historyBatches, visibleColumnKeys]);

  // Restaurar sesión desde la copia de seguridad
  async function handleRestoreBackup() {
    if (!activeBackup) return;
    try {
      setIsRestoringBackup(true);
      const wb = await restoreWorkbookFromBackup(activeBackup);
      setWorkbook(wb);
      setRows(activeBackup.rows || []);
      setDiagnostic(activeBackup.diagnostic);
      setSelectedModelRow(activeBackup.selectedModelRow || (activeBackup.rows.length > 0 ? activeBackup.rows[0] : null));
      setHistoryBatches(activeBackup.historyBatches || []);
      if (Array.isArray(activeBackup.visibleColumnKeys) && activeBackup.visibleColumnKeys.length > 0) {
        setVisibleColumnKeys(activeBackup.visibleColumnKeys);
      }
      setActiveTab('inventory');
      addToast({
        type: 'success',
        title: 'Sesión Restaurada',
        message: `Se recuperaron ${activeBackup.rows.length} registros de "${activeBackup.filename}".`
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error al restaurar copia',
        message: err.message
      });
    } finally {
      setIsRestoringBackup(false);
    }
  }

  // Eliminar copia de seguridad local para liberar memoria
  async function handleClearBackup() {
    await clearActiveSessionBackup();
    setActiveBackup(null);
    addToast({
      type: 'info',
      title: 'Memoria Liberada',
      message: 'Se eliminó la copia de seguridad local.'
    });
  }

  // Modales de Generación
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [isSingleSizeModalOpen, setIsSingleSizeModalOpen] = useState(false);

  // Modal de Edición / Creación de Fila
  const [isRowEditorOpen, setIsRowEditorOpen] = useState(false);
  const [editingRowData, setEditingRowData] = useState(null);
  const [isCreatingRow, setIsCreatingRow] = useState(false);

  // Modal de Confirmación Estilizado
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirmar',
    onConfirm: () => {}
  });

  // Historial de lotes agregados
  const [historyBatches, setHistoryBatches] = useState([]);
  const [isExporting, setIsExporting] = useState(false);

  // Filas nuevas agregadas en la sesión
  const newRows = useMemo(() => rows.filter(r => r.isNew), [rows]);

  // Código correlativo de almacén más alto presente en el inventario actual
  const effectiveLastAlmacenCode = useMemo(() => {
    return getMaxAlmacenCode(rows, diagnostic?.lastAlmacenCodigo || '0000');
  }, [rows, diagnostic]);

  // Código correlativo de producto más alto presente en el inventario actual
  const effectiveLastProductCode = useMemo(() => {
    if (rows.length === 0) return diagnostic?.lastCodigo || 'P00000';
    let maxNum = 0;
    let prefix = 'P';
    let pad = 5;
    rows.forEach(r => {
      if (r.Codigo) {
        const p = parseProductCode(r.Codigo);
        if (p.number > maxNum) {
          maxNum = p.number;
          prefix = p.prefix;
          pad = p.length;
        }
      }
    });
    return maxNum > 0 ? formatProductCode(prefix, maxNum, pad) : (diagnostic?.lastCodigo || 'P00000');
  }, [rows, diagnostic]);

  // Diagnóstico reactivo sincronizado con los correlativos reales en tiempo real
  const displayDiagnostic = useMemo(() => {
    if (!diagnostic) return null;
    return {
      ...diagnostic,
      lastCodigo: effectiveLastProductCode,
      lastAlmacenCodigo: effectiveLastAlmacenCode,
      totalRowsWithData: rows.length
    };
  }, [diagnostic, effectiveLastProductCode, effectiveLastAlmacenCode, rows.length]);

  // Manejo de carga de archivo (soporta plantillas con 1 fila, muchas filas o vacías)
  async function handleLoadFile(file) {
    try {
      const result = await importExcelFile(file);
      setWorkbook(result.workbook);
      setRows(result.rows);
      setDiagnostic(result.diagnostic);

      // Si la plantilla tiene datos, seleccionar automáticamente la fila como modelo
      if (result.rows.length > 0) {
        setSelectedModelRow(result.rows[result.rows.length - 1]);
      } else {
        setSelectedModelRow(null);
      }

      setHistoryBatches([]);
      setActiveTab('inventory');

      addToast({
        type: 'success',
        title: 'Plantilla cargada con éxito',
        message: `Se detectaron ${result.rows.length} registros en la hoja "${result.diagnostic.sheetName}".`
      });

      // Guardar sesión en Dexie
      await db.sessions.add({
        createdAt: new Date().toISOString(),
        filename: file.name,
        rowCount: result.rows.length,
        lastCodigo: result.diagnostic.lastCodigo,
        lastAlmacenCodigo: result.diagnostic.lastAlmacenCodigo
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error al importar la plantilla',
        message: err.message
      });
    }
  }

  // Empezar en un espacio limpio con 1 sola fila base
  async function handleStartWithSingleRow() {
    try {
      const result = await createSingleRowWorkspace();
      setWorkbook(result.workbook);
      setRows(result.rows);
      setDiagnostic(result.diagnostic);
      setSelectedModelRow(result.rows[0]);
      setHistoryBatches([]);
      setActiveTab('inventory');

      addToast({
        type: 'info',
        title: 'Espacio de 1 Fila Inicializado',
        message: 'Tienes 1 fila modelo lista para editar, cambiar marca o generar tallas.'
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error al inicializar espacio',
        message: err.message
      });
    }
  }

  // Cargar plantilla local de referencia
  async function handleLoadDefaultTemplate() {
    try {
      const response = await fetch('./PLANTILLA JORDAN.xlsx');
      if (!response.ok) {
        throw new Error('No se pudo acceder al archivo PLANTILLA JORDAN.xlsx local');
      }
      const blob = await response.blob();
      const file = new File([blob], 'PLANTILLA JORDAN.xlsx', { type: blob.type });
      await handleLoadFile(file);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error al cargar plantilla predeterminada',
        message: err.message
      });
    }
  }

  // Abrir modal para crear una nueva fila desde cero
  function handleOpenCreateRow() {
    setIsCreatingRow(true);
    setEditingRowData(null);
    setIsRowEditorOpen(true);
  }

  // Abrir modal para editar fila existente
  function handleOpenEditRow(row) {
    setEditingRowData(row);
    setIsCreatingRow(false);
    setIsRowEditorOpen(true);
  }

  // Guardar fila editada o creada
  function handleSaveRow(savedData) {
    if (isCreatingRow) {
      const created = { ...savedData, isNew: true };
      setRows(prev => [...prev, created]);
      setSelectedModelRow(created);

      // Registrar en historial para que el botón Deshacer funcione como Control Z
      const batchId = Date.now().toString();
      const batchInfo = {
        id: batchId,
        action: 'Creación Manual de Producto',
        timestamp: new Date().toISOString(),
        modelCode: created.Codigo,
        firstCode: created.Codigo,
        lastCode: created.Codigo,
        rowsCount: 1,
        sizes: [created._talla || ''],
        createdRows: [created]
      };
      setHistoryBatches(prev => [batchInfo, ...prev]);

      if (diagnostic) {
        setDiagnostic(prev => ({
          ...prev,
          lastCodigo: created.Codigo,
          lastAlmacenCodigo: created.AlmacenCodigo || prev.lastAlmacenCodigo,
          totalRowsWithData: prev.totalRowsWithData + 1
        }));
      }

      addToast({
        type: 'success',
        title: 'Producto Agregado',
        message: `Se insertó el código ${created.Codigo} (${created.Descripcion}).`
      });
    } else {
      setRows(prev => prev.map(r => r.Codigo === savedData.Codigo ? savedData : r));
      if (selectedModelRow && selectedModelRow.Codigo === savedData.Codigo) {
        setSelectedModelRow(savedData);
      }

      addToast({
        type: 'info',
        title: 'Producto Actualizado',
        message: `Cambios guardados en el código ${savedData.Codigo}.`
      });
    }
  }

  // Eliminar registro directamente (sin modal de confirmación invasivo ni spam de alertas)
  function handleDeleteRow(rowToDelete) {
    setRows(prev => {
      const filtered = prev.filter(r => r.Codigo !== rowToDelete.Codigo);
      if (selectedModelRow && selectedModelRow.Codigo === rowToDelete.Codigo) {
        setSelectedModelRow(filtered.length > 0 ? filtered[filtered.length - 1] : null);
      }
      return filtered;
    });

    // Indicador sutil de guardado en Topbar, sin alertas ruidosas que se amontonan
    setSaveStatus('saved');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus(null);
    }, 2000);
  }

  // Edición directa de celda (in-place)
  function handleCellEdit(targetRow, columnKey, newValue) {
    setRows(prev => prev.map(r => {
      if (r.Codigo === targetRow.Codigo) {
        const updated = { ...r, [columnKey]: newValue };
        if (selectedModelRow && selectedModelRow.Codigo === r.Codigo) {
          setSelectedModelRow(updated);
        }
        return updated;
      }
      return r;
    }));

    // Feedback no intrusivo en Topbar (evita saturación y lag de 50 toasts en el DOM)
    setSaveStatus('saved');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus(null);
    }, 2000);
  }

  // Confirmar lote de tallas generado
  function handleConfirmGenerate({ newRows: generated, omittedSizes, modelRow }) {
    if (!generated || generated.length === 0) return;

    const batchId = Date.now().toString();
    const batchInfo = {
      id: batchId,
      action: 'Generación de Tallas Faltantes',
      timestamp: new Date().toISOString(),
      modelCode: modelRow.Codigo,
      firstCode: generated[0].Codigo,
      lastCode: generated[generated.length - 1].Codigo,
      rowsCount: generated.length,
      sizes: generated.map(r => r._talla),
      createdRows: generated
    };

    setRows(prev => [...prev, ...generated]);
    setHistoryBatches(prev => [batchInfo, ...prev]);

    if (diagnostic) {
      setDiagnostic(prev => ({
        ...prev,
        lastCodigo: generated[generated.length - 1].Codigo,
        lastAlmacenCodigo: generated[generated.length - 1].AlmacenCodigo
      }));
    }

    addToast({
      type: 'success',
      title: 'Tallas Generadas con Éxito',
      message: `Se insertaron ${generated.length} tallas (${generated[0].Codigo} a ${generated[generated.length - 1].Codigo}).`
    });

    db.historyLog.add({
      action: batchInfo.action,
      details: `${generated.length} tallas agregadas para ${modelRow.CodigoFabrica}`,
      timestamp: batchInfo.timestamp,
      reverted: false
    });
  }

  // Confirmar talla única agregada
  function handleConfirmSingleSize({ newRows: generated, modelRow }) {
    if (!generated || generated.length === 0) return;

    const singleRow = generated[0];
    const batchId = Date.now().toString();
    const batchInfo = {
      id: batchId,
      action: 'Adición de Siguiente Talla',
      timestamp: new Date().toISOString(),
      modelCode: modelRow.Codigo,
      firstCode: singleRow.Codigo,
      lastCode: singleRow.Codigo,
      rowsCount: 1,
      sizes: [singleRow._talla],
      createdRows: generated
    };

    setRows(prev => [...prev, ...generated]);
    setHistoryBatches(prev => [batchInfo, ...prev]);

    if (diagnostic) {
      setDiagnostic(prev => ({
        ...prev,
        lastCodigo: singleRow.Codigo,
        lastAlmacenCodigo: singleRow.AlmacenCodigo
      }));
    }

    addToast({
      type: 'success',
      title: 'Talla Individual Agregada',
      message: `Talla ${singleRow._talla} generada con código ${singleRow.Codigo}.`
    });

    db.historyLog.add({
      action: batchInfo.action,
      details: `Talla ${singleRow._talla} agregada para ${modelRow.CodigoFabrica}`,
      timestamp: batchInfo.timestamp,
      reverted: false
    });
  }

  // Deshacer el último lote con diálogo estilizado
  function handleUndoLastBatch(batchId = null) {
    if (historyBatches.length === 0) return;

    const targetBatch = batchId
      ? historyBatches.find(b => b.id === batchId)
      : historyBatches[0];

    if (!targetBatch) return;

    setConfirmDialog({
      isOpen: true,
      title: 'Deshacer Generación de Tallas',
      message: `¿Deseas revertir el lote "${targetBatch.action}" (${targetBatch.rowsCount} tallas)? Se eliminarán las filas creadas en esa acción.`,
      confirmText: 'Deshacer Lote',
      variant: 'primary',
      onConfirm: () => {
        const codesToRemove = new Set(targetBatch.createdRows.map(r => r.Codigo));
        const remainingRows = rows.filter(r => !codesToRemove.has(r.Codigo));

        setRows(remainingRows);
        setHistoryBatches(prev => prev.filter(b => b.id !== targetBatch.id));

        let lastCode = 'P00001';
        let lastAlmacen = '0001';
        for (let i = remainingRows.length - 1; i >= 0; i--) {
          if (remainingRows[i].Codigo) {
            lastCode = remainingRows[i].Codigo;
            lastAlmacen = remainingRows[i].AlmacenCodigo || lastAlmacen;
            break;
          }
        }

        if (diagnostic) {
          setDiagnostic(prev => ({
            ...prev,
            lastCodigo: lastCode,
            lastAlmacenCodigo: lastAlmacen
          }));
        }

        addToast({
          type: 'info',
          title: 'Generación Revertida',
          message: `Se eliminaron las ${targetBatch.rowsCount} tallas del lote.`
        });
      }
    });
  }

  // Atajo global de teclado Ctrl + Z para deshacer
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const activeTag = document.activeElement?.tagName?.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          if (historyBatches.length > 0 && !confirmDialog.isOpen) {
            e.preventDefault();
            handleUndoLastBatch();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyBatches, confirmDialog.isOpen]);

  // Exportar Excel
  async function handleExport() {
    if (!workbook) {
      addToast({
        type: 'error',
        title: 'No hay plantilla activa',
        message: 'Debes cargar primero una plantilla Excel antes de exportar.'
      });
      return;
    }

    try {
      setIsExporting(true);
      const modelRowNumber = selectedModelRow?._rowNumber || 2;
      const buffer = await exportExcelWorkbook(
        workbook,
        newRows,
        modelRowNumber,
        diagnostic?.lastDataRowNumber ? diagnostic.lastDataRowNumber + 1 : null,
        rows
      );

      const timestamp = new Date().toISOString().slice(0, 10);
      const exportName = `PLANTILLA_INVENTARIO_ACTUALIZADA_${timestamp}.xlsx`;
      triggerFileDownload(buffer, exportName);

      addToast({
        type: 'success',
        title: 'Descarga Completada',
        message: `Archivo "${exportName}" generado fielmente con ${rows.length} registros.`
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error al exportar Excel',
        message: err.message
      });
    } finally {
      setIsExporting(false);
    }
  }

  function handleResetDatabase() {
    setConfirmDialog({
      isOpen: true,
      title: 'Limpiar Base de Datos Local',
      message: '¿Estás seguro de que deseas reiniciar todos los datos locales de la aplicación (reglas aprendidas y sesiones)? Esta acción no se puede deshacer.',
      confirmText: 'Limpiar y Reiniciar',
      onConfirm: async () => {
        await db.delete();
        window.location.reload();
      }
    });
  }

  function handleClearSession() {
    setConfirmDialog({
      isOpen: true,
      title: 'Reiniciar Sesión',
      message: '¿Deseas descartar el inventario activo de esta sesión? No afectará las reglas aprendidas en tu base de datos.',
      confirmText: 'Reiniciar',
      onConfirm: () => {
        setWorkbook(null);
        setRows([]);
        setDiagnostic(null);
        setSelectedModelRow(null);
        setHistoryBatches([]);
        setActiveTab('inventory');
        addToast({
          type: 'info',
          title: 'Sesión Reiniciada',
          message: 'El espacio de trabajo ha vuelto a su estado inicial.'
        });
      }
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-neutralText-primary">
      <Topbar
        onExport={handleExport}
        isExporting={isExporting}
        hasTemplate={!!diagnostic}
        isSidebarCollapsed={isSidebarCollapsed}
        saveStatus={saveStatus}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          newRowsCount={newRows.length}
          historyCount={historyBatches.length}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={handleToggleSidebar}
        />

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-background">
          {activeTab === 'inventory' && (
            <>
              <InventoryToolbar
                onFileSelect={handleLoadFile}
                onStartWithSingleRow={handleStartWithSingleRow}
                onAddNewRow={handleOpenCreateRow}
                filterText={filterText}
                onFilterTextChange={setFilterText}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={setCategoryFilter}
                onOpenGenerateModal={() => setIsGenerateModalOpen(true)}
                onOpenSingleSizeModal={() => setIsSingleSizeModalOpen(true)}
                onOpenColumnsModal={() => setIsColumnsModalOpen(true)}
                visibleColumnsCount={visibleColumnKeys.length}
                onUndoLastBatch={() => handleUndoLastBatch()}
                canUndo={historyBatches.length > 0}
                hasTemplate={!!diagnostic}
                hasSelectedModel={!!selectedModelRow}
              />

              {!diagnostic ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in overflow-y-auto">
                  {/* Banner de Copia de Seguridad Local si existe */}
                  {activeBackup && (
                    <SessionBackupBanner
                      backup={activeBackup}
                      onRestore={handleRestoreBackup}
                      onDiscard={handleClearBackup}
                      isRestoring={isRestoringBackup}
                    />
                  )}

                  <div className="w-16 h-16 rounded-2xl bg-surface border border-border flex items-center justify-center text-graphite-700 shadow-xs mb-4">
                    <span className="text-2xl font-bold font-mono">18</span>
                  </div>
                  <h3 className="text-base font-semibold text-graphite-900">
                    Carga o Inicializa tu Plantilla de Inventario
                  </h3>
                  <p className="text-xs text-neutralText-secondary max-w-md mt-1 mb-6">
                    Soporta plantillas con datos previos, archivos con 1 sola fila modelo o plantillas en blanco. Valida automáticamente las 18 columnas oficiales.
                  </p>
                  <div className="flex items-center flex-wrap justify-center gap-3">
                    <button
                      onClick={handleStartWithSingleRow}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-surface border border-border text-graphite-900 rounded-lg hover:bg-graphite-50 transition-all active:scale-[0.98] shadow-xs"
                    >
                      <FilePlus2 className="w-4 h-4 text-graphite-600" />
                      Empezar con 1 Fila Modelo
                    </button>
                    <button
                      onClick={() => document.getElementById('toolbar-file-input')?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-graphite-900 text-white rounded-lg hover:bg-graphite-800 transition-all active:scale-[0.98] shadow-xs"
                    >
                      <Upload className="w-4 h-4" />
                      Cargar mi Archivo Excel (.xlsx)
                    </button>
                  </div>
                </div>
              ) : (
                <DataTable
                  rows={rows}
                  selectedModelRow={selectedModelRow}
                  onSelectModelRow={setSelectedModelRow}
                  onEditRow={handleOpenEditRow}
                  onDeleteRow={handleDeleteRow}
                  onCellEdit={handleCellEdit}
                  onAddNewRow={handleOpenCreateRow}
                  onStartWithSingleRow={handleStartWithSingleRow}
                  filterText={filterText}
                  brandFilter={brandFilter}
                  categoryFilter={categoryFilter}
                  visibleColumnKeys={visibleColumnKeys}
                />
              )}
            </>
          )}

          {activeTab === 'diagnostics' && (
            <div className="flex-1 overflow-auto animate-fade-in">
              <DiagnosticsView diagnostic={displayDiagnostic} totalRows={rows.length} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="flex-1 overflow-auto animate-fade-in">
              <HistoryView
                historyBatches={historyBatches}
                onUndoBatch={handleUndoLastBatch}
                activeBackup={activeBackup}
                onRestoreBackup={!diagnostic && activeBackup ? handleRestoreBackup : null}
                onClearBackup={activeBackup ? handleClearBackup : null}
              />
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="flex-1 overflow-auto animate-fade-in">
              <RulesView />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="flex-1 overflow-auto animate-fade-in">
              <SettingsView 
                onClearSession={handleClearSession} 
                onResetDatabase={handleResetDatabase}
                activeBackup={activeBackup}
                onRestoreBackup={!diagnostic && activeBackup ? handleRestoreBackup : null}
                onClearBackup={activeBackup ? handleClearBackup : null}
              />
            </div>
          )}
        </main>
      </div>

      {/* Modal de Generación de Tallas Faltantes */}
      <GenerationModal
        isOpen={isGenerateModalOpen}
        onClose={() => setIsGenerateModalOpen(false)}
        modelRow={selectedModelRow}
        allRows={rows}
        lastProductCode={effectiveLastProductCode}
        lastAlmacenCode={effectiveLastAlmacenCode}
        onConfirmGenerate={handleConfirmGenerate}
      />

      {/* Modal de Siguiente Talla Individual */}
      <SingleSizeModal
        isOpen={isSingleSizeModalOpen}
        onClose={() => setIsSingleSizeModalOpen(false)}
        modelRow={selectedModelRow}
        allRows={rows}
        lastProductCode={effectiveLastProductCode}
        lastAlmacenCode={effectiveLastAlmacenCode}
        onConfirmSingleSize={handleConfirmSingleSize}
      />

      {/* Modal de Edición o Creación Manual de Fila */}
      <RowEditorModal
        isOpen={isRowEditorOpen}
        onClose={() => setIsRowEditorOpen(false)}
        initialData={editingRowData}
        onSave={handleSaveRow}
        isCreating={isCreatingRow}
        nextSuggestedCode={generateNextProductCodes(effectiveLastProductCode, 1)[0]}
        nextSuggestedAlmacen={generateNextAlmacenCodes(effectiveLastAlmacenCode, 1)[0]}
        defaultBrand={selectedModelRow?.MarcaDescripcion || diagnostic?.detectedBrand || 'JORDAN'}
        defaultCategory={selectedModelRow?.CategoriaProductoDescripcion || 'UNISEX'}
      />

      {/* Diálogo de Confirmación Estilizado */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText={confirmDialog.confirmText}
        variant={confirmDialog.variant}
        onConfirm={confirmDialog.onConfirm}
      />

      {/* Modal de Configuración de Columnas Visibles */}
      <ColumnVisibilityModal
        isOpen={isColumnsModalOpen}
        onClose={() => setIsColumnsModalOpen(false)}
        visibleColumns={visibleColumnKeys}
        onSaveVisibleColumns={handleSaveVisibleColumns}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <InventoryApp />
    </ToastProvider>
  );
}
