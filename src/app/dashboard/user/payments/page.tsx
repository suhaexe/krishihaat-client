'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { Payment } from '@/types';

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; payments: Payment[] }>('/api/payments/my', { auth: true })
      .then((res) => {
        if (active) setPayments(res.payments || []);
      })
      .catch(() => {
        if (active) setPayments([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C46018]">
          <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
          Payments
        </div>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#141717] sm:text-3xl">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-[#4A5555]">
          Review all your harvest pre-order payment transactions and statuses.
        </p>
      </div>

      {loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-3xl border border-dashed border-[#E3B877]/60 bg-[#FFF8EA]/70" />
      ) : payments.length === 0 ? (
        <p className="mt-6 rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-10 text-center text-sm text-[#4A5555]">
          No payment transactions yet.
        </p>
      ) : (
        <>
          {/* Mobile stacked cards — zero horizontal scroll */}
          <div className="mt-6 flex flex-col gap-3 md:hidden">
            {payments.map((p) => (
              <div
                key={p._id}
                className="rounded-2xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-4 shadow-[0_6px_20px_-14px_rgba(27,94,99,0.16)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-[#141717]">{p.cropName}</h2>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-[#4A5555]">
                      {p.tranId}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono text-sm font-bold text-[#141717]">
                    ৳{p.amount.toLocaleString('en-US')}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#E3B877]/50 pt-3">
                  <StatusBadge status={p.status} />
                  <div className="flex items-center gap-2 text-xs text-[#4A5555]">
                    <span>{p.cardType || '—'}</span>
                    <span aria-hidden="true">•</span>
                    <span>{new Date(p.createdAt).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop / tablet table */}
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] shadow-[0_8px_24px_-14px_rgba(27,94,99,0.12)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-dashed border-[#E3B877]/70 bg-[#EAF2F2]/70 text-xs font-bold uppercase tracking-wider text-[#1B5E63]">
                  <tr>
                    <th className="px-4 py-3.5">Transaction ID</th>
                    <th className="px-4 py-3.5">Crop</th>
                    <th className="px-4 py-3.5">Method</th>
                    <th className="px-4 py-3.5">Amount</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
                  {payments.map((p) => (
                    <tr key={p._id} className="transition hover:bg-[#FFF8EA]/60">
                      <td className="px-4 py-3.5 font-mono text-xs text-[#4A5555]">{p.tranId}</td>
                      <td className="px-4 py-3.5 font-semibold text-[#141717]">{p.cropName}</td>
                      <td className="px-4 py-3.5 text-[#4A5555]">{p.cardType || '—'}</td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#141717]">
                        ৳{p.amount.toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#4A5555]">
                        {new Date(p.createdAt).toLocaleDateString('en-GB')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}