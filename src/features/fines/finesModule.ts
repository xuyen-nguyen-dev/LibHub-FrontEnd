import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '@/shared/api/axiosClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { toast } from '@/shared/components/ui/Toast';
import { parseApiError } from '@/shared/utils/handleApiError';
import { formatCurrency } from '@/shared/utils/formatCurrency';

export const fineDtoSchema = z.object({
  id: z.string(),
  readerId: z.string(),
  readerName: z.string(),
  cardNumber: z.string(),
  loanItemId: z.string(),
  bookTitle: z.string(),
  copyCode: z.string(),
  reason: z.enum(['Overdue', 'Damaged', 'Lost']),
  amount: z.number(),
  status: z.enum(['Unpaid', 'Paid']),
  createdAt: z.string(),
  paidAt: z.string().nullable().optional(),
  collectedByName: z.string().nullable().optional(),
});

export type FineDto = z.infer<typeof fineDtoSchema>;

export interface FineModel extends FineDto {
  formattedAmount: string;
}

function mapFineDto(dto: FineDto): FineModel {
  return {
    ...dto,
    formattedAmount: formatCurrency(dto.amount),
  };
}

export const fineApi = {
  async getMyFines(): Promise<FineModel[]> {
    const res = await axiosClient.get('/fines/me');
    return z.array(fineDtoSchema).parse(res.data).map(mapFineDto);
  },

  async getAllFines(params?: { status?: string; search?: string }): Promise<FineModel[]> {
    const res = await axiosClient.get('/fines', { params });
    return z.array(fineDtoSchema).parse(res.data).map(mapFineDto);
  },

  async payFine(fineId: string): Promise<FineModel> {
    const res = await axiosClient.post(`/fines/${fineId}/pay`);
    return mapFineDto(fineDtoSchema.parse(res.data));
  },
};

export function useMyFines() {
  return useQuery({
    queryKey: queryKeys.fines.my,
    queryFn: fineApi.getMyFines,
  });
}

export function useAllFines(params?: { status?: string; search?: string }) {
  return useQuery({
    queryKey: queryKeys.fines.admin(params ?? {}),
    queryFn: () => fineApi.getAllFines(params),
  });
}

export function usePayFineMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fineApi.payFine,
    onSuccess: (fine) => {
      qc.invalidateQueries({ queryKey: queryKeys.fines.all });
      qc.invalidateQueries({ queryKey: queryKeys.readers.all });
      qc.invalidateQueries({ queryKey: queryKeys.reports.dashboard() });
      toast.success(
        'Đã thu tiền phạt thành công',
        `${fine.readerName} — ${fine.formattedAmount}`
      );
    },
    onError: (err) => toast.error('Không thể thu phạt', parseApiError(err).message),
  });
}
