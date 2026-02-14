import useSWR from 'swr';
import { inventoryApi } from '@/services/api';
import { InventoryData } from '@/types';

/**
 * Custom hook for fetching and managing inventory data
 * 
 * Features:
 * - Auto-revalidation on window focus
 * - Auto-revalidation on network reconnect
 * - Polling every 30 seconds
 * - Optimistic UI updates
 * - Error handling
 */
export function useInventory() {
  const { data, error, isLoading, mutate } = useSWR<InventoryData>(
    '/inventory/report',
    inventoryApi.getInventory,
    {
      refreshInterval: 30000, // Poll every 30 seconds
      revalidateOnFocus: true,
      revalidateOnReconnect: true,
      dedupingInterval: 2000, // Prevent duplicate requests within 2 seconds
    }
  );

  return {
    inventory: data,
    products: data?.data || [],
    isLoading,
    isError: error,
    mutate, // Manual revalidation function
  };
}
