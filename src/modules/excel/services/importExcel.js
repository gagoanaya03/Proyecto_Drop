import ExcelJS from 'exceljs';
import { EXCEL_COLUMNS, EXPECTED_SHEET_NAME } from '../../../shared/constants/excelColumns.js';
import { getTemplateAdapter } from './templateAdapter.js';

/**
 * Servicio de importación fiel de plantillas Excel empresariales.
 * Busca inteligentemente la hoja de datos (por nombre o por estructura)
 * y soporta plantillas con 1 sola fila, plantillas completas o vacías.
 */
export async function importExcelFile(file, brand = 'JORDAN') {
  if (!file) throw new Error('No se proporcionó ningún archivo');

  const arrayBuffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const adapter = getTemplateAdapter(brand);

  // 1. Detección flexible de la hoja de trabajo
  let worksheet = workbook.getWorksheet(adapter.expectedSheetName);

  if (!worksheet) {
    // Buscar si alguna otra hoja tiene los 18 encabezados esperados
    worksheet = workbook.worksheets.find(ws => {
      const v = adapter.validateStructure(ws);
      return v.isValid;
    });
  }

  if (!worksheet && workbook.worksheets.length > 0) {
    // Fallback: tomar la primera hoja del libro
    worksheet = workbook.worksheets[0];
  }

  if (!worksheet) {
    throw new Error('El archivo Excel no contiene ninguna hoja de trabajo válida.');
  }

  // Validar estructura de columnas
  const validation = adapter.validateStructure(worksheet);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  const rows = [];
  let maxNumericCode = 0;
  let codePrefix = 'P';
  let maxCodeNumberLength = 5;
  let lastCodigoFound = '';
  let lastAlmacenCodigoFound = '';
  let maxNumericAlmacen = 0;
  let maxAlmacenLength = 4;
  let lastDataRowNumber = 1;

  // Analizar filas de datos (a partir de la fila 2)
  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
    const row = worksheet.getRow(rowNumber);
    const codigoVal = adapter.getCellValue(row.getCell(1), 1);
    const descVal = adapter.getCellValue(row.getCell(2), 2);

    // Si la fila no tiene código ni descripción, la ignoramos si está vacía
    if (!codigoVal && !descVal) continue;

    lastDataRowNumber = rowNumber;

    const rowData = {
      _rowNumber: rowNumber,
      isNew: false
    };

    EXCEL_COLUMNS.forEach((col, idx) => {
      const cell = row.getCell(idx + 1);
      rowData[col.key] = adapter.getCellValue(cell, idx + 1);
    });

    // Análisis de correlativo de Código (ej. P00275)
    if (codigoVal) {
      lastCodigoFound = codigoVal;
      const match = codigoVal.match(/^([A-Za-z]+)(\d+)$/);
      if (match) {
        codePrefix = match[1];
        const numPart = match[2];
        maxCodeNumberLength = Math.max(maxCodeNumberLength, numPart.length);
        const numVal = parseInt(numPart, 10);
        if (numVal > maxNumericCode) {
          maxNumericCode = numVal;
        }
      }
    }

    if (rowData.AlmacenCodigo) {
      lastAlmacenCodigoFound = rowData.AlmacenCodigo;
      const str = String(rowData.AlmacenCodigo).trim();
      const num = parseInt(str, 10);
      if (!isNaN(num)) {
        if (num > maxNumericAlmacen) {
          maxNumericAlmacen = num;
        }
        if (str.length > maxAlmacenLength) {
          maxAlmacenLength = str.length;
        }
      }
    }

    rows.push(rowData);
  }

  const effectiveLastAlmacen = maxNumericAlmacen > 0
    ? String(maxNumericAlmacen).padStart(maxAlmacenLength, '0')
    : (lastAlmacenCodigoFound || '0001');

  const diagnostic = {
    filename: file.name,
    sheetName: worksheet.name,
    totalRowsWithData: rows.length,
    lastDataRowNumber: lastDataRowNumber > 1 ? lastDataRowNumber : 1,
    lastCodigo: lastCodigoFound || (maxNumericCode > 0 ? `${codePrefix}${String(maxNumericCode).padStart(maxCodeNumberLength, '0')}` : 'P00000'),
    maxNumericCode,
    codePrefix,
    codePadding: maxCodeNumberLength || 5,
    lastAlmacenCodigo: effectiveLastAlmacen,
    detectedBrand: rows[0]?.MarcaDescripcion || brand
  };

  return {
    workbook,
    worksheet,
    rows,
    diagnostic
  };
}

/**
 * Crea un espacio de trabajo con una plantilla limpia de 1 sola fila base.
 */
export async function createSingleRowWorkspace(initialRow = null) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(EXPECTED_SHEET_NAME);

  // Fila 1: Encabezados oficiales
  const headers = EXCEL_COLUMNS.map(c => c.label);
  worksheet.addRow(headers);

  // Fila 2: La única fila modelo inicial
  const defaultRow = initialRow || {
    isNew: false,
    Codigo: 'P00001',
    Descripcion: 'HQ6999 600 - AIR JORDAN LOW 38',
    CodigoFabrica: 'HQ6999 600',
    MarcaDescripcion: 'JORDAN',
    ClasificacionProductoServicioDescripcion: 'ZAPATILLAS',
    Activo: 'True',
    CategoriaProductoDescripcion: 'UNISEX',
    ArticuloCompra: 'True',
    ArticuloVenta: 'True',
    ArticuloIventario: 'True',
    DescripcionAlternativa: '',
    UnidadDescripcion: 'UNIDAD',
    UnidadCompra: 'True',
    UnidadAlmacenamiento: 'True',
    PersonaCodigo: '',
    ImpuestoAbreviacion: 'IGV',
    AlmacenCodigo: '0001',
    CategoriaContableDescripcion: 'MERCADERIA NACIONALES'
  };

  const rowValues = EXCEL_COLUMNS.map(col => defaultRow[col.key] || '');
  worksheet.addRow(rowValues);

  const rowData = {
    ...defaultRow,
    _rowNumber: 2
  };

  const diagnostic = {
    filename: 'Plantilla_1_Fila.xlsx',
    sheetName: EXPECTED_SHEET_NAME,
    totalRowsWithData: 1,
    lastDataRowNumber: 2,
    lastCodigo: defaultRow.Codigo,
    maxNumericCode: 1,
    codePrefix: 'P',
    codePadding: 5,
    lastAlmacenCodigo: defaultRow.AlmacenCodigo,
    detectedBrand: defaultRow.MarcaDescripcion
  };

  return {
    workbook,
    worksheet,
    rows: [rowData],
    diagnostic
  };
}
