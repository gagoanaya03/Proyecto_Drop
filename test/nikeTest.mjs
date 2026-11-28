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
const nikePath = 'C:/Users/juans/Desktop/PLANTILLA NIKE.xlsx';

async function runNikeTest() {
  console.log('\n=============================================================');
  console.log('🧪 PRUEBA INTEGRAL CON PLANTILLA NIKE');
  console.log('=============================================================\n');

  const buffer = fs.readFileSync(nikePath);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const sheet = workbook.getWorksheet('Plantilla Producto');
  console.log('1. Hoja "Plantilla Producto" detectada:', !!sheet);

  const adapter = getTemplateAdapter('NIKE');
  const validation = adapter.validateStructure(sheet);
  console.log('2. Validación de estructura (18 columnas):', validation.isValid ? 'VÁLIDA' : validation.error);

  // Leer filas de datos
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

  console.log(`3. Filas extraídas: ${rows.length}`);
  console.log(`   Último código detectado: ${lastCodigoFound}`);
  console.log(`   Último almacén detectado: ${lastAlmacenFound}`);
  console.log('   Muestra fila 1:', rows[0].Descripcion, '| Marca:', rows[0].MarcaDescripcion);
  console.log('   Muestra última fila:', rows[rows.length - 1].Descripcion, '| Marca:', rows[rows.length - 1].MarcaDescripcion);

  // Seleccionar la última fila como modelo
  const modelRow = rows[rows.length - 1];
  console.log('\n4. Fila modelo seleccionada:', modelRow.Codigo, modelRow.Descripcion);

  // Parsear descripción de Nike
  const parsedDesc = parseDescription(modelRow.Descripcion, modelRow.CodigoFabrica);
  console.log('5. Parseo de descripción Nike:', parsedDesc);

  // Generar tallas siguientes para Nike (42, 42.5, 43)
  const targetSizes = ['42', '42.5', '43'];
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

  console.log(`6. Tallas generadas (${genResult.generatedRows.length}):`);
  genResult.generatedRows.forEach((r, idx) => {
    console.log(`   [${idx + 1}] Codigo: ${r.Codigo} | Desc: ${r.Descripcion} | Almacen: ${r.AlmacenCodigo} | Marca: ${r.MarcaDescripcion}`);
  });

  // Exportar workbook
  const exportBuffer = await exportExcelWorkbook(
    workbook,
    genResult.generatedRows,
    modelRow._rowNumber,
    rows.length + 2, // Fila de inicio: 3 filas existentes + 1 header = fila 5
    [...rows, ...genResult.generatedRows]
  );

  console.log('\n7. Exportación generada exitosamente. Tamaño del buffer:', exportBuffer.byteLength);

  // Verificar el archivo exportado recargándolo en un nuevo Workbook
  const reloadedWb = new ExcelJS.Workbook();
  await reloadedWb.xlsx.load(exportBuffer);
  const reloadedSheet = reloadedWb.getWorksheet('Plantilla Producto');

  console.log('8. Verificación del Excel exportado:');
  console.log('   Total filas en hoja:', reloadedSheet.rowCount);

  // Validar fila por fila (las 3 originales + las 3 nuevas)
  for (let r = 2; r <= 7; r++) {
    const row = reloadedSheet.getRow(r);
    const col1 = row.getCell(1).value;
    const col2 = row.getCell(2).value;
    const col4 = row.getCell(4).value;
    const col17 = row.getCell(17).value;
    const col17Fmt = row.getCell(17).numFmt;
    const col10 = row.getCell(10).value; // ArticuloIventario
    console.log(`   Fila ${r}: [${col1}] ${col2} | Marca: ${col4} | Almacen: ${col17} (fmt: ${col17Fmt}) | ArticuloIventario: ${col10}`);
  }
}

runNikeTest().catch(console.error);
