export interface Product {
  id: number;
  name: string;
  stock: number;
  category: {
    id: number;
    name: string;
  };
}

export interface InventoryData {
  success: boolean;
  data: Product[];
  meta: {
    total: number;
    timestamp: string;
  };
}

export interface ReduceStockPayload {
  quantity: number;
}

export interface ReduceStockResponse {
  success: boolean;
  message: string;
  data: {
    productId: number;
    productName: string;
    stockBefore: number;
    stockAfter: number;
    quantityReduced: number;
    timestamp: string;
  };
}

export interface ApiError {
  success: false;
  error: string;
  details?: any;
  code?: string;
}

export type SyncStatus = "idle" | "syncing" | "success" | "error";

export type ErrorType =
  | "insufficient_stock"
  | "concurrency_conflict"
  | "network_error"
  | "server_error"
  | "unknown_error";

export interface ErrorInfo {
  type: ErrorType;
  message: string;
  details?: string;
}
