import { AlertOctagon, CheckCircle2 } from 'lucide-react';
import { useMyFines } from '@/features/fines/finesModule';
import { StatusBadge } from '@/shared/components/common/StatusBadge';
import { EmptyState } from '@/shared/components/common/EmptyState';
import { ErrorFallback } from '@/shared/components/common/ErrorFallback';
import { formatCurrency } from '@/shared/utils/formatCurrency';
import { formatDateTime } from '@/shared/utils/formatDate';
import { Skeleton } from '@/shared/components/ui/Controls';
import { usePageHeader } from '@/shared/hooks/usePageHeader';

export function MyFinesPage() {
  const { data: fines = [], isLoading, isError, error, refetch } = useMyFines();

  usePageHeader(
    'Công nợ & Khoản phạt',
    'Theo quy tắc QT05, bạn đọc còn khoản phạt chưa thanh toán sẽ tạm ngưng quyền mượn sách mới đến khi hoàn tất nộp tại quầy.'
  );

  const unpaidTotal = fines
    .filter((f) => f.status === 'Unpaid')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-3">
      {/* Summary Banner */}
      <div
        className={`swift-card p-3.5 sm:p-4 flex items-center justify-between gap-3 ${
          unpaidTotal > 0 ? 'border-[var(--sys-red)]/35' : 'border-[var(--sys-green)]/35'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`h-11 w-11 rounded-2xl flex items-center justify-center ${
              unpaidTotal > 0
                ? 'bg-[var(--sys-red)]/12 text-[var(--sys-red)]'
                : 'bg-[var(--sys-green)]/12 text-[var(--sys-green)]'
            }`}
          >
            {unpaidTotal > 0 ? (
              <AlertOctagon className="h-5 w-5" />
            ) : (
              <CheckCircle2 className="h-5 w-5" />
            )}
          </div>
          <div>
            <div className="text-[13px] text-[var(--sys-label-secondary)]">
              Tổng công nợ phạt chưa thanh toán
            </div>
            <div
              className={`text-[24px] font-bold tabular-nums ${
                unpaidTotal > 0 ? 'text-[var(--sys-red)]' : 'text-[var(--sys-green)]'
              }`}
            >
              {formatCurrency(unpaidTotal)}
            </div>
          </div>
        </div>
        <StatusBadge status={unpaidTotal > 0 ? 'Unpaid' : 'Paid'} />
      </div>

      {isError ? (
        <ErrorFallback error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-44 w-full rounded-2xl" />
      ) : fines.length === 0 ? (
        <div className="swift-card">
          <EmptyState
            title="Không có khoản phạt nào"
            description="Bạn luôn trả sách đúng hạn và bảo quản tài liệu tốt."
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {fines.map((fine) => (
            <div
              key={fine.id}
              className="swift-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StatusBadge status={fine.status} />
                  <StatusBadge status={fine.reason} dot={false} />
                  <span className="font-mono text-[12px] text-[var(--sys-label-tertiary)]">
                    {fine.copyCode}
                  </span>
                </div>
                <div className="font-semibold text-[15.5px]">{fine.bookTitle}</div>
                <div className="text-[12.5px] text-[var(--sys-label-secondary)] tabular-nums">
                  Phát sinh: {formatDateTime(fine.createdAt)}
                  {fine.paidAt && ` • Đã nộp: ${formatDateTime(fine.paidAt)}`}
                </div>
              </div>

              <div className="text-right">
                <div className="text-[19px] font-bold tabular-nums">{fine.formattedAmount}</div>
                {fine.collectedByName && (
                  <div className="text-[11.5px] text-[var(--sys-label-tertiary)]">
                    Thủ thư thu: {fine.collectedByName}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
