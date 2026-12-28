import { Clock, XCircle, Sparkles } from 'lucide-react';
import {
  useCancelReservation,
  useMyReservations,
} from '@/features/reservations/reservationModule';
import { StatusBadge } from '@/shared/components/common/StatusBadge';
import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';
import { EmptyState } from '@/shared/components/common/EmptyState';
import { ErrorFallback } from '@/shared/components/common/ErrorFallback';
import { formatDateTime, getHoursRemaining } from '@/shared/utils/formatDate';
import { Skeleton } from '@/shared/components/ui/Controls';
import { usePageHeader } from '@/shared/hooks/usePageHeader';

export function MyReservationsPage() {
  const { data: list = [], isLoading, isError, error, refetch } = useMyReservations();
  const cancelMutation = useCancelReservation();

  usePageHeader(
    'Hàng chờ Đặt trước của tôi',
    'Xếp hàng theo thứ tự FIFO (QT08). Khi có sách trả về, hệ thống giữ bản sao cho bạn tối đa 48 giờ.'
  );

  return (
    <div className="space-y-3">
      {isError ? (
        <ErrorFallback error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-32 w-full rounded-2xl" />
      ) : list.length === 0 ? (
        <div className="swift-card">
          <EmptyState
            title="Chưa có yêu cầu đặt trước nào"
            description="Khi một đầu sách trong danh mục đã hết bản sao sẵn sàng, bạn có thể nhấn Đặt trước để giữ chỗ."
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {list.map((res) => {
            const hoursLeft = getHoursRemaining(res.holdExpiresAt);
            const canCancel = res.status === 'Pending' || res.status === 'ReadyForPickup';
            return (
              <div
                key={res.id}
                className="swift-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={res.status} />
                    {res.status === 'Pending' && (
                      <Badge tone="blue">Vị trí hàng chờ: #{res.queuePosition}</Badge>
                    )}
                    {res.status === 'ReadyForPickup' && (
                      <Badge tone="indigo">
                        <Sparkles className="h-3 w-3" />
                        Giữ bản {res.assignedCopyCode} • Còn {hoursLeft}h
                      </Badge>
                    )}
                  </div>

                  <h3 className="text-[16px] font-semibold truncate">{res.bookTitle}</h3>
                  <div className="text-[12.5px] text-[var(--sys-label-secondary)] tabular-nums flex flex-wrap gap-x-4 gap-y-1">
                    <span className="font-mono">ISBN {res.bookIsbn}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Đặt lúc: {formatDateTime(res.createdAt)}
                    </span>
                    {res.holdExpiresAt && (
                      <span>Hết hạn giữ: {formatDateTime(res.holdExpiresAt)}</span>
                    )}
                  </div>
                </div>

                {canCancel && (
                  <Button
                    variant="destructive"
                    size="sm"
                    loading={cancelMutation.isPending}
                    onClick={() => cancelMutation.mutate(res.id)}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Hủy đặt trước
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
