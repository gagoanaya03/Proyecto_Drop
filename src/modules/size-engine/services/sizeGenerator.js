import { INHERITED_FIELDS } from '../../../shared/constants/excelColumns.js';
import { parseNumericSize, compareSizes, DEFAULT_SIZE_PROFILES, isSizeEquivalentOrCovered } from '../../../shared/constants/sizeRanges.js';
import { generateNextProductCodes, generateNextAlmacenCodes, getMaxAlmacenCode } from './codeGenerator.js';
import { checkDuplicates } from './duplicateDetector.js';

/**
 * Parsea una descripción estándar empresarial.
 * Soporta tallas enteras (36), decimales (33.5 o 28,5) y fraccionales (40 2/3, 35 1/2).
 * Ejemplo: "FD1412 003 - AIR JORDAN HIGH KID 33.5"
 * Retorna: { codigoFabrica: "FD1412 003", modeloBase: "AIR JORDAN HIGH KID", talla: "33.5" }
 */
export function parseDescription(description, expectedCodigoFabrica = null) {
  if (!description) {
    return { codigoFabrica: '', modeloBase: '', talla: '' };
  }

  const trimmed = description.trim();

  // 1. Extraer talla al final de la cadena: soporte para fracciones ("40 2/3", "35 1/2") o decimales/enteros ("33.5", "28,5", "36")
  const sizeMatch = trimmed.match(/(\d+\s+\d+\/\d+|\d+(?:[.,]\d+)?)$/);
  const talla = sizeMatch ? sizeMatch[1].trim().replace(',', '.') : '';

  // Quitar la talla del final
  const withoutSize = sizeMatch ? trimmed.slice(0, sizeMatch.index).trim() : trimmed;

  // 2. Extraer código de fábrica
  let codigoFabrica = expectedCodigoFabrica || '';
  let modeloBase = withoutSize;

  if (withoutSize.includes(' - ')) {
    const parts = withoutSize.split(' - ');
    codigoFabrica = parts[0].trim();
    modeloBase = parts.slice(1).join(' - ').trim();
  } else if (expectedCodigoFabrica && withoutSize.startsWith(expectedCodigoFabrica)) {
    modeloBase = withoutSize.replace(expectedCodigoFabrica, '').replace(/^[\s-]+/, '').trim();
  }

  return { codigoFabrica, modeloBase, talla };
}

/**
 * Encuentra todas las tallas ya registradas para un producto en el inventario actual.
 */
export function getExistingSizesForProduct(existingRows, codigoFabrica, marca) {
  const sizes = new Set();
  const cfUpper = (codigoFabrica || '').trim().toUpperCase();
  const mUpper = (marca || '').trim().toUpperCase();

  existingRows.forEach(row => {
    if ((row.CodigoFabrica || '').trim().toUpperCase() === cfUpper &&
        (row.MarcaDescripcion || '').trim().toUpperCase() === mUpper) {
      const parsed = parseDescription(row.Descripcion, row.CodigoFabrica);
      if (parsed.talla) {
        sizes.add(parsed.talla);
      }
    }
  });

  // Ordenar numéricamente las tallas existentes
  return Array.from(sizes).sort(compareSizes);
}

/**
 * Genera nuevas filas para un conjunto de tallas faltantes o seleccionadas.
 * Si continueFromCurrent es true, solo genera tallas estrictamente superiores a la talla del modelo.
 */
export function generateSizeRows({
  modelRow,
  targetSizes,
  existingRows,
  lastProductCode,
  lastAlmacenCode,
  brand,
  category,
  customCodigoFabrica,
  customModeloBase,
  incrementAlmacen = true,
  continueFromCurrent = true
}) {
  if (!modelRow) throw new Error('Se requiere una fila modelo de referencia');

  const parsedModel = parseDescription(modelRow.Descripcion, modelRow.CodigoFabrica);
  const codigoFabrica = (customCodigoFabrica || modelRow.CodigoFabrica || parsedModel.codigoFabrica || '').trim();
  const modeloBase = (customModeloBase || parsedModel.modeloBase || '').trim();
  const marca = (brand || modelRow.MarcaDescripcion || 'JORDAN').trim();
  const categoria = (category || modelRow.CategoriaProductoDescripcion || 'UNISEX').trim();
  const modelSize = parsedModel.talla;

  const existingSizes = getExistingSizesForProduct(existingRows, codigoFabrica, marca);

  // Filtrado de tallas objetivo:
  // 1. Si continueFromCurrent está activo y el modelo tiene talla, omitir tallas menores o iguales a la actual
  let candidates = targetSizes;
  if (continueFromCurrent && modelSize) {
    const modelNum = parseNumericSize(modelSize);
    candidates = candidates.filter(s => {
      const sNum = parseNumericSize(s);
      // Caso 37 en calzado / Dama: si el modelo actual es 37, no generar 37.5; debe saltar directamente a 38
      if (Math.abs(modelNum - 37) < 0.001 && sNum <= 37.5) {
        return false;
      }
      return compareSizes(s, modelSize) > 0;
    });
  }

  // 2. Omitir tallas que ya existen en el inventario o equivalentes ya cubiertas (ej. 37 y 37.5)
  const sizesToGenerate = candidates
    .filter(s => !isSizeEquivalentOrCovered(s, existingSizes))
    .sort(compareSizes);

  if (sizesToGenerate.length === 0) {
    return {
      generatedRows: [],
      omittedSizes: targetSizes.map(s => {
        const isPrior = continueFromCurrent && modelSize && compareSizes(s, modelSize) <= 0;
        return {
          size: s,
          reason: isPrior ? `Menor o igual a la talla base actual (${modelSize})` : 'Ya existe en el inventario'
        };
      })
    };
  }

  // Generar correlativos
  const nextCodes = generateNextProductCodes(lastProductCode, sizesToGenerate.length);
  // AlmacenCodigo debe ser estrictamente secuencial y continuo (0033, 0034...)
  const baseAlmacen = lastAlmacenCode || (existingRows ? getMaxAlmacenCode(existingRows) : null) || modelRow.AlmacenCodigo || '0000';
  const nextAlmacenCodes = generateNextAlmacenCodes(baseAlmacen, sizesToGenerate.length);

  // Construir filas heredando los 12 campos inmutables
  const candidateRows = sizesToGenerate.map((size, idx) => {
    const row = {
      isNew: true,
      _modeloBase: modeloBase,
      _talla: String(size),
      Codigo: nextCodes[idx],
      Descripcion: `${codigoFabrica} - ${modeloBase} ${size}`.trim(),
      CodigoFabrica: codigoFabrica,
      MarcaDescripcion: marca,
      CategoriaProductoDescripcion: categoria,
      AlmacenCodigo: nextAlmacenCodes[idx]
    };

    // Replicar exactamente los 12 campos heredados
    INHERITED_FIELDS.forEach(field => {
      row[field] = modelRow[field] !== undefined ? modelRow[field] : '';
    });

    return row;
  });

  // Validar prevención estricta de duplicados
  const { validRows, duplicates } = checkDuplicates(candidateRows, existingRows);

  const omittedSizes = targetSizes
    .filter(s => !validRows.some(r => r._talla === String(s)))
    .map(s => {
      const isPrior = continueFromCurrent && modelSize && compareSizes(s, modelSize) <= 0;
      const dup = duplicates.find(d => d.row._talla === String(s));
      return {
        size: s,
        reason: isPrior
          ? `Menor o igual a la talla actual (${modelSize})`
          : (dup ? dup.reason : 'Ya presente en el inventario')
      };
    });

  return {
    generatedRows: validRows,
    omittedSizes
  };
}

/**
 * Calcula la siguiente talla única para un producto en base a su talla máxima actual
 * y a la secuencia real de su categoría/perfil (Dama, Hombre, Niño, etc.).
 */
export function getNextSingleSize(existingSizes, stepOrContext = 0.5, categoryOrProfile = null) {
  if (!existingSizes || existingSizes.length === 0) return '36';

  const sorted = [...existingSizes].sort(compareSizes);
  const max = sorted[sorted.length - 1];
  const maxNorm = String(max).trim().replace(',', '.');

  // Determinar la categoría o perfil si viene en el segundo o tercer argumento
  let context = categoryOrProfile;
  let step = 0.5;
  if (typeof stepOrContext === 'number') {
    step = stepOrContext;
  } else if (typeof stepOrContext === 'string' || (stepOrContext && typeof stepOrContext === 'object')) {
    context = stepOrContext;
  }

  let profileSizes = null;
  if (context) {
    const str = typeof context === 'string'
      ? context.toUpperCase()
      : `${context.CategoriaProductoDescripcion || ''} ${context.Descripcion || ''} ${context.MarcaDescripcion || ''}`.toUpperCase();

    if (str.includes('TDV') || str.includes('BEBE') || str.includes('INFANT')) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_18_5_27.sizes;
    } else if (str.includes('KID') || str.includes('NIÑO') || str.includes('NINO') || str.includes('PS') || str.includes('GS')) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_27_5_35.sizes;
    } else if (str.includes('HOMBRE')) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_40_44.sizes;
    } else if (str.includes('DAMA') || str.includes('MUJER')) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_35_5_40.sizes;
    }
  }

  // Si no se identificó por contexto, buscar cuál de las secuencias estándar contiene la talla actual
  if (!profileSizes) {
    if (DEFAULT_SIZE_PROFILES.RANGE_18_5_27.sizes.includes(maxNorm)) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_18_5_27.sizes;
    } else if (DEFAULT_SIZE_PROFILES.RANGE_27_5_35.sizes.includes(maxNorm)) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_27_5_35.sizes;
    } else if (DEFAULT_SIZE_PROFILES.RANGE_35_5_40.sizes.includes(maxNorm)) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_35_5_40.sizes;
    } else if (DEFAULT_SIZE_PROFILES.RANGE_40_44.sizes.includes(maxNorm)) {
      profileSizes = DEFAULT_SIZE_PROFILES.RANGE_40_44.sizes;
    }
  }

  // Regla especial para 37: si el producto actual tiene talla 37, el siguiente salto en calzado es directamente 38
  const maxNum = parseNumericSize(maxNorm);
  if (Math.abs(maxNum - 37) < 0.001) {
    return '38';
  }

  // Si tenemos una secuencia oficial y la talla actual está en ella, tomar la siguiente de la secuencia
  if (profileSizes) {
    const idx = profileSizes.indexOf(maxNorm);
    if (idx !== -1 && idx + 1 < profileSizes.length) {
      return profileSizes[idx + 1];
    }
  }

  // Fallback: incremento numérico estándar
  const num = parseNumericSize(maxNorm);
  const next = Math.round((num + step) * 10) / 10;
  return next.toString();
}
