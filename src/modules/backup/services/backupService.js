import { db } from '../../../database/db.js';
import ExcelJS from 'exceljs';
import { EXCEL_COLUMNS, EXPECTED_SHEET_NAME } from '../../../shared/constants/excelColumns.js';

const BACKUP_KEY = 'active_session';

/**
 * Guarda una copia de seguridad en caliente del estado completo de la sesión.
 * Utiliza IndexedDB (Dexie) para no saturar localStorage y permitir almacenar
 * miles de registros junto con el binario del libro Excel.
 */
export async function saveActiveSessionBackup({
  workbook,
  rows,
  diagnostic,
  selectedModelRow,
  historyBatches = [],
  visibleColumnKeys = []
}) {
  if (!rows || rows.length === 0) return null;

  try {
    let workbookBuffer = null;
    if (workbook && typeof workbook.xlsx?.writeBuffer === 'function') {
      workbookBuffer = await workbook.xlsx.writeBuffer();
    }

    const backupPayload = {
      key: BACKUP_KEY,
      updatedAt: new Date().toISOString(),
      filename: diagnostic?.filename || 'Plantilla_Sesion.xlsx',
      sheetName: diagnostic?.sheetName || EXPECTED_SHEET_NAME,
      rowCount: rows.length,
      lastCodigo: diagnostic?.lastCodigo || rows[rows.length - 1]?.Codigo || 'P00000',
      lastAlmacenCodigo: diagnostic?.lastAlmacenCodigo || rows[rows.length - 1]?.AlmacenCodigo || '0001',
      rows,
      diagnostic,
      selectedModelRow,
      historyBatches,
      visibleColumnKeys,
      workbookBuffer
    };

    await db.sessionBackup.put(backupPayload);
    return backupPayload;
  } catch (error) {
    console.warn('Error al guardar la copia de seguridad de la sesión:', error);
    return null;
  }
}

/**
 * Obtiene la copia de seguridad activa guardada localmente si existe.
 */
export async function getActiveSessionBackup() {
  try {
    const backup = await db.sessionBackup.get(BACKUP_KEY);
    return backup || null;
  } catch (error) {
    console.warn('Error al leer la copia de seguridad:', error);
    return null;
  }
}

/**
 * Elimina la copia de seguridad activa para liberar memoria.
 */
export async function clearActiveSessionBackup() {
  try {
    await db.sessionBackup.delete(BACKUP_KEY);
    return true;
  } catch (error) {
    console.warn('Error al eliminar la copia de seguridad:', error);
    return false;
  }
}

/**
 * Reconstruye un ExcelJS.Workbook a partir del buffer guardado o a partir de las filas.
 */
export async function restoreWorkbookFromBackup(backup) {
  if (!backup) throw new Error('No hay copia de seguridad válida para restaurar');

  const workbook = new ExcelJS.Workbook();

  if (backup.workbookBuffer) {
    try {
      await workbook.xlsx.load(backup.workbookBuffer);
      return workbook;
    } catch (e) {
      console.warn('No se pudo cargar el buffer del workbook, reconstruyendo hoja...', e);
    }
  }

  // Fallback si no hay buffer: reconstruir hoja canónica con las filas
  const sheet = workbook.addWorksheet(backup.sheetName || EXPECTED_SHEET_NAME);
  sheet.addRow(EXCEL_COLUMNS.map(c => c.label));

  if (Array.isArray(backup.rows)) {
    backup.rows.forEach(r => {
      sheet.addRow(EXCEL_COLUMNS.map(col => r[col.key] || ''));
    });
  }

  return workbook;
}

/**
 * Calcula un tamaño aproximado legible en KB o MB del espacio utilizado por la copia.
 */
export function formatBytes(bytes) {
  if (!bytes || typeof bytes !== 'number' || bytes <= 0 || isNaN(bytes)) return '0 KB';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
