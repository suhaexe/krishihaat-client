'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { Batch, Order } from '@/types';

interface Summary {
  totalOrders: number;
  totalKgSold: number;
  kgLeft: number;
  revenue: number;
}

export default function BatchOrdersPage() {
  const { id } = useParams<{ id: string }>();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; batch: Batch; orders: Order[]; summary: Summary }>(
      `/api/batches/${id}/orders`,
      { auth: true },
    )
      .then((res) => {
        if (!active) return;
        setBatch(res.batch);
        setOrders(res.orders || []);
        setSummary(res.summary);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="h-48 animate-pulse rounded-3xl border border-[#E3B877]/45 bg-[#F5EFE2]/70" />
    );
  }

  return (
    <div>
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E63] hover:text-[#124246] hover:underline"
      >
        ← Back to My Batches
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
        {batch?.title || 'Batch Orders'}
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total Orders" value={summary?.totalOrders ?? 0} />
        <StatsCard
          label="Total Kg Sold"
          value={`${(summary?.totalKgSold ?? 0).toLocaleString('en-US')} kg`}
        />
        <StatsCard
          label="Kg Left"
          value={`${(summary?.kgLeft ?? 0).toLocaleString('en-US')} kg`}
        />
        <StatsCard
          label="Batch Revenue"
          value={`৳${(summary?.revenue ?? 0).toLocaleString('en-US')}`}
        />
      </div>

      {orders.length === 0 ? (
        <p className="mt-6 rounded-3xl border-2 border-dashed border-[#E3B877]/70 bg-[#FFFDF8] p-10 text-center text-sm text-[#525859]">
          No buyers have pre-ordered from this batch yet.
        </p>
      ) : (
        <>
          {/* Mobile cards (zero horizontal scroll) */}
          <div className="mt-6 space-y-3 md:hidden">
            {orders.map((o) => (
              <div
                key={o._id}
                className="rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-4 shadow-[0_8px_20px_-18px_rgba(150,90,30,0.4)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#1A1A1A]">{o.buyerName}</p>
                    <p className="mt-0.5 font-mono text-xs text-[#525859]">{o.buyerPhone}</p>
                  </div>
                  <span className="shrink-0 font-bold text-[#124246] tabular-nums">
                    ৳{o.totalAmount.toLocaleString('en-US')}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#525859]">
                  {o.deliveryAddress}, {o.deliveryDistrict}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#E3B877]/50 pt-3">
                  <span className="text-xs font-semibold text-[#124246] tabular-nums">
                    {o.quantityKg} kg
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <StatusBadge status={o.status} />
                    <StatusBadge status={o.paymentStatus} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop/tablet table */}
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-dashed border-[#E3B877]/65 bg-[#FFF8EA]/80 text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63]">
                <tr>
                  <th className="px-5 py-3.5">Buyer</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Delivery</th>
                  <th className="px-5 py-3.5">Qty</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
                {orders.map((o) => (
                  <tr key={o._id} className="transition-colors hover:bg-[#FFF8EA]/40">
                    <td className="px-5 py-3.5 font-semibold text-[#1A1A1A]">{o.buyerName}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#525859]">
                      {o.buyerPhone}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#525859]">
                      {o.deliveryAddress}, {o.deliveryDistrict}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#124246] tabular-nums">
                      {o.quantityKg} kg
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#124246] tabular-nums">
                      ৳{o.totalAmount.toLocaleString('en-US')}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}