import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { axiosClient } from '@/shared/api/axiosClient';
import { queryKeys } from '@/shared/api/queryKeys';
import { toast } from '@/shared/components/ui/Toast';
import { parseApiError } from '@/shared/utils/handleApiError';

export const reservationDtoSchema = z.object({
  id: z.string(),
  bookId: z.string(),
  bookTitle: z.string(),
  bookIsbn: z.string(),
  readerId: z.string(),
  readerName: z.string(),
  cardNumber: z.string(),
  assignedCopyCode: z.string().nullable().optional(),
  createdAt: z.string(),
  holdExpiresAt: z.string().nullable().optional(),
  status: z.enum(['Pending', 'ReadyForPickup', 'Fulfilled', 'Expired', 'Cancelled']),
  queuePosition: z.number(),
});

export type ReservationModel = z.infer<typeof reservationDtoSchema>;

export const reservationApi = {
  async getMyReservations(): Promise<ReservationModel[]> {
    const res = await axiosClient.get('/reservations/me');
    return z.array(reservationDtoSchema).parse(res.data);
  },

  async getAllReservations(params?: { status?: string; search?: string }): Promise<ReservationModel[]> {
    const res = await axiosClient.get('/reservations', { params });
    return z.array(reservationDtoSchema).parse(res.data);
  },

  async createReservation(bookId: string): Promise<ReservationModel> {
    const res = await axiosClient.post('/reservations', { bookId });
    return reservationDtoSchema.parse(res.data);
  },

  async cancelReservation(reservationId: string): Promise<void> {
    await axiosClient.post(`/reservations/${reservationId}/cancel`);
  },
};

export function useMyReservations() {
  return useQuery({
    queryKey: queryKeys.reservations.my,
    queryFn: reservationApi.getMyReservations,
  });
}

export function useAdminReservations(params: { status?: string; search?: string }) {
  return useQuery({
    queryKey: queryKeys.reservations.admin(params),
    queryFn: () => reservationApi.getAllReservations(params),
  });
}

export function useCreateReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reservationApi.createReservation,
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: queryKeys.reservations.all });
      qc.invalidateQueries({ queryKey: queryKeys.books.all });
      toast.success(
        'Đặt trước sách thành công (QT08)',
        `Vị trí trong hàng chờ FIFO của bạn: #${res.queuePosition}`
      );
    },
    onError: (err) => toast.error('Không thể đặt trước', parseApiError(err).message),
  });
}

export function useCancelReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reservationApi.cancelReservation,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.reservations.all });
      toast.success('Đã hủy yêu cầu đặt trước');
    },
    onError: (err) => toast.error('Không thể hủy', parseApiError(err).message),
  });
}
