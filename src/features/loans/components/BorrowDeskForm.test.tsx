import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BorrowDeskForm } from '@/features/loans/components/BorrowDeskForm';

function renderWithQuery(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe('BorrowDeskForm', () => {
  it('allows adding up to 5 copy codes and blocks the 6th copy (QT01)', () => {
    renderWithQuery(<BorrowDeskForm />);

    const input = screen.getByPlaceholderText(/Nhập CopyCode/i);
    const addBtn = screen.getByRole('button', { name: /Thêm/i });

    for (let i = 1; i <= 6; i++) {
      fireEvent.change(input, { target: { value: `BK001-C0${i}` } });
      fireEvent.click(addBtn);
    }

    expect(screen.getByText(/Quét mã Bản sao Sách \(5\/5\)/i)).toBeInTheDocument();
    expect(screen.queryByText('BK001-C06')).not.toBeInTheDocument();
  });
});
