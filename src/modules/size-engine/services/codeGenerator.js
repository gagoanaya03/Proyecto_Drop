/**
 * Generador de códigos correlativos respetando prefijos y ceros a la izquierda.
 */
export function parseProductCode(code) {
  if (!code) return { prefix: 'P', number: 1, length: 5 };
  const match = String(code).trim().match(/^([A-Za-z]+)(\d+)$/);
  if (!match) {
    // Si no tiene prefijo, intentar parsear como número puro
    const num = parseInt(code, 10);
    return { prefix: 'P', number: isNaN(num) ? 1 : num, length: 5 };
  }
  return {
    prefix: match[1],
    number: parseInt(match[2], 10),
    length: match[2].length
  };
}

export function formatProductCode(prefix, number, length = 5) {
  return `${prefix}${String(number).padStart(length, '0')}`;
}

export function generateNextProductCodes(lastCode, count = 1) {
  const parsed = parseProductCode(lastCode);
  const codes = [];
  for (let i = 1; i <= count; i++) {
    codes.push(formatProductCode(parsed.prefix, parsed.number + i, parsed.length));
  }
  return codes;
}

/**
 * Analiza una lista de filas y encuentra el código de almacén numérico más alto.
 * Preserva el formato con ceros a la izquierda (mínimo 4 dígitos, ej. '0033').
 */
export function getMaxAlmacenCode(rows = [], fallback = '0000') {
  if (!Array.isArray(rows) || rows.length === 0) return fallback;
  let maxNum = -1;
  let maxLen = 4;
  let foundAny = false;

  for (const row of rows) {
    if (row && row.AlmacenCodigo !== undefined && row.AlmacenCodigo !== null && row.AlmacenCodigo !== '') {
      const str = String(row.AlmacenCodigo).trim();
      const num = parseInt(str, 10);
      if (!isNaN(num)) {
        foundAny = true;
        if (num > maxNum) {
          maxNum = num;
        }
        if (str.length > maxLen) {
          maxLen = str.length;
        }
      }
    }
  }

  if (!foundAny || maxNum < 0) return fallback;
  return String(maxNum).padStart(maxLen, '0');
}

/**
 * Genera el siguiente código de almacén preservando ceros iniciales como texto.
 * Es estrictamente secuencial y nunca repite valores dentro del lote (ej. 0033 -> 0034, 0035...).
 */
export function generateNextAlmacenCodes(lastAlmacenCode, count = 1, defaultPadding = 4) {
  if (count <= 0) return [];
  const str = lastAlmacenCode !== undefined && lastAlmacenCode !== null ? String(lastAlmacenCode).trim() : '';
  const length = str.length > 0 ? Math.max(str.length, defaultPadding) : defaultPadding;
  const num = parseInt(str, 10);
  const start = (!str || isNaN(num)) ? 0 : num;

  const codes = [];
  for (let i = 1; i <= count; i++) {
    codes.push(String(start + i).padStart(length, '0'));
  }
  return codes;
}
