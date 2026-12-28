import * as React from 'react';
import { Search, Banknote } from 'lucide-react';
import { useAllFines, usePayFineMutation } from '@/features/fines/finesModule';
import { Input } from '@/shared/components/ui/Input';
import { SegmentedControl } from '@/shared/components/ui/SegmentedControl';
import { Button } from '@/shared/components/ui/Button';
import { StatusBadge } from '@/shared/components/common/StatusBadge';
import { EmptyState } from '@/shared/components/common/EmptyState';
import { ErrorFallback } from '@/shared/components/common/ErrorFallback';
import { DataTablePagination } from '@/shared/components/common/DataTablePagination';
import { StickyFilterBar } from '@/shared/components/common/StickyFilterBar';
import { formatDateTime } from '@/shared/utils/formatDate';
import { ConfirmSheet } from '@/shared/components/common/ConfirmSheet';
import type { FineModel } from '@/features/fines/finesModule';
import { usePageHeader } from '@/shared/hooks/usePageHeader';
import { useClientPagination } from '@/shared/hooks/useClientPagination';

export function FineCollectionPage() {
  const [status, setStatus] = React.useState<'ALL' | 'Unpaid' | 'Paid'>('Unpaid');
  const [search, setSearch] = React.useState('');
  const [collectingFine, setCollectingFine] = React.useState<FineModel | null>(null);

  const { data: fines = [], isLoading, isError, error, refetch } = useAllFines({
    status: status === 'ALL' ? undefined : status,
    search: search.trim() || undefined,
  });

  const payFine = usePayFineMutation();
  const {
    page,
    pageSize,
    totalCount,
    pageItems: pagedFines,
    setPage,
  } = useClientPagination(fines);

  usePageHeader(
    'Quản lý & Thu tiền phạt',
    'Ghi nhận thu tiền phạt trực tiếp tại quầy (FR-06.1) để mở khóa quyền mượn cho bạn đọc (QT05).'
  );

  return (
    <div className="h-[calc(100vh-7.5rem)] flex flex-col gap-3">
      <StickyFilterBar className="shrink-0 p-2 flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="flex-1">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            clearable
            placeholder="Tìm theo tên bạn đọc, số thẻ, tên sách hoặc mã bản sao..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <SegmentedControl
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
          }}
          options={[
            { value: 'Unpaid', label: 'Chưa thu' },
            { value: 'Paid', label: 'Đã thu' },
            { value: 'ALL', label: 'Tất cả' },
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
                  <th className="px-3.5 py-2.5">Bạn đọc</th>
                  <th className="px-3.5 py-2.5">Sách & Lý do</th>
                  <th className="px-3.5 py-2.5">Số tiền</th>
                  <th className="px-3.5 py-2.5">Trạng thái</th>
                  <th className="px-3.5 py-2.5 text-right">Thu tại quầy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sys-separator)] text-[13.5px]">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-3.5 py-10 text-center text-[var(--sys-label-tertiary)]">
                      Đang tải danh sách khoản phạt...
                    </td>
                  </tr>
                ) : pagedFines.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState title="Không có khoản phạt nào khớp bộ lọc" />
                    </td>
                  </tr>
                ) : (
                  pagedFines.map((fine) => (
                    <tr key={fine.id} className="hover:bg-[var(--sys-fill-tertiary)]/70">
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold">{fine.readerName}</div>
                        <div className="font-mono text-[12px] text-[var(--sys-label-secondary)]">
                          {fine.cardNumber}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-medium">{fine.bookTitle}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusBadge status={fine.reason} dot={false} />
                          <span className="font-mono text-[11.5px] text-[var(--sys-label-tertiary)]">
                            {fine.copyCode}
                          </span>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 font-bold tabular-nums text-[15px]">
                        {fine.formattedAmount}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <StatusBadge status={fine.status} />
                        {fine.paidAt && (
                          <div className="text-[11px] text-[var(--sys-label-tertiary)] mt-1 tabular-nums">
                            {formatDateTime(fine.paidAt)}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        {fine.status === 'Unpaid' ? (
                          <Button
                            variant="filled"
                            size="sm"
                            onClick={() => setCollectingFine(fine)}
                          >
                            <Banknote className="h-3.5 w-3.5" />
                            Xác nhận thu
                          </Button>
                        ) : (
                          <span className="text-[12px] text-[var(--sys-label-tertiary)]">
                            {fine.collectedByName ?? 'Đã hoàn tất'}
                          </span>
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
        open={Boolean(collectingFine)}
        onClose={() => setCollectingFine(null)}
        loading={payFine.isPending}
        confirmLabel="Xác nhận đã thu đủ tiền"
        title="Thu tiền phạt tại quầy"
        description={
          <>
            Xác nhận bạn đọc <strong>{collectingFine?.readerName}</strong> đã thanh toán số tiền{' '}
            <strong>{collectingFine?.formattedAmount}</strong> cho khoản phạt{' '}
            <strong>{collectingFine?.bookTitle}</strong>?
          </>
        }
        onConfirm={async () => {
          if (!collectingFine) return;
          await payFine.mutateAsync(collectingFine.id);
          setCollectingFine(null);
        }}
      />
    </div>
  );
}
