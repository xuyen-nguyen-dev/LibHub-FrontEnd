import * as React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, ShieldCheck, Copy, Check } from 'lucide-react';
import type { DynamicQrDto } from '@/features/readers/schemas/readerSchema';
import { StatusBadge } from '@/shared/components/common/StatusBadge';
import { Button } from '@/shared/components/ui/Button';
import { formatDate } from '@/shared/utils/formatDate';
import { toast } from '@/shared/components/ui/Toast';

export function DynamicQrCard({
  qr,
  onRefresh,
  isFetching,
}: {
  qr: DynamicQrDto;
  onRefresh: () => void;
  isFetching: boolean;
}) {
  const [secondsLeft, setSecondsLeft] = React.useState(qr.ttlSeconds);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    const computeLeft = () => {
      const diff = Math.max(
        0,
        Math.ceil((new Date(qr.expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(diff);
    };
    computeLeft();
    const timer = setInterval(computeLeft, 1000);
    return () => clearInterval(timer);
  }, [qr.expiresAt, qr.qrPayload]);

  const progress = Math.min(100, Math.max(0, (secondsLeft / qr.ttlSeconds) * 100));

  const copyPayload = async () => {
    try {
      await navigator.clipboard.writeText(qr.qrPayload);
      setCopied(true);
      toast.info('Đã sao chép QR Payload', 'Dùng để kiểm tra nhanh tại Quầy Thủ thư.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="max-w-md mx-auto">
      {/* Apple Wallet Pass style card */}
      <div className="rounded-[26px] overflow-hidden shadow-2xl border border-white/15 bg-gradient-to-br from-[#0B1F4D] via-[#0F3585] to-[#29266B] text-white">
        {/* Top strip */}
        <div className="px-6 pt-5 pb-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-[#64D2FF]" />
            </div>
            <div>
              <div className="text-[14px] font-bold tracking-tight">LIBHUB PASS</div>
              <div className="text-[11px] text-white/65">Thẻ Thư viện Điện tử</div>
            </div>
          </div>
          <StatusBadge status={qr.cardStatus} />
        </div>

        {/* Holder info */}
        <div className="px-6 py-4 grid grid-cols-2 gap-3 text-[13px]">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-white/60">Bạn đọc</div>
            <div className="font-semibold text-[15px] mt-0.5 truncate">{qr.studentName}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-white/60">Số thẻ</div>
            <div className="font-mono font-semibold text-[14px] mt-0.5 tabular-nums">
              {qr.cardNumber}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wider text-white/60">Mã định danh</div>
            <div className="font-mono text-white/90 mt-0.5 tabular-nums">{qr.studentCode}</div>
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-white/60">Hạn thẻ</div>
            <div className="text-white/90 mt-0.5 tabular-nums">{formatDate(qr.expiryDate)}</div>
          </div>
        </div>

        {/* QR White Well */}
        <div className="mx-6 mb-5 rounded-[20px] bg-white text-[#1C1C1E] p-5 flex flex-col items-center gap-3.5 shadow-inner">
          <div className="p-2 rounded-2xl bg-white">
            <QRCodeSVG value={qr.qrPayload} size={196} level="M" includeMargin={false} />
          </div>

          {/* Countdown bar */}
          <div className="w-full space-y-1.5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#636366] font-medium">Token HMAC động (QT09)</span>
              <span
                className={`font-semibold tabular-nums ${
                  secondsLeft <= 10 ? 'text-[#FF3B30]' : 'text-[#007AFF]'
                }`}
              >
                Còn {secondsLeft}s
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-black/8 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                  secondsLeft <= 10 ? 'bg-[#FF3B30]' : 'bg-[#007AFF]'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="w-full flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={copyPayload}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#636366] hover:text-[#1C1C1E] cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#34C759]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Đã chép Payload' : 'Sao chép Payload'}
            </button>
            <Button
              size="sm"
              variant="tinted"
              onClick={onRefresh}
              loading={isFetching}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Làm mới ngay
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
