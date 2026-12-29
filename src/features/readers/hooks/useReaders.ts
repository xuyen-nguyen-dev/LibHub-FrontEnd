import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { readerApi } from '@/features/readers/api/readerApi';
import { queryKeys } from '@/shared/api/queryKeys';
import { toast } from '@/shared/components/ui/Toast';
import { parseApiError } from '@/shared/utils/handleApiError';
import type { CreateReaderFormValues } from '@/features/readers/schemas/readerSchema';

export function useReaders(params?: { search?: string; status?: string }) {
  return useQuery({
    queryKey: queryKeys.readers.list(params ?? {}),
    queryFn: () => readerApi.getReaders(params),
  });
}

export function useDynamicQr() {
  return useQuery({
    queryKey: queryKeys.readers.myQr,
    queryFn: readerApi.getMyDynamicQr,
    // Refresh every 30s so QR stays fresh within the 60s HMAC window (QT09)
    refetchInterval: 30_000,
  });
}

export function useCreateReader() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: readerApi.createReader,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.readers.all });
      toast.success('Đã tạo hồ sơ bạn đọc & cấp thẻ thư viện');
    },
    onError: (err) => toast.error('Không thể tạo bạn đọc', parseApiError(err).message),
  });
}

export function useUpdateReader() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateReaderFormValues }) =>
      readerApi.updateReader(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.readers.all });
      toast.success('Đã cập nhật hồ sơ bạn đọc');
    },
    onError: (err) => toast.error('Cập nhật thất bại', parseApiError(err).message),
  });
}

export function useUpdateCardStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      readerId,
      action,
      extendMonths,
    }: {
      readerId: string;
      action: 'Lock' | 'Unlock' | 'Renew';
      extendMonths?: number;
    }) => readerApi.updateCardStatus(readerId, { action, extendMonths }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.readers.all });
      const msg =
        vars.action === 'Lock'
          ? 'Đã khóa thẻ bạn đọc'
          : vars.action === 'Unlock'
            ? 'Đã mở khóa thẻ bạn đọc'
            : `Đã gia hạn thẻ thêm ${vars.extendMonths ?? 12} tháng`;
      toast.success(msg);
    },
    onError: (err) => toast.error('Không thể cập nhật trạng thái thẻ', parseApiError(err).message),
  });
}
