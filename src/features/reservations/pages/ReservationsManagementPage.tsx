import * as React from 'react';
import { Search, XCircle } from 'lucide-react';
import {
  useAdminReservations,
  useCancelReservation,
  type ReservationModel,
} from '@/features/reservations/reservationModule';
import { Input } from '@/shared/components/ui/Input';
import { SegmentedControl } from '@/shared/components/ui/SegmentedControl';
import { StatusBadge } from '@/shared/components/common/StatusBadge';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { EmptyState } from '@/shared/components/common/EmptyState';
import { ErrorFallback } from '@/shared/components/common/ErrorFallback';
import { ConfirmSheet } from '@/shared/components/common/ConfirmSheet';
import { DataTablePagination } from '@/shared/components/common/DataTablePagination';
import { StickyFilterBar } from '@/shared/components/common/StickyFilterBar';
import { formatDateTime, getHoursRemaining } from '@/shared/utils/formatDate';
import { usePageHeader } from '@/shared/hooks/usePageHeader';
import { useClientPagination } from '@/shared/hooks/useClientPagination';

export function ReservationsManagementPage() {
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'ReadyForPickup' | 'Pending'>(
    'ALL'
  );
  const [search, setSearch] = React.useState('');

  const { data: list = [], isLoading, isError, error, refetch } = useAdminReservations({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    search: search.trim() || undefined,
  });

  const cancelMutation = useCancelReservation();
  const [cancelling, setCancelling] = React.useState<ReservationModel | null>(null);
  const {
    page,
    pageSize,
    totalCount,
    pageItems: pagedList,
    setPage,
  } = useClientPagination(list);

  const handleConfirmCancel = async () => {
    if (!cancelling) return;
    await cancelMutation.mutateAsync(cancelling.id);
    setCancelling(null);
  };

  usePageHeader(
    'Điều phối Đặt trước (QT08)',
    'Theo dõi hàng chờ FIFO theo đầu sách và thời hạn giữ sách 48 giờ tại quầy.'
  );

  return (
    <div className="h-[calc(100vh-7.5rem)] flex flex-col gap-3">
      <StickyFilterBar className="shrink-0 p-2 flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="flex-1">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            clearable
            placeholder="Tìm theo tên bạn đọc, số thẻ hoặc tên sách..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <SegmentedControl
          value={statusFilter}
          onChange={(value) => {
            setStatusFilter(value);
            setPage(1);
          }}
          options={[
            { value: 'ALL', label: 'Tất cả' },
            { value: 'ReadyForPickup', label: 'Đang giữ 48h' },
            { value: 'Pending', label: 'Đang xếp hàng' },
          ]}
        />
      </StickyFilterBar>

      {isError ? (
        <ErrorFallback error={error} onRetry={refetch} />
      ) : (
        <div className="swift-card overflow-hidden flex-1 flex flex-col min-h-0">
          <div className="overflow-auto flex-1 min-h-0">
            <table className="table-sticky-head w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--sys-separator)] text-[12px] font-semibold uppercase tracking-wider text-[var(--sys-label-tertiary)] bg-[var(--sys-bg-tertiary)]/60">
                  <th className="px-3.5 py-2.5">Đầu sách</th>
                  <th className="px-3.5 py-2.5">Bạn đọc</th>
                  <th className="px-3.5 py-2.5">Thứ tự / Bản giữ</th>
                  <th className="px-3.5 py-2.5">Trạng thái</th>
                  <th className="px-3.5 py-2.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sys-separator)] text-[13.5px]">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-3.5 py-10 text-center text-[var(--sys-label-tertiary)]">
                      Đang tải hàng chờ đặt trước...
                    </td>
                  </tr>
                ) : pagedList.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState title="Không có lượt đặt trước nào" />
                    </td>
                  </tr>
                ) : (
                  pagedList.map((res) => (
                    <tr key={res.id} className="hover:bg-[var(--sys-fill-tertiary)]/70">
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold">{res.bookTitle}</div>
                        <div className="text-[12px] font-mono text-[var(--sys-label-tertiary)]">
                          ISBN {res.bookIsbn}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-medium">{res.readerName}</div>
                        <div className="font-mono text-[12px] text-[var(--sys-label-secondary)]">
                          {res.cardNumber}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums">
                        {res.assignedCopyCode ? (
                          <div className="space-y-0.5">
                            <Badge tone="indigo">Bản {res.assignedCopyCode}</Badge>
                            <div className="text-[11.5px] text-[var(--sys-label-secondary)]">
                              Còn {getHoursRemaining(res.holdExpiresAt)}h (đến{' '}
                              {formatDateTime(res.holdExpiresAt)})
                            </div>
                          </div>
                        ) : (
                          <span className="text-[13px] font-medium">
                            Hàng chờ #{res.queuePosition}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={res.status} />
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        {(res.status === 'Pending' || res.status === 'ReadyForPickup') && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setCancelling(res)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Hủy lượt
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!isLoading && (
            <div className="shrink-0">
              <DataTablePagination
                page={page}
                pageSize={pageSize}
                totalCount={totalCount}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      <ConfirmSheet
        open={Boolean(cancelling)}
        onClose={() => setCancelling(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelMutation.isPending}
        destructive
        confirmLabel="Hủy lượt đặt trước"
        title="Xác nhận hủy lượt đặt trước"
        description={
          <>
            Bạn có chắc muốn hủy lượt đặt trước sách <strong>{cancelling?.bookTitle}</strong> của
            bạn đọc <strong>{cancelling?.readerName}</strong>? Hàng chờ FIFO sẽ được cập nhật lại
            ngay sau khi hủy.
          </>
        }
      />
    </div>
  );
}
