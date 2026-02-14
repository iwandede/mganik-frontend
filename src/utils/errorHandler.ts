import { AxiosError } from "axios";
import { ErrorType, ErrorInfo } from "@/types";

/**
 * Parse API errors and determine error type
 * Helps identify concurrency conflicts and other error scenarios
 */
export function parseApiError(error: any): ErrorInfo {
  const axiosError = error as AxiosError<any>;
  const status = axiosError.response?.status;
  const data = axiosError.response?.data;
  const errorMessage =
    data?.error || data?.message || error.message || "Unknown error occurred";

  // Concurrency conflict - 409 Conflict or specific error message
  if (
    status === 409 ||
    errorMessage.toLowerCase().includes("conflict") ||
    errorMessage.toLowerCase().includes("concurrency") ||
    errorMessage.toLowerCase().includes("race condition") ||
    errorMessage.toLowerCase().includes("stok baru saja berubah") ||
    errorMessage.toLowerCase().includes("stock just changed")
  ) {
    return {
      type: "concurrency_conflict",
      message: `Gagal, stok baru saja berubah oleh user lain. Silakan refresh dan coba lagi.`,
      details: errorMessage,
    };
  }

  // Insufficient stock - 400 Bad Request
  if (
    status === 400 &&
    (errorMessage.toLowerCase().includes("insufficient") ||
      errorMessage.toLowerCase().includes("stock") ||
      errorMessage.toLowerCase().includes("tidak cukup"))
  ) {
    return {
      type: "insufficient_stock",
      message: errorMessage,
      details: "Stok yang tersedia tidak cukup untuk pengurangan ini.",
    };
  }

  // Network error
  if (!axiosError.response) {
    return {
      type: "network_error",
      message: "Gagal terhubung ke server. Periksa koneksi internet Anda.",
      details: error.message,
    };
  }

  // Server error
  if (status && status >= 500) {
    return {
      type: "server_error",
      message: "Server sedang mengalami masalah. Silakan coba lagi nanti.",
      details: errorMessage,
    };
  }

  // Unknown error
  return {
    type: "unknown_error",
    message: errorMessage || "Gagal mengurangi stok. Silakan coba lagi.",
    details: undefined,
  };
}

/**
 * Get user-friendly error message based on error type
 */
export function getErrorMessage(errorInfo: ErrorInfo): string {
  switch (errorInfo.type) {
    case "concurrency_conflict":
      return errorInfo.message;
    case "insufficient_stock":
      return errorInfo.message;
    case "network_error":
      return errorInfo.message;
    case "server_error":
      return errorInfo.message;
    default:
      return errorInfo.message;
  }
}

/**
 * Check if error is a recoverable error (user can retry)
 */
export function isRecoverableError(errorInfo: ErrorInfo): boolean {
  return (
    errorInfo.type === "network_error" ||
    errorInfo.type === "server_error" ||
    errorInfo.type === "concurrency_conflict"
  );
}
