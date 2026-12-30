import { describe, expect, it } from 'vitest';
import { mapBookDtoToModel } from '@/features/books/mappers/bookMapper';
import { bookSummaryDtoSchema } from '@/features/books/schemas/bookSchema';

describe('bookMapper & bookSchema', () => {
  it('parses valid BookSummaryDto and computes isAvailable / canReserve flags', () => {
    const dto = bookSummaryDtoSchema.parse({
      id: 'b-1',
      isbn: '978-0134494166',
      title: 'Clean Architecture',
      authorId: 'a-1',
      authorName: 'Robert C. Martin',
      categoryId: 'c-1',
      categoryName: 'Kỹ thuật Phần mềm',
      publisher: 'Prentice Hall',
      publishYear: 2022,
      price: 380000,
      totalCopies: 3,
      availableCopies: 0,
    });

    const model = mapBookDtoToModel(dto);
    expect(model.isAvailable).toBe(false);
    expect(model.canReserve).toBe(true);
    expect(model.formattedPrice).toContain('380.000');
  });
});
