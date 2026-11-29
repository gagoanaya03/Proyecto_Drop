/**
 * Convierte cualquier formato de talla (entero, decimal, fracción tipo 40 2/3 o 35 1/2)
 * en un valor numérico para comparación y ordenamiento exacto.
 */
export function parseNumericSize(sizeStr) {
  if (!sizeStr) return 0;
  const str = String(sizeStr).trim().replace(',', '.');

  // Caso fracción mixta: ej. "40 2/3" o "35 1/2"
  const mixedMatch = str.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (mixedMatch) {
    const whole = parseFloat(mixedMatch[1]);
    const num = parseFloat(mixedMatch[2]);
    const den = parseFloat(mixedMatch[3]);
    return whole + (num / den);
  }

  // Caso fracción pura: ej. "1/2"
  const fracMatch = str.match(/^(\d+)\/(\d+)$/);
  if (fracMatch) {
    return parseFloat(fracMatch[1]) / parseFloat(fracMatch[2]);
  }

  // Caso decimal o entero estándar: ej. "36.5" o "36"
  const val = parseFloat(str);
  return isNaN(val) ? 0 : val;
}

export function compareSizes(a, b) {
  return parseNumericSize(a) - parseNumericSize(b);
}

/**
 * Comprueba si una talla candidata ya está cubierta en el conjunto de tallas existentes,
 * considerando equivalencias directas (ej. en Dama, 37 y 37.5 corresponden al mismo escalón).
 */
export function isSizeEquivalentOrCovered(candidateSize, existingSizes = []) {
  if (!existingSizes || existingSizes.length === 0) return false;
  const candNorm = String(candidateSize).trim().replace(',', '.');
  const candNum = parseNumericSize(candNorm);

  for (const ex of existingSizes) {
    const exNorm = String(ex).trim().replace(',', '.');
    const exNum = parseNumericSize(exNorm);

    // Coincidencia numérica o textual directa
    if (candNorm === exNorm || (candNum > 0 && Math.abs(candNum - exNum) < 0.001)) {
      return true;
    }

    // Equivalencia 37 y 37.5: si el usuario ingresó 37, cubre 37.5 y viceversa
    if ((candNorm === '37.5' && exNorm === '37') || (candNorm === '37' && exNorm === '37.5')) {
      return true;
    }
  }
  return false;
}

/**
 * Catálogo de perfiles y secuencias reales de tallas
 * Actualizado según especificaciones exactas:
 * - Desde (35.5 - 40): 35.5, 36, 36.5, 37.5, 38, 38.5, 39, 40
 * - (40 - 44): 40, 40.5, 41, 42, 42.5, 43, 44
 * - Desde (18.5 hasta 27): 18.5, 19.5, 21, 22, 23.5, 25, 26, 27
 * - Desde (27.5 hasta la 35): 27.5, 28, 28.5, 29.5, 30, 31, 31.5, 32, 33, 33.5, 34, 35
 */
export const DEFAULT_SIZE_PROFILES = {
  RANGE_35_5_40: {
    id: 'RANGE_35_5_40',
    name: 'Desde (35.5 - 40)',
    categoryExport: 'DAMA',
    sizes: ['35.5', '36', '36.5', '37.5', '38', '38.5', '39', '40']
  },
  RANGE_40_44: {
    id: 'RANGE_40_44',
    name: '(40 - 44)',
    categoryExport: 'HOMBRE',
    sizes: ['40', '40.5', '41', '42', '42.5', '43', '44']
  },
  RANGE_18_5_27: {
    id: 'RANGE_18_5_27',
    name: 'Desde (18.5 hasta 27)',
    categoryExport: 'UNISEX',
    sizes: ['18.5', '19.5', '21', '22', '23.5', '25', '26', '27']
  },
  RANGE_27_5_35: {
    id: 'RANGE_27_5_35',
    name: 'Desde (27.5 hasta la 35)',
    categoryExport: 'UNISEX',
    sizes: [
      '27.5', '28', '28.5', '29.5', '30', '31', '31.5', '32',
      '33', '33.5', '34', '35'
    ]
  },
  // Aliases para retrocompatibilidad interna
  DAMA: {
    id: 'RANGE_35_5_40',
    name: 'Desde (35.5 - 40)',
    categoryExport: 'DAMA',
    sizes: ['35.5', '36', '36.5', '37.5', '38', '38.5', '39', '40']
  },
  HOMBRE: {
    id: 'RANGE_40_44',
    name: '(40 - 44)',
    categoryExport: 'HOMBRE',
    sizes: ['40', '40.5', '41', '42', '42.5', '43', '44']
  },
  NINO: {
    id: 'RANGE_27_5_35',
    name: 'Desde (27.5 hasta la 35)',
    categoryExport: 'UNISEX',
    sizes: [
      '27.5', '28', '28.5', '29.5', '30', '31', '31.5', '32',
      '33', '33.5', '34', '35'
    ]
  },
  UNISEX: {
    id: 'RANGE_35_5_40',
    name: 'Desde (35.5 - 40)',
    categoryExport: 'UNISEX',
    sizes: ['35.5', '36', '36.5', '37.5', '38', '38.5', '39', '40']
  },
  JORDAN_MUJER: {
    id: 'RANGE_35_5_40',
    name: 'Desde (35.5 - 40)',
    categoryExport: 'DAMA',
    sizes: ['35.5', '36', '36.5', '37.5', '38', '38.5', '39', '40']
  },
  JORDAN_HOMBRE: {
    id: 'RANGE_40_44',
    name: '(40 - 44)',
    categoryExport: 'HOMBRE',
    sizes: ['40', '40.5', '41', '42', '42.5', '43', '44']
  },
  JORDAN_UNISEX: {
    id: 'RANGE_35_5_40',
    name: 'Desde (35.5 - 40)',
    categoryExport: 'UNISEX',
    sizes: ['35.5', '36', '36.5', '37.5', '38', '38.5', '39', '40']
  },
  KIDS_19_27: {
    id: 'RANGE_18_5_27',
    name: 'Desde (18.5 hasta 27)',
    categoryExport: 'UNISEX',
    sizes: ['18.5', '19.5', '21', '22', '23.5', '25', '26', '27']
  },
  KIDS_27_35: {
    id: 'RANGE_27_5_35',
    name: 'Desde (27.5 hasta la 35)',
    categoryExport: 'UNISEX',
    sizes: [
      '27.5', '28', '28.5', '29.5', '30', '31', '31.5', '32',
      '33', '33.5', '34', '35'
    ]
  }
};

export const SIZE_PROFILE_OPTIONS = [
  { value: 'RANGE_35_5_40', label: 'Desde (35.5 - 40)' },
  { value: 'RANGE_40_44', label: '(40 - 44)' },
  { value: 'RANGE_18_5_27', label: 'Desde (18.5 hasta 27)' },
  { value: 'RANGE_27_5_35', label: 'Desde (27.5 hasta la 35)' },
  { value: 'CUSTOM', label: 'Personalizado' }
];

/**
 * Genera una secuencia de tallas dados un inicio, fin e incremento.
 */
export function generateSizeRange(start, end, step = 0.5) {
  const result = [];
  const s = parseFloat(start);
  const e = parseFloat(end);
  const st = parseFloat(step) || 0.5;

  if (isNaN(s) || isNaN(e) || s > e) return result;

  for (let current = s; current <= e + 0.001; current += st) {
    const rounded = Math.round(current * 10) / 10;
    result.push(rounded.toString());
  }

  return result;
}
