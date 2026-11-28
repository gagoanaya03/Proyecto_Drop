import { EXCEL_COLUMNS, EXPECTED_SHEET_NAME } from '../../../shared/constants/excelColumns.js';

/**
 * Adaptador de plantilla para JORDAN.
 * Declara las 18 columnas, la hoja oficial y las reglas de extracción.
 */
export const JordanTemplateAdapter = {
  id: 'JORDAN',
  name: 'Plantilla JORDAN Oficial',
  expectedSheetName: EXPECTED_SHEET_NAME,
  expectedColumns: EXCEL_COLUMNS.map(c => c.label),

  validateStructure(worksheet) {
    if (!worksheet) {
      return { isValid: false, error: `No se encontró la hoja requerida: "${this.expectedSheetName}"` };
    }

    const firstRow = worksheet.getRow(1);
    const actualHeaders = [];
    firstRow.eachCell((cell, colNumber) => {
      actualHeaders[colNumber - 1] = String(cell.value || '').trim();
    });

    const missing = [];
    const misplaced = [];

    this.expectedColumns.forEach((expectedCol, idx) => {
      const actualCol = actualHeaders[idx];
      if (!actualCol) {
        missing.push({ column: expectedCol, index: idx + 1 });
      } else if (actualCol !== expectedCol) {
        misplaced.push({ expected: expectedCol, actual: actualCol, index: idx + 1 });
      }
    });

    if (missing.length > 0 || misplaced.length > 0) {
      return {
        isValid: false,
        error: 'La estructura de columnas de la plantilla no coincide exactamente con el formato esperado.',
        details: { missing, misplaced, actualHeaders }
      };
    }

    return { isValid: true, headers: actualHeaders };
  },

  /**
   * Extrae el valor de una celda preservando tipos estrictos (especialmente texto con ceros iniciales).
   */
  getCellValue(cell, colIndex) {
    if (!cell) return '';
    let val = cell.value;
    if (val === null || val === undefined) return '';

    // Manejo de objetos enriquecidos de ExcelJS (fórmulas, rich text)
    if (typeof val === 'object') {
      if (val.result !== undefined) val = val.result;
      else if (val.richText) val = val.richText.map(t => t.text).join('');
      else if (val.text) val = val.text;
    }

    const str = String(val).trim();

    // AlmacenCodigo (Col 17) debe conservarse como texto con ceros iniciales
    if (colIndex === 17) {
      return str;
    }

    return str;
  }
};

/**
 * Catálogo de adaptadores disponibles.
 */
export const TEMPLATE_ADAPTERS = {
  JORDAN: JordanTemplateAdapter
};

export function getTemplateAdapter(brand = 'JORDAN') {
  return TEMPLATE_ADAPTERS[brand.toUpperCase()] || JordanTemplateAdapter;
}
