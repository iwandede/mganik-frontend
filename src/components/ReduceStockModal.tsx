import { ErrorInfo, Product } from "@/types";
import { isRecoverableError, parseApiError } from "@/utils/errorHandler";
import React, { useState } from "react";

interface ReduceStockModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (productId: number, quantity: number) => Promise<void>;
}

const ReduceStockModal: React.FC<ReduceStockModalProps> = ({
  product,
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ErrorInfo | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!product) return;

    if (quantity <= 0) {
      setError({
        type: "unknown_error",
        message: "Jumlah harus lebih dari 0",
      });
      return;
    }

    if (quantity > product.stock) {
      setError({
        type: "insufficient_stock",
        message: `Stok tidak mencukupi. Stok tersedia: ${product.stock} unit`,
        details: `Anda mencoba mengurangi ${quantity} unit tetapi hanya ${product.stock} unit yang tersedia.`,
      });
      return;
    }

    setIsLoading(true);
    try {
      await onSubmit(product.id, quantity);
      handleClose();
    } catch (err: any) {
      // Parse the error to get specific error type and message
      const parsedError = parseApiError(err);
      setError(parsedError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setQuantity(1);
    setError(null);
    onClose();
  };

  const handleRetry = async () => {
    if (error && isRecoverableError(error)) {
      await handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    }
  };

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Kurangi Stok</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
            disabled={isLoading}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">Produk</p>
          <p className="font-semibold text-gray-800">{product.name}</p>
          <p className="text-sm text-gray-600 mt-2">Stok Saat Ini</p>
          <p className="text-2xl font-bold text-blue-600">{product.stock}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="quantity"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Jumlah yang Dikurangi
            </label>
            <input
              type="number"
              id="quantity"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Setelah pengurangan: {Math.max(0, product.stock - quantity)} unit
            </p>
          </div>

          {error && (
            <div
              className={`mb-4 p-4 rounded-lg border ${
                error.type === "concurrency_conflict"
                  ? "bg-orange-50 border-orange-300"
                  : "bg-red-50 border-red-300"
              }`}
            >
              <div
                className={
                  error.type === "concurrency_conflict"
                    ? "text-orange-800"
                    : "text-red-800"
                }
              >
                <p className="font-semibold flex items-center gap-2">
                  {error.type === "concurrency_conflict" ? "⚠️" : "❌"}
                  {error.type === "concurrency_conflict"
                    ? "Konflik Concurrency"
                    : "Gagal"}
                </p>
                <p className="text-sm mt-1">{error.message}</p>
                {error.details && (
                  <p className="text-xs mt-2 opacity-75">{error.details}</p>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isLoading}
            >
              Batal
            </button>
            {error && isRecoverableError(error) ? (
              <button
                type="button"
                onClick={handleRetry}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-orange-300"
                disabled={isLoading}
              >
                {isLoading ? "Mencoba..." : "Coba Lagi"}
              </button>
            ) : (
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-300"
                disabled={isLoading}
              >
                {isLoading ? "Memproses..." : "Kurangi Stok"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReduceStockModal;
