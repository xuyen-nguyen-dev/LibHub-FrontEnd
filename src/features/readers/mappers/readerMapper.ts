import type { ReaderDto, DynamicQrDto } from '@/features/readers/schemas/readerSchema';
import { formatCurrency } from '@/shared/utils/formatCurrency';

export interface ReaderModel extends ReaderDto {
  formattedUnpaidFines: string;
  isCardActive: boolean;
  riskLevel: 'Low' | 'Medium' | 'High';
}

export type DynamicQrModel = DynamicQrDto;

export function mapReaderDtoToModel(dto: ReaderDto): ReaderModel {
  const rate = dto.overdueRate ?? 0;
  const riskLevel: ReaderModel['riskLevel'] =
    rate >= 0.3 ? 'High' : rate >= 0.15 ? 'Medium' : 'Low';
  return {
    ...dto,
    formattedUnpaidFines: formatCurrency(dto.unpaidFineAmount),
    isCardActive:
      dto.card.status === 'Active' && new Date(dto.card.expiryDate).getTime() >= Date.now(),
    riskLevel,
  };
}
