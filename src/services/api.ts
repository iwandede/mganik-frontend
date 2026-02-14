import axios from 'axios';
import { InventoryData, ReduceStockPayload, ReduceStockResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add request interceptor for logging (optional)
apiClient.interceptors.request.use(
  (config) => {
    console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.config.url} - ${response.status}`);
    return response;
  },
  (error) => {
    console.error(`❌ API Error: ${error.config?.url}`, error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const inventoryApi = {
  /**
   * Get inventory report
   */
  getInventory: async (): Promise<InventoryData> => {
    const response = await apiClient.get<InventoryData>('/inventory/report');
    return response.data;
  },

  /**
   * Reduce stock for a product
   */
  reduceStock: async (
    productId: number,
    payload: ReduceStockPayload
  ): Promise<ReduceStockResponse> => {
    const response = await apiClient.patch<ReduceStockResponse>(
      `/inventory/${productId}/reduce`,
      payload
    );
    return response.data;
  },

  /**
   * Get single product details
   */
  getProduct: async (productId: number) => {
    const response = await apiClient.get(`/inventory/${productId}`);
    return response.data;
  },
};

export default apiClient;
