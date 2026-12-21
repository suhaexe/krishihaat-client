'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { Payment } from '@/types';

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    let active = true;
    const qs = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
    apiFetch<{ success: boolean; payments: Payment[]; totalValidRevenue: number }>(
      `/api/admin/payments${qs}`,
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        setPayments(res.payments || []);
        setTotalValidRevenue(res.totalValidRevenue || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [statusFilter]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            Payments
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
            Transactions
          </h1>
          <p className="mt-1.5 inline-flex items-center rounded-full bg-[#EAF2F2] px-3 py-1 text-xs font-semibold text-[#1B5E63] tabular-nums">
            Total Valid Revenue: ৳{totalValidRevenue.toLocaleString('en-US')}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'VALID', 'FAILED', 'CANCELLED'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === s
                  ? 'bg-[#1B5E63] text-white shadow-sm'
                  : 'border border-[#E3B877]/65 bg-[#FFFDF8] text-[#525859] hover:border-[#1B5E63] hover:text-[#124246]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile cards (zero horizontal scroll) */}
      <div className="mt-6 space-y-3 md:hidden">
        {payments.map((p) => (
          <div
            key={p._id}
            className="rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-4 shadow-[0_8px_20px_-18px_rgba(150,90,30,0.4)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold text-[#124246]">
                  {p.tranId}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#1A1A1A]">{p.cropName}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>

            <div className="mt-3 space-y-1 text-xs text-[#525859]">
              <p className="truncate">
                <span className="font-semibold text-[#3D5254]">Buyer:</span> {p.buyerEmail}
              </p>
              <p className="truncate">
                <span className="font-semibold text-[#3D5254]">Operator:</span>{' '}
                {p.operatorEmail}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#E3B877]/50 pt-3">
              <span className="text-xs text-[#525859]">{p.cardType || '—'}</span>
              <span className="text-sm font-bold text-[#124246] tabular-nums">
                ৳{p.amount.toLocaleString('en-US')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop/tablet table */}
      <div className="mt-6 hidden overflow-hidden rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-dashed border-[#E3B877]/65 bg-[#FFF8EA]/80 text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63]">
            <tr>
              <th className="px-5 py-3.5">Transaction ID</th>
              <th className="px-5 py-3.5">Buyer</th>
              <th className="px-5 py-3.5">Operator</th>
              <th className="px-5 py-3.5">Crop</th>
              <th className="px-5 py-3.5">Amount</th>
              <th className="px-5 py-3.5">Method</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
            {payments.map((p) => (
              <tr key={p._id} className="transition-colors hover:bg-[#FFF8EA]/40">
                <td className="px-5 py-3.5 font-mono text-xs text-[#124246]">{p.tranId}</td>
                <td className="px-5 py-3.5 text-xs text-[#525859]">{p.buyerEmail}</td>
                <td className="px-5 py-3.5 text-xs text-[#525859]">{p.operatorEmail}</td>
                <td className="px-5 py-3.5 font-medium text-[#1A1A1A]">{p.cropName}</td>
                <td className="px-5 py-3.5 font-semibold text-[#124246] tabular-nums">
                  ৳{p.amount.toLocaleString('en-US')}
                </td>
                <td className="px-5 py-3.5 text-xs text-[#525859]">{p.cardType || '—'}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}