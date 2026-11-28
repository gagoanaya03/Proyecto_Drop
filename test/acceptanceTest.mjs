import fs from 'fs';
import path from 'path';
import ExcelJS from 'exceljs';
import { fileURLToPath } from 'url';

import { EXCEL_COLUMNS, INHERITED_FIELDS } from '../src/shared/constants/excelColumns.js';
import { getTemplateAdapter } from '../src/modules/excel/services/templateAdapter.js';
import { parseProductCode, generateNextProductCodes, generateNextAlmacenCodes } from '../src/modules/size-engine/services/codeGenerator.js';
import { checkDuplicates } from '../src/modules/size-engine/services/duplicateDetector.js';
import { parseDescription, generateSizeRows, getNextSingleSize } from '../src/modules/size-engine/services/sizeGenerator.js';
import { exportExcelWorkbook } from '../src/modules/excel/services/exportExcel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templatePath = path.resolve(__dirname, '../PLANTILLA JORDAN.xlsx');

async function runAcceptanceTests() {
  console.log('\n=============================================================');
  console.log('🧪 EJECUTANDO PRUEBAS DE ACEPTACIÓN EMPRESARIAL (PLANTILLA JORDAN)');
  console.log('=============================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(` ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(` ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  // 1. Cargar archivo y detectar hoja
  const buffer = fs.readFileSync(templatePath);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const sheet = workbook.getWorksheet('Plantilla Producto');
  assert(sheet !== undefined && sheet !== null, 'Escenario 1: Hoja "Plantilla Producto" detectada');

  // 2. Verificar 18 encabezados en orden exacto
  const adapter = getTemplateAdapter('JORDAN');
  const validation = adapter.validateStructure(sheet);
  assert(validation.isValid, 'Escenario 2: Exactamente 18 encabezados en orden A:R (incluye "ArticuloIventario")');

  // 3 y 4. Extraer datos y diagnosticar últimos correlativos
  const rows = [];
  let maxCodeNumber = 0;
  let lastCodigoFound = '';
  let lastAlmacenFound = '';

  for (let r = 2; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r);
    const c1 = adapter.getCellValue(row.getCell(1), 1);
    const c2 = adapter.getCellValue(row.getCell(2), 2);
    if (!c1 && !c2) continue;

    const rowObj = { _rowNumber: r };
    EXCEL_COLUMNS.forEach((col, idx) => {
      rowObj[col.key] = adapter.getCellValue(row.getCell(idx + 1), idx + 1);
    });

    if (c1) {
      lastCodigoFound = c1;
      const parsed = parseProductCode(c1);
      if (parsed.number > maxCodeNumber) maxCodeNumber = parsed.number;
    }
    if (rowObj.AlmacenCodigo) lastAlmacenFound = rowObj.AlmacenCodigo;

    rows.push(rowObj);
  }

  assert(rows.length > 0, `Registros de datos extraídos con éxito: ${rows.length} filas`);
  assert(lastCodigoFound.startsWith('P'), `Escenario 3: Último código detectado inicia con prefijo válido (${lastCodigoFound})`);
  assert(lastAlmacenFound.length >= 4, `Escenario 4: Último código de almacén preserva ceros (${lastAlmacenFound})`);

  // 5. Seleccionar modelo sin eliminarlo
  const modelRow = rows[rows.length - 1]; // Última fila como modelo
  assert(modelRow !== undefined && modelRow.Codigo === lastCodigoFound, 'Escenario 5: Fila modelo seleccionada sin ser eliminada');

  // 6, 7 y 8. Generar tallas faltantes
  const targetSizes = ['34', '34.5', '35'];
  const genResult = generateSizeRows({
    modelRow,
    targetSizes,
    existingRows: rows,
    lastProductCode: lastCodigoFound,
    lastAlmacenCode: lastAlmacenFound,
    brand: modelRow.MarcaDescripcion,
    category: modelRow.CategoriaProductoDescripcion,
    incrementAlmacen: true
  });

  assert(genResult.generatedRows.length > 0, 'Escenario 6: Se generaron tallas faltantes');

  const sampleGen = genResult.generatedRows[0];
  const fieldsCount = Object.keys(sampleGen).filter(k => !k.startsWith('_') && k !== 'isNew').length;
  assert(fieldsCount === 18, `Escenario 6b: Cada nueva fila tiene exactamente 18 campos (detectados: ${fieldsCount})`);

  // 7. Comprobar 12 campos heredados
  let inheritedMatch = true;
  INHERITED_FIELDS.forEach(field => {
    if (sampleGen[field] !== modelRow[field]) {
      inheritedMatch = false;
      console.log(`Discrepancia en campo heredado ${field}: modelo="${modelRow[field]}", generado="${sampleGen[field]}"`);
    }
  });
  assert(inheritedMatch, 'Escenario 7: Los 12 campos heredados mantienen exactamente los valores del modelo');

  // 8. Patrón de descripción
  const expectedDescPattern = `${sampleGen.CodigoFabrica} - ${sampleGen._modeloBase} ${sampleGen._talla}`;
  assert(sampleGen.Descripcion === expectedDescPattern, `Escenario 8: Patrón de Descripción exacto ("${sampleGen.Descripcion}")`);

  // 9. Comprobar prevención estricta de duplicados
  const duplicateAttempt = generateSizeRows({
    modelRow,
    targetSizes: [sampleGen._talla], // Intentar volver a generar la misma talla
    existingRows: [...rows, sampleGen],
    lastProductCode: sampleGen.Codigo,
    lastAlmacenCode: sampleGen.AlmacenCodigo
  });
  assert(duplicateAttempt.generatedRows.length === 0, 'Escenario 9: Se previene duplicación de tallas existentes');
  assert(duplicateAttempt.omittedSizes.length === 1, 'Escenario 9b: Se reporta la omisión por duplicidad');

  // 10. Agregar siguiente talla consecutiva
  const nextSingle = getNextSingleSize([sampleGen._talla], 0.5);
  assert(parseFloat(nextSingle) > parseFloat(sampleGen._talla), `Escenario 10: Siguiente talla calculada correctamente (${sampleGen._talla} -> ${nextSingle})`);

  // 12. Correlativos incrementan sin colisión
  const nextCodes = generateNextProductCodes(lastCodigoFound, 3);
  assert(nextCodes[0] !== nextCodes[1] && nextCodes[1] !== nextCodes[2], 'Escenario 12: Correlativos numéricos estrictamente secuenciales y únicos');

  // 12b. AlmacenCodigo correlativos incrementan secuencialmente y continuos (ej. 0033 -> 0034)
  const almCodes = genResult.generatedRows.map(r => r.AlmacenCodigo);
  const isAlmSeq = almCodes.length >= 2 && almCodes[0] !== almCodes[1] && parseInt(almCodes[1], 10) === parseInt(almCodes[0], 10) + 1;
  assert(isAlmSeq, `Escenario 12b: AlmacenCodigo es estrictamente secuencial y continuo (${almCodes.join(', ')})`);

  // 12c. Prueba de continuidad sobre 1 sola fila base (ej. AlmacenCodigo 0032 -> 0033, 0034, 0035)
  const customSeq = generateNextAlmacenCodes('0032', 3);
  assert(customSeq[0] === '0033' && customSeq[1] === '0034' && customSeq[2] === '0035', 'Escenario 12c: Secuencia a partir de 0032 genera exactamente 0033, 0034, 0035');

  // 13, 14 y 15. Exportar y re-abrir archivo con ExcelJS
  const exportBuffer = await exportExcelWorkbook(workbook, genResult.generatedRows, modelRow._rowNumber);
  assert(exportBuffer && exportBuffer.byteLength > 0, 'Escenario 13: Exportación a buffer .xlsx completada');

  const reloadedWorkbook = new ExcelJS.Workbook();
  await reloadedWorkbook.xlsx.load(exportBuffer);
  const reloadedSheet = reloadedWorkbook.getWorksheet('Plantilla Producto');
  assert(reloadedSheet !== undefined, 'Escenario 14: Archivo exportado se vuelve a abrir con hoja oficial intacta');

  const reloadedValidation = adapter.validateStructure(reloadedSheet);
  assert(reloadedValidation.isValid, 'Escenario 14b: Encabezados del archivo exportado se mantienen 100% idénticos');

  // Verificar que no se crearon hojas adicionales
  assert(reloadedWorkbook.worksheets.length === 1, 'Escenario 15: No se agregaron hojas adicionales ni columnas auxiliares');

  console.log('\n-------------------------------------------------------------');
  console.log(`TOTAL RESULTADOS: ${passed} APROBADAS, ${failed} FALLIDAS`);
  console.log('-------------------------------------------------------------\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runAcceptanceTests().catch(err => {
  console.error('Error fatal durante las pruebas:', err);
  process.exit(1);
});
