import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ReduceStockModal from '@/components/ReduceStockModal';

const mockProduct = {
  id: 1,
  name: 'Test Product',
  stock: 10,
  category: {
    id: 1,
    name: 'Test Category',
  },
};

describe('ReduceStockModal Component', () => {
  const mockOnClose = jest.fn();
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders modal when open', () => {
    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.getByText('Reduce Stock')).toBeInTheDocument();
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  test('does not render when closed', () => {
    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={false}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    expect(screen.queryByText('Reduce Stock')).not.toBeInTheDocument();
  });

  test('calls onSubmit with correct values when form submitted', async () => {
    mockOnSubmit.mockResolvedValue(undefined);

    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const quantityInput = screen.getByLabelText(/quantity to reduce/i);
    const submitButton = screen.getByRole('button', { name: /reduce stock/i });

    fireEvent.change(quantityInput, { target: { value: '5' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(1, 5);
    });
  });

  test('shows error when quantity exceeds stock', () => {
    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const quantityInput = screen.getByLabelText(/quantity to reduce/i);
    const submitButton = screen.getByRole('button', { name: /reduce stock/i });

    fireEvent.change(quantityInput, { target: { value: '15' } });
    fireEvent.click(submitButton);

    expect(screen.getByText(/insufficient stock/i)).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  test('shows error when quantity is zero or negative', () => {
    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const quantityInput = screen.getByLabelText(/quantity to reduce/i);
    const submitButton = screen.getByRole('button', { name: /reduce stock/i });

    fireEvent.change(quantityInput, { target: { value: '0' } });
    fireEvent.click(submitButton);

    expect(screen.getByText(/must be greater than 0/i)).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  test('calls onClose when cancel button clicked', () => {
    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  test('disables buttons when loading', async () => {
    mockOnSubmit.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 1000))
    );

    render(
      <ReduceStockModal
        product={mockProduct}
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />
    );

    const submitButton = screen.getByRole('button', { name: /reduce stock/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Processing...')).toBeInTheDocument();
    });
  });
});
