import { ShieldAlert, Sparkles } from 'lucide-react';
import { useDynamicQr } from '@/features/readers/hooks/useReaders';
import { DynamicQrCard } from '@/features/readers/components/DynamicQrCard';
import { ErrorFallback } from '@/shared/components/common/ErrorFallback';
import { Skeleton } from '@/shared/components/ui/Controls';
import { InsetGroup, InsetRow } from '@/shared/components/ui/Card';
import { usePageHeader } from '@/shared/hooks/usePageHeader';

export function MyLibraryCardPage() {
  const { data: qr, isLoading, isError, error, refetch, isFetching } = useDynamicQr();

  usePageHeader(
    'Thẻ Thư viện QR Động',
    'Xuất trình mã QR tại quầy thủ thư để mượn sách. Mã tự động xoay vòng mỗi 30 giây và hết hạn sau 60 giây (QT09).'
  );

  return (
    <div className="min-h-[calc(100vh-7.5rem)] flex flex-col justify-center gap-3">
      {isError ? (
        <ErrorFallback error={error} onRetry={refetch} />
      ) : isLoading || !qr ? (
        <div className="max-w-md mx-auto">
          <Skeleton className="h-[460px] w-full rounded-[26px]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-6">
            <DynamicQrCard qr={qr} onRefresh={() => refetch()} isFetching={isFetching} />
          </div>

          <div className="lg:col-span-6 space-y-3">
            <InsetGroup title="Cơ chế bảo mật thẻ (QT02 & QT09)">
              <InsetRow
                icon={<Sparkles className="h-4.5 w-4.5 text-[var(--sys-blue)]" />}
                label="Chữ ký số HMAC-SHA256"
                description="Mỗi payload chứa Số thẻ, Unix Timestamp và Nonce ngẫu nhiên được ký bởi khóa bí mật máy chủ."
              />
              <InsetRow
                icon={<ShieldAlert className="h-4.5 w-4.5 text-[var(--sys-orange)]" />}
                label="Chống sử dụng lại (One-time Nonce)"
                description="Sau khi thủ thư quét xác thực thành công, Nonce bị đưa vào danh sách chặn ngay lập tức."
              />
            </InsetGroup>
          </div>
        </div>
      )}
    </div>
  );
}
