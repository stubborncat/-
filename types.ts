
export enum LocationType {
  SHELF = 'SHELF',
  WAREHOUSE = 'WAREHOUSE'
}

export enum TransactionType {
  INBOUND = 'INBOUND',   // 入库
  OUTBOUND = 'OUTBOUND', // 出库/销售
  ADJUSTMENT = 'ADJUSTMENT' // 调整
}

export interface Product {
  id: string;
  name: string;
  barcode?: string;
  category: string;
  imageUrl?: string; // Base64 or URL
  unitType: 'piece' | 'box' | 'kg';
  boxSize?: number; // How many pieces in a box (for warehouse)
  costPrice?: number; // 成本价
  sellingPrice?: number; // 售价
}

export interface InventoryBatch {
  id: string;
  productId: string;
  batchNumber: string;
  expiryDate: string; // ISO date string
  locationType: LocationType;
  locationName: string; // e.g., "Aisle 3, Shelf B" or "Zone C"
  quantity: number; // In base units (pieces)
  lastCounted: string; // ISO date string
}

export interface StockTransaction {
  id: string;
  productId: string;
  batchId: string;
  type: TransactionType;
  quantity: number; // The amount changed (absolute value)
  timestamp: string; // ISO date string
}

export interface SalesRecord {
  id: string;
  productId: string;
  date: string; // YYYY-MM-DD
  soldQuantity: number;
}

export interface AIProductAnalysis {
  name: string;
  category: string;
  expiryDate?: string;
  suggestedLocation?: string;
}
