'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import type { Order } from '@/types';

function SuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tranId') || '';
  const status = searchParams.get('status');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!tranId) return;
    apiFetch<{ success: boolean; order: Order }>(
      `/api/orders/by-tran/${encodeURIComponent(tranId)}`,
      { auth: true }
    )
      .then((res) => setOrder(res.order))
      .catch(() => {});
  }, [tranId]);

  const isRefundPending = status === 'refund_pending' || order?.paymentStatus === 'refund_pending';
  // Only the saved order can say the payment went through
  const isPending = !isRefundPending && order?.paymentStatus !== 'paid';
  const isWarning = isRefundPending || isPending;

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
          isWarning ? 'bg-amber-100 text-amber-700' : 'bg-lime-100 text-[var(--leaf-dark)]'
        }`}
      >
        {isWarning ? <AlertTriangle className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-[var(--soil)]">
        {isRefundPending ? 'Order Not Filled: Refund Pending' : isPending ? 'Checking Your Payment' : 'Pre-Order Confirmed!'}
      </h1>
      <p className="mt-2 text-sm text-[var(--soil-muted)]">
        {isRefundPending
          ? 'This batch sold out or closed before your payment arrived. Your payment is recorded for a refund.'
          : isPending
            ? 'We have not confirmed this payment yet. Please check My Orders before paying again.'
            : 'Your payment has been validated with SSLCommerz and your harvest kg is reserved.'}
      </p>

      {order && (
        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--clay-soft)] p-5 text-left text-sm">
          <p><span className="font-semibold">Batch:</span> {order.batchTitle}</p>
          <p className="mt-1"><span className="font-semibold">Quantity:</span> {order.quantityKg} kg</p>
          <p className="mt-1"><span className="font-semibold">Amount:</span> ৳{order.totalAmount}</p>
          <p className="mt-1 font-mono text-xs text-[var(--soil-muted)]">Tran ID: {order.tranId}</p>
        </div>
      )}

      <Link
        href="/dashboard/user/orders"
        className="mt-8 inline-block rounded-lg bg-[var(--soil)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--leaf-dark)]"
      >
        Go to My Orders
      </Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading receipt...</div>}>
      <SuccessContent />
    </Suspense>
  );
}