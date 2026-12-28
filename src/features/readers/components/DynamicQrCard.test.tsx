import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DynamicQrCard } from '@/features/readers/components/DynamicQrCard';

describe('DynamicQrCard', () => {
  it('displays dynamic QR pass details, countdown, and triggers refresh', () => {
    const onRefresh = vi.fn();
    render(
      <DynamicQrCard
        qr={{
          qrPayload: 'LIB20260001.1795924800.a8f92c1b.9f8e7d6c5b4a',
          cardNumber: 'LIB20260001',
          studentName: 'Trần Hoàng Phúc',
          studentCode: '0024410001',
          cardStatus: 'Active',
          expiryDate: new Date(Date.now() + 86_400_000 * 100).toISOString(),
          expiresAt: new Date(Date.now() + 45_000).toISOString(),
          ttlSeconds: 60,
        }}
        onRefresh={onRefresh}
        isFetching={false}
      />
    );

    expect(screen.getByText('Trần Hoàng Phúc')).toBeInTheDocument();
    expect(screen.getByText('LIB20260001')).toBeInTheDocument();
    expect(screen.getByText(/Token HMAC động/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Làm mới ngay/i }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
