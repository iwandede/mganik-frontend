# Frontend UI Implementation - Inventory Control Center

## Overview

This is a real-time inventory management system with race condition prevention, built with Next.js, React, and TypeScript. The frontend includes efficient rendering, comprehensive error handling, and optimized state management.

## Features Implemented

### 1. Dashboard Table (InventoryTable.tsx)

**Specifications Met:**

- ✅ Displays product list with stock and category information
- ✅ Efficient rendering using `useMemo` for category grouping
- ✅ Memoized row components (`React.memo`) to minimize re-renders
- ✅ Color-coded stock indicators:
  - 🔴 Red: Stock = 0 (Out of stock)
  - 🟡 Yellow: Stock < 10 (Low stock)
  - 🟢 Green: Stock ≥ 10 (Adequate stock)
- ✅ Responsive design (mobile-friendly)
- ✅ Disabled "Reduce Stock" button for out-of-stock items

**Performance Optimizations:**

- Individual row memoization prevents re-renders of unaffected items
- Category grouping uses useMemo to avoid recalculation
- Efficient event delegation

### 2. Action Button & Modal (ReduceStockModal.tsx)

**Specifications Met:**

- ✅ "Reduce Stock" button triggers modal dialog
- ✅ Real-time stock preview showing final quantity after reduction
- ✅ Input validation:
  - Quantity must be > 0
  - Quantity cannot exceed available stock
- ✅ Clear error messages for validation failures
- ✅ Loading state with "Processing..." feedback
- ✅ "Retry" button for recoverable errors

**Error Handling Features:**

- Insufficient stock errors with available quantity display
- Concurrency conflict detection and messaging
- Network error detection
- Server error handling
- User-friendly error messages in Indonesian

### 3. Stock Sync Indicator (StockSyncIndicator.tsx)

**Specifications Met:**

- ✅ Real-time sync status display:
  - Syncing: Blue indicator with progress animation
  - Success: Green indicator with check mark
  - Error: Red indicator with details
- ✅ Concurrency error detection:
  - Shows "Gagal, stok baru saja berubah oleh user lain"
  - Prompts user to refresh and try again
- ✅ Automatic UI update after successful stock reduction
- ✅ Positioned as a floating toast notification (top-right)
- ✅ Auto-dismiss with duration based on status:
  - Success: 3 seconds
  - Error: 5 seconds
- ✅ ARIA labels for accessibility

**Visual Feedback:**

- Icons: 🔄 (syncing), ✅ (success), ❌ (error)
- Progress animation during sync
- Color-coded messages for different status types
- Responsive design for mobile

## Component Architecture

### Type Definitions (types/index.ts)

```typescript
interface Product {
  id: number;
  name: string;
  stock: number;
  category: { id: number; name: string };
}

interface ReduceStockResponse {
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

type ErrorType =
  | "insufficient_stock"
  | "concurrency_conflict"
  | "network_error"
  | "server_error"
  | "unknown_error";

interface ErrorInfo {
  type: ErrorType;
  message: string;
  details?: string;
}
```

### Error Handler Utility (utils/errorHandler.ts)

Provides intelligent error detection and parsing:

- `parseApiError()`: Converts API errors to ErrorInfo with detection of:
  - Concurrency conflicts (409 HTTP status or keywords)
  - Insufficient stock errors
  - Network errors
  - Server errors
- `getErrorMessage()`: Returns user-friendly messages
- `isRecoverableError()`: Determines if error allows retry

**Concurrency Detection:**

- HTTP 409 Conflict status
- Keywords: "conflict", "concurrency", "race condition"
- Indonesian keywords: "stok baru saja berubah"

### Custom Hook (hooks/useInventory.ts)

Features:

- SWR integration for automatic data fetching and caching
- Auto-revalidation on window focus
- Auto-revalidation on network reconnect
- 30-second polling interval
- Optimistic UI updates support

## Data Flow

### Stock Reduction Flow

```
1. User clicks "Reduce Stock" → Modal opens
2. User enters quantity and submits
3. Modal validates input
4. SyncIndicator shows "Syncing..." → API request sent
5. On success:
   - Modal closes
   - SyncIndicator shows "Success"
   - useInventory.mutate() refreshes data
   - Table updates automatically
   - Message auto-dismisses after 3s
6. On error:
   - Modal shows error message with type
   - SyncIndicator displays error details
   - User can retry (for recoverable errors)
   - Message auto-dismisses after 5s
```

### Real-Time Updates

1. Stock reduction succeeds
2. `mutate()` called to re-fetch inventory
3. SWR updates data globally
4. Products passed to table via props
5. React re-renders only affected rows (due to memoization)
6. Unaffected rows remain unmemoized

## Error Scenarios & Messages

### Scenario 1: Insufficient Stock

```
Input: Quantity > Available Stock
Error Type: insufficient_stock
Message: "Stok tidak mencukupi. Stok tersedia: {available} unit"
Details: Explains what was attempted vs available
Button: "Kurangi Stok" (Normal submit)
```

### Scenario 2: Concurrency Conflict

```
Error Type: concurrency_conflict
Message: "Gagal, stok baru saja berubah oleh user lain. Silakan refresh dan coba lagi."
Indicator: Orange warning (not red error)
Button: "Coba Lagi" (Retry button)
Details: Shows original error message
```

### Scenario 3: Network Error

```
Error Type: network_error
Message: "Gagal terhubung ke server. Periksa koneksi internet Anda."
Button: "Coba Lagi" (Recoverable)
```

### Scenario 4: Server Error

```
Error Type: server_error
Message: "Server sedang mengalami masalah. Silakan coba lagi nanti."
Button: "Coba Lagi" (Recoverable)
```

## Internationalization (i18n)

All user-facing text is in Indonesian:

- Modal labels and buttons
- Error messages
- Status indicators
- Navigation and controls
- Help text and hints

## Accessibility Features

- ARIA labels on interactive elements
- Role="alert" for status indicators
- aria-live="assertive" for real-time updates
- Aria-atomic="true" for status boxes
- Semantic HTML structure
- Keyboard navigation support
- Color not the only indicator (icons + text)

## Performance Metrics

### Rendering Optimization

- **TableRow Memoization**: Prevents O(n) re-renders on table updates
- **Category Grouping**: useMemo prevents recalculation of grouping
- **SWR Caching**: Dedupes requests within 2 seconds
- **Polling Strategy**: 30-second intervals avoid excessive API calls

### Bundle Size Impact

- Tree-shaking removes unused code
- Memoization reduces render tree traversal
- SWR manages rehydration efficiently

## Styling & Themes

### Color Scheme

- Primary (Blue): #2563EB - Primary actions
- Success (Green): #16A34A - Stock updates
- Warning (Orange): #EA580C - Concurrency conflicts
- Error (Red): #DC2626 - Failed operations
- Neutral (Gray): #6366F1 - Standard UI

### Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), lg (1024px)
- Flexible grid layouts
- Horizontal scrolling for tables on mobile

## Testing Considerations

### Unit Tests

- InventoryTable row memoization
- Modal validation logic
- Error parsing utility
- Component render counts with memoization

### Integration Tests

- Complete stock reduction flow
- Error handling scenarios
- Auto-update after sync
- Modal interaction patterns

### E2E Tests

- User workflow: Select item → Reduce stock → Confirmation
- Concurrency scenario: Simultaneous updates
- Network error recovery
- Real-time multi-user updates

## Future Enhancements

1. **Batch Operations**
   - Multi-select products for bulk stock reduction
   - Batch upload via CSV

2. **Advanced Filtering**
   - Search by product name/ID
   - Filter by category
   - Filter by stock level

3. **Notifications**
   - Email alerts for low stock
   - Role-based notifications

4. **Analytics**
   - Stock movement history
   - Charts for stock trends
   - User activity logs

5. **Advanced Concurrency**
   - Conflict resolution UI
   - Optimistic updates with rollback
   - Undo functionality

## File Structure

```
src/
├── components/
│   ├── InventoryTable.tsx          # Table with memoized rows
│   ├── ReduceStockModal.tsx        # Modal with error handling
│   └── StockSyncIndicator.tsx      # Status indicator
├── hooks/
│   └── useInventory.ts             # SWR data fetching hook
├── pages/
│   └── index.tsx                   # Main dashboard
├── services/
│   └── api.ts                      # API client
├── styles/
│   └── globals.css                 # Global styles + animations
├── types/
│   └── index.ts                    # TypeScript definitions
└── utils/
    └── errorHandler.ts             # Error parsing utility
```

## Dependencies

- Next.js 16.1.6
- React 18.2.0
- TypeScript 5.3.3
- Tailwind CSS 3.4.1
- SWR 2.2.4
- Axios 1.6.5
- React Hot Toast 2.4.1

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Set environment variables:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. Run development server:

```bash
npm run dev
```

4. Open http://localhost:3000 in browser

## Build & Deploy

```bash
npm run build
npm run start
```

The frontend is fully optimized and ready for production deployment.
