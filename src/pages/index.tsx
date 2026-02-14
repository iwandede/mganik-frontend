import InventoryTable from "@/components/InventoryTable";
import ReduceStockModal from "@/components/ReduceStockModal";
import StockSyncIndicator from "@/components/StockSyncIndicator";
import { useInventory } from "@/hooks/useInventory";
import { inventoryApi } from "@/services/api";
import { Product, SyncStatus } from "@/types";
import { parseApiError } from "@/utils/errorHandler";
import Head from "next/head";
import { useState } from "react";

export default function Home() {
  const { products, isLoading, isError, mutate } = useInventory();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncMessage, setSyncMessage] = useState<string>("");

  const handleReduceStock = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleSubmitReduce = async (productId: number, quantity: number) => {
    setSyncStatus("syncing");
    setSyncMessage("");

    try {
      const response = await inventoryApi.reduceStock(productId, { quantity });

      // Show success indicator
      setSyncStatus("success");
      setSyncMessage(`Berhasil mengurangi stok: ${response.data.productName}`);

      // Auto-revalidate to get updated data from server
      await mutate();

      // Hide success message after 3 seconds
      setTimeout(() => {
        setSyncStatus("idle");
      }, 3000);
    } catch (error: any) {
      // Parse the error to get specific error type and message
      const errorInfo = parseApiError(error);

      // Show error indicator
      setSyncStatus("error");
      setSyncMessage(errorInfo.message);

      // Keep error message visible longer (5 seconds)
      setTimeout(() => {
        setSyncStatus("idle");
      }, 5000);

      throw error; // Re-throw to let modal handle it
    }
  };

  const handleRefresh = async () => {
    setSyncStatus("syncing");
    try {
      await mutate();
      setSyncStatus("success");
      setSyncMessage("Data telah diperbarui");
      setTimeout(() => setSyncStatus("idle"), 2000);
    } catch (error) {
      setSyncStatus("error");
      setSyncMessage("Gagal menyegarkan data");
      setTimeout(() => setSyncStatus("idle"), 3000);
    }
  };

  return (
    <>
      <Head>
        <title>Pusat Kontrol Inventaris Real-Time</title>
        <meta
          name="description"
          content="Kelola inventaris Anda secara real-time"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-900">
                  📦 Pusat Kontrol Inventaris
                </h1>
                <p className="mt-2 text-gray-600">
                  Manajemen stok real-time dengan pencegahan race condition
                </p>
              </div>
              <button
                onClick={handleRefresh}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-blue-400"
                disabled={isLoading}
              >
                🔄 Segarkan
              </button>
            </div>

            {/* Stats */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Produk
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-gray-900">
                    {products.length}
                  </dd>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Unit Stok
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-gray-900">
                    {products.reduce((sum, p) => sum + p.stock, 0)}
                  </dd>
                </div>
              </div>

              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Item Stok Rendah
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-red-600">
                    {products.filter((p) => p.stock < 10).length}
                  </dd>
                </div>
              </div>
            </div>
          </div>

          {/* Error State */}
          {isError && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              <p className="font-semibold">❌ Gagal memuat data inventaris</p>
              <p className="text-sm">
                Silakan periksa koneksi Anda dan coba lagi.
              </p>
            </div>
          )}

          {/* Inventory Table */}
          <InventoryTable
            products={products}
            onReduceStock={handleReduceStock}
            isLoading={isLoading}
          />
        </div>

        {/* Modal */}
        <ReduceStockModal
          product={selectedProduct}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmitReduce}
        />

        {/* Sync Indicator */}
        <StockSyncIndicator status={syncStatus} message={syncMessage} />
      </main>
    </>
  );
}
