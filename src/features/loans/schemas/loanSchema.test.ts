import { describe, expect, it } from 'vitest';
import { createLoanFormSchema } from '@/features/loans/schemas/loanSchema';
import { mapLoanItemDto } from '@/features/loans/mappers/loanMapper';

describe('loanSchema & loanMapper (QT01, QT03)', () => {
  it('rejects borrowing more than 5 copyCodes per QT01', () => {
    const result = createLoanFormSchema.safeParse({
      cardNumber: 'LIB20260001',
      copyCodes: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
    });
    expect(result.success).toBe(false);
  });

  it('disallows renewal when renewalCount reaches 2 or item is overdue (QT03)', () => {
    const future = new Date(Date.now() + 5 * 86_400_000).toISOString();
    const past = new Date(Date.now() - 2 * 86_400_000).toISOString();

    const maxed = mapLoanItemDto({
      id: 'li-1',
      loanId: 'l-1',
      bookId: 'b-1',
      bookTitle: 'Clean Architecture',
      bookCopyId: 'cp-1',
      copyCode: 'BK001-C01',
      dueDate: future,
      renewalCount: 2,
      status: 'Borrowed',
    });
    expect(maxed.canRenew).toBe(false);

    const overdue = mapLoanItemDto({
      id: 'li-2',
      loanId: 'l-1',
      bookId: 'b-1',
      bookTitle: 'Clean Architecture',
      bookCopyId: 'cp-2',
      copyCode: 'BK001-C02',
      dueDate: past,
      renewalCount: 0,
      status: 'Borrowed',
    });
    expect(overdue.isOverdue).toBe(true);
    expect(overdue.canRenew).toBe(false);
  });
});
