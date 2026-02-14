import { Product } from "@/types";
import React, { memo, useMemo } from "react";

interface InventoryTableProps {
  products: Product[];
  onReduceStock: (product: Product) => void;
  isLoading: boolean;
}

interface TableRowProps {
  product: Product;
  onReduceStock: (product: Product) => void;
}

// Memoized row component to prevent unnecessary re-renders
const TableRow = memo<TableRowProps>(({ product, onReduceStock }) => {
  const getStockBadgeColor = (stock: number) => {
    if (stock === 0) return "bg-red-100 text-red-800";
    if (stock < 10) return "bg-yellow-100 text-yellow-800";
    return "bg-green-100 text-green-800";
  };

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        #{product.id}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="text-sm font-medium text-gray-900">{product.name}</div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span
          className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStockBadgeColor(
            product.stock,
          )}`}
        >
          {product.stock} units
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <button
          onClick={() => onReduceStock(product)}
          disabled={product.stock === 0}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
          title={product.stock === 0 ? "Out of stock" : "Click to reduce stock"}
        >
          Reduce Stock
        </button>
      </td>
    </tr>
  );
});

TableRow.displayName = "TableRow";

const InventoryTable: React.FC<InventoryTableProps> = ({
  products,
  onReduceStock,
  isLoading,
}) => {
  // Memoize grouped products for efficient rendering
  const groupedProducts = useMemo(() => {
    const groups: { [key: string]: Product[] } = {};

    products.forEach((product) => {
      const categoryName = product.category.name;
      if (!groups[categoryName]) {
        groups[categoryName] = [];
      }
      groups[categoryName].push(product);
    });

    return groups;
  }, [products]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No products found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedProducts).map(
        ([categoryName, categoryProducts]) => (
          <div
            key={categoryName}
            className="bg-white rounded-lg shadow overflow-hidden"
          >
            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">
                {categoryName}
              </h3>
              <p className="text-sm text-gray-600">
                {categoryProducts.length} items
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categoryProducts.map((product) => (
                    <TableRow
                      key={product.id}
                      product={product}
                      onReduceStock={onReduceStock}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      )}
    </div>
  );
};

export default InventoryTable;
