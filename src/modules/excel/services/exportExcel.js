import { EXCEL_COLUMNS, EXPECTED_SHEET_NAME } from '../../../shared/constants/excelColumns.js';

function sanitizeMarca(marcaVal, desc = '') {
  const m = String(marcaVal || '').trim().toUpperCase();
  if (!m || m === 'UNISEX' || m === 'ADIDAS') {
    const d = String(desc || '').toUpperCase();
    if (d.includes('NIKE')) return 'NIKE';
    return 'JORDAN';
  }
  return marcaVal;
}

/**
 * Servicio de exportación fiel.
 * Escribe las nuevas filas generadas directamente sobre la copia en memoria del Workbook original,
 * asegurando que no se pierdan estilos, anchos de columna ni metadatos de la plantilla empresarial.
 */
export async function exportExcelWorkbook(workbook, newRows = [], modelRowNumber = 2, startRowNumber = null, allActiveRows = null) {
  if (!workbook) throw new Error('No hay un libro Excel cargado para exportar');

  let worksheet = workbook.getWorksheet(EXPECTED_SHEET_NAME);
  if (!worksheet && workbook.worksheets.length > 0) {
    worksheet = workbook.worksheets[0];
  }
  if (!worksheet) throw new Error('No se encontró ninguna hoja de trabajo válida para exportar.');

  // Si la fila 2 de la plantilla es una fila inicial vacía (sin Descripción ni Cód. Fábrica)
  // y existen nuevas filas generadas para exportar, retiramos la fila fantasma para proteger el ERP
  if (worksheet.rowCount >= 2 && newRows.length > 0) {
    const r2 = worksheet.getRow(2);
    const r2Desc = String(r2.getCell(2).value || '').trim();
    const r2Fab = String(r2.getCell(3).value || '').trim();
    if (!r2Desc && !r2Fab) {
      worksheet.spliceRows(2, 1);
      startRowNumber = 2;
    }
  }

  // Sincronizar celdas de filas existentes que fueron editadas en la interfaz
  if (Array.isArray(allActiveRows) && allActiveRows.length > 0) {
    allActiveRows.forEach(rowObj => {
      if (rowObj._rowNumber && !rowObj.isNew) {
        const row = worksheet.getRow(rowObj._rowNumber);
        EXCEL_COLUMNS.forEach((col, colIdx) => {
          const cell = row.getCell(colIdx + 1);
          const val = rowObj[col.key];
          if (col.key === 'MarcaDescripcion') {
            cell.value = sanitizeMarca(val, rowObj.Descripcion);
          } else if (val === undefined || val === null || val === '') {
            cell.value = '';
          } else if (col.key === 'AlmacenCodigo') {
            cell.value = String(val);
            cell.numFmt = '@';
          } else if (val === 'True' || val === true) {
            cell.value = 'True';
          } else if (val === 'False' || val === false) {
            cell.value = 'False';
          } else {
            cell.value = val;
          }
        });
        row.commit();
      }
    });
  }

  // Obtener la fila modelo para replicar estilos
  const templateRow = worksheet.getRow(modelRowNumber || 2);

  // Determinar la fila de inserción: si no se especifica, insertar inmediatamente tras la última con datos
  let targetRowNumber = startRowNumber;
  if (!targetRowNumber) {
    let maxFilled = 1;
    for (let r = 2; r <= worksheet.rowCount; r++) {
      const val = worksheet.getRow(r).getCell(1).value;
      if (val && String(val).trim()) {
        maxFilled = r;
      }
    }
    targetRowNumber = maxFilled + 1;
  }

  // Insertar cada nueva fila
  newRows.forEach((rowObj, index) => {
    const currentRowNumber = targetRowNumber + index;
    const row = worksheet.getRow(currentRowNumber);

    EXCEL_COLUMNS.forEach((col, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      const templateCell = templateRow.getCell(colIdx + 1);

      // Copiar estilos de la celda modelo
      if (templateCell.style) {
        cell.style = JSON.parse(JSON.stringify(templateCell.style));
      }

      const val = rowObj[col.key];

      // Asignar valor respetando vacíos y asegurando Marca válida para el ERP
      if (col.key === 'MarcaDescripcion') {
        cell.value = sanitizeMarca(val, rowObj.Descripcion);
      } else if (val === undefined || val === null || val === '') {
        cell.value = '';
      } else if (col.key === 'AlmacenCodigo') {
        // Preservar ceros iniciales como texto estricto
        cell.value = String(val);
        cell.numFmt = '@';
      } else if (val === 'True' || val === true) {
        cell.value = 'True';
      } else if (val === 'False' || val === false) {
        cell.value = 'False';
      } else {
        cell.value = val;
      }
    });

    row.commit();
  });

  // Validación final previa a la descarga: verificar 18 columnas en todas las filas modificadas
  const errors = [];
  newRows.forEach((rowObj, idx) => {
    const rNum = targetRowNumber + idx;
    const row = worksheet.getRow(rNum);
    let cellCount = 0;
    for (let c = 1; c <= 18; c++) {
      if (row.getCell(c)) cellCount++;
    }
    if (cellCount !== 18) {
      errors.push(`La fila ${rNum} no tiene exactamente 18 columnas asignadas.`);
    }
    if (!row.getCell(1).value) {
      errors.push(`La fila ${rNum} no tiene Código asignado.`);
    }
  });

  if (errors.length > 0) {
    throw new Error(`Error de validación antes de exportar: ${errors.join(', ')}`);
  }

  // Generar buffer final
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}

/**
 * Dispara la descarga del archivo Excel en el navegador.
 */
export function triggerFileDownload(buffer, filename = 'PLANTILLA_INVENTARIO_ACTUALIZADA.xlsx') {
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
