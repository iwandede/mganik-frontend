import { SyncStatus } from "@/types";
import React from "react";

interface StockSyncIndicatorProps {
  status: SyncStatus;
  message?: string;
}

const StockSyncIndicator: React.FC<StockSyncIndicatorProps> = ({
  status,
  message,
}) => {
  const getStatusStyles = () => {
    switch (status) {
      case "syncing":
        return {
          bg: "bg-blue-100",
          text: "text-blue-800",
          icon: "🔄",
          label: "Sedang menyesuaikan...",
          borderLeft: "border-l-4 border-blue-500",
        };
      case "success":
        return {
          bg: "bg-green-100",
          text: "text-green-800",
          icon: "✅",
          label: message || "Stok berhasil diperbarui",
          borderLeft: "border-l-4 border-green-500",
        };
      case "error":
        return {
          bg: "bg-red-100",
          text: "text-red-800",
          icon: "❌",
          label: message || "Gagal menyesuaikan stok",
          borderLeft: "border-l-4 border-red-500",
        };
      default:
        return null;
    }
  };

  const styles = getStatusStyles();

  if (!styles || status === "idle") return null;

  return (
    <div
      className={`fixed top-4 right-4 ${styles.bg} ${styles.text} ${styles.borderLeft} px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-in z-50 max-w-sm`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <span className="text-2xl flex-shrink-0">{styles.icon}</span>
      <div className="flex-1">
        <p className="font-semibold text-sm sm:text-base">{styles.label}</p>
        {message && status === "error" && (
          <p className="text-xs sm:text-sm mt-1 opacity-90 line-clamp-2">
            {message}
          </p>
        )}
        {status === "syncing" && (
          <div className="mt-2 h-1 w-16 bg-blue-300 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 animate-pulse"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockSyncIndicator;
