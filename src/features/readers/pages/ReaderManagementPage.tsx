import * as React from 'react';
import { Plus, Search, Lock, Unlock, CalendarPlus, Pencil } from 'lucide-react';
import { useReaders, useUpdateCardStatus } from '@/features/readers/hooks/useReaders';
import type { ReaderModel } from '@/features/readers/mappers/readerMapper';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Button } from '@/shared/components/ui/Button';
import { Badge } from '@/shared/components/ui/Badge';
import { StatusBadge } from '@/shared/components/common/StatusBadge';
import { EmptyState } from '@/shared/components/common/EmptyState';
import { ErrorFallback } from '@/shared/components/common/ErrorFallback';
import { DataTablePagination } from '@/shared/components/common/DataTablePagination';
import { StickyFilterBar } from '@/shared/components/common/StickyFilterBar';
import { formatDate } from '@/shared/utils/formatDate';
import { ReaderFormDialog } from '@/features/readers/components/ReaderFormDialog';
import { usePageHeader } from '@/shared/hooks/usePageHeader';
import { useClientPagination } from '@/shared/hooks/useClientPagination';

export function ReaderManagementPage() {
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState('');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingReader, setEditingReader] = React.useState<ReaderModel | null>(null);

  const { data: allReaders = [], isLoading, isError, error, refetch } = useReaders({
    search: search.trim() || undefined,
    status: status || undefined,
  });

  const {
    page,
    pageSize,
    totalCount,
    pageItems: readers,
    setPage,
  } = useClientPagination(allReaders);

  const updateCardStatus = useUpdateCardStatus();

  usePageHeader(
    'Quản lý Bạn đọc & Thẻ Thư viện',
    'Cấp mới, gia hạn thời hạn thẻ, khóa/mở khóa thẻ (QT02) và theo dõi rủi ro trả trễ (EXT-03).'
  );

  return (
    <div className="h-[calc(100vh-7.5rem)] flex flex-col gap-3">
      <StickyFilterBar className="shrink-0 p-2 flex flex-wrap items-center gap-2.5">
        <div className="flex-1 min-w-[220px]">
          <Input
            leftIcon={<Search className="h-4 w-4" />}
            clearable
            placeholder="Tìm theo họ tên, mã SV, số thẻ (VD: LIB2026...)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả trạng thái thẻ</option>
            <option value="Active">Đang hoạt động</option>
            <option value="Locked">Đã khóa</option>
            <option value="Expired">Hết hạn</option>
          </Select>
        </div>
        <Button
          variant="filled"
          onClick={() => {
            setEditingReader(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Thêm bạn đọc
        </Button>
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
                  <th className="px-3.5 py-2.5">Thẻ thư viện</th>
                  <th className="px-3.5 py-2.5">Đang mượn / Nợ phạt</th>
                  <th className="px-3.5 py-2.5">Rủi ro trễ (EXT-03)</th>
                  <th className="px-3.5 py-2.5 text-right">Thao tác thẻ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sys-separator)] text-[13.5px]">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-3.5 py-10 text-center text-[var(--sys-label-tertiary)]">
                      Đang tải danh sách bạn đọc...
                    </td>
                  </tr>
                ) : readers.length === 0 ? (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState title="Không tìm thấy bạn đọc phù hợp" />
                    </td>
                  </tr>
                ) : (
                  readers.map((r) => (
                    <tr key={r.id} className="hover:bg-[var(--sys-fill-tertiary)]/70 transition-colors">
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-[var(--sys-label)]">{r.fullName}</div>
                        <div className="text-[12px] text-[var(--sys-label-secondary)]">
                          <span className="font-mono">{r.studentCode}</span> • {r.className}
                        </div>
                        <div className="text-[11.5px] text-[var(--sys-label-tertiary)]">{r.email}</div>
                      </td>
                      <td className="px-3.5 py-2.5 space-y-1">
                        <div className="font-mono text-[13px] font-medium">{r.card.cardNumber}</div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={r.card.status} />
                          <span className="text-[11.5px] text-[var(--sys-label-tertiary)] tabular-nums">
                            HSD: {formatDate(r.card.expiryDate)}
                          </span>
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 tabular-nums">
                        <div>
                          Đang giữ: <strong>{r.activeLoansCount}/5</strong> cuốn
                        </div>
                        <div
                          className={
                            r.unpaidFineAmount > 0
                              ? 'text-[12.5px] font-semibold text-[var(--sys-red)]'
                              : 'text-[12.5px] text-[var(--sys-label-tertiary)]'
                          }
                        >
                          Nợ phạt: {r.formattedUnpaidFines}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <Badge
                          tone={
                            r.riskLevel === 'High'
                              ? 'red'
                              : r.riskLevel === 'Medium'
                                ? 'orange'
                                : 'green'
                          }
                        >
                          {r.riskLevel === 'High'
                            ? 'Rủi ro cao'
                            : r.riskLevel === 'Medium'
                              ? 'Cần lưu ý'
                              : 'Tốt'}
                        </Badge>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="tinted"
                            size="sm"
                            onClick={() =>
                              updateCardStatus.mutate({
                                readerId: r.id,
                                action: 'Renew',
                                extendMonths: 12,
                              })
                            }
                            title="Gia hạn thêm 12 tháng"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" />
                            +12T
                          </Button>
                          {r.card.status === 'Locked' ? (
                            <Button
                              variant="gray"
                              size="sm"
                              onClick={() =>
                                updateCardStatus.mutate({ readerId: r.id, action: 'Unlock' })
                              }
                            >
                              <Unlock className="h-3.5 w-3.5" />
                              Mở khóa
                            </Button>
                          ) : (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() =>
                                updateCardStatus.mutate({ readerId: r.id, action: 'Lock' })
                              }
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Khóa
                            </Button>
                          )}
                          <Button
                            variant="gray"
                            size="sm"
                            onClick={() => {
                              setEditingReader(r);
                              setDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        </div>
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

      <ReaderFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        editingReader={editingReader}
      />
    </div>
  );
}
