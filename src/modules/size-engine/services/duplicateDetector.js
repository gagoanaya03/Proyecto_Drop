/**
 * Normaliza y construye la clave única de comparación para evitar duplicados.
 * Clave: Marca | CódigoFabrica | ModeloBase | Categoría | Talla
 */
export function buildProductKey(marca, codigoFabrica, modeloBase, categoria, talla) {
  const m = (marca || '').trim().toUpperCase();
  const cf = (codigoFabrica || '').trim().toUpperCase();
  const mb = (modeloBase || '').trim().toUpperCase().replace(/\s+/g, ' ');
  const cat = (categoria || '').trim().toUpperCase();
  const t = (talla || '').trim();

  return `${m}|${cf}|${mb}|${cat}|${t}`;
}

/**
 * Valida un lote de nuevas filas contra registros existentes en el inventario.
 */
export function checkDuplicates(newRows, existingRows) {
  const existingKeyMap = new Map();

  existingRows.forEach(row => {
    // Extraer talla final de la descripción si no está en un campo explícito
    const desc = row.Descripcion || '';
    const match = desc.trim().match(/(\d+(?:\.\d+)?)$/);
    const talla = match ? match[1] : '';

    const key = buildProductKey(
      row.MarcaDescripcion,
      row.CodigoFabrica,
      row._modeloBase || desc.replace(row.CodigoFabrica || '', '').replace(/^[ -]+/, '').replace(/ \d+(?:\.\d+)?$/, ''),
      row.CategoriaProductoDescripcion,
      talla
    );
    existingKeyMap.set(key, row);
  });

  const validRows = [];
  const duplicates = [];

  newRows.forEach(row => {
    const key = buildProductKey(
      row.MarcaDescripcion,
      row.CodigoFabrica,
      row._modeloBase || '',
      row.CategoriaProductoDescripcion,
      row._talla || ''
    );

    if (existingKeyMap.has(key)) {
      duplicates.push({
        row,
        existingMatch: existingKeyMap.get(key),
        reason: `La talla ${row._talla} ya existe para el producto ${row.CodigoFabrica} en la categoría ${row.CategoriaProductoDescripcion}.`
      });
    } else {
      // Evitar también duplicados dentro del mismo lote nuevo
      existingKeyMap.set(key, row);
      validRows.push(row);
    }
  });

  return { validRows, duplicates };
}
