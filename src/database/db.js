import Dexie from 'dexie';

export class InventoryDatabase extends Dexie {
  constructor() {
    super('InventoryGeneratorDB');
    this.version(1).stores({
      products: '++id, Codigo, CodigoFabrica, MarcaDescripcion, CategoriaProductoDescripcion, AlmacenCodigo, isNew, sessionId',
      sessions: '++id, createdAt, filename, rowCount, lastCodigo, lastAlmacenCodigo',
      decisionRules: '++id, ruleType, pattern, resolvedValue, createdAt',
      historyLog: '++id, action, timestamp, reverted'
    });
  }
}

export const db = new InventoryDatabase();
