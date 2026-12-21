'use client';

import { useEffect, useState } from 'react';
import { FileDown, Star, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { downloadOrderInvoice } from '@/lib/invoicePdf';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { Order } from '@/types';

const statuses = ['all', 'confirmed', 'dispatched', 'delivered', 'cancelled', 'failed', 'pending'];

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    let active = true;
    const qs = filter === 'all' ? '' : `?status=${filter}`;
    apiFetch<{ success: boolean; orders: Order[] }>(`/api/orders/my${qs}`, { auth: true })
      .then((res) => {
        if (active) setOrders(res.orders || []);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filter, reloadKey]);

  const handleFilterChange = (nextStatus: string) => {
    setLoading(true);
    setFilter(nextStatus);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOrder) return;
    try {
      await apiFetch(`/api/orders/${reviewOrder._id}/review`, {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ rating, comment }),
      });
      toast.success('Review submitted!');
      setReviewOrder(null);
      setComment('');
      setRating(5);
      setLoading(true);
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C46018]">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            Orders
          </div>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#141717] sm:text-3xl">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-[#4A5555]">
            Download invoices for paid pre-orders or rate delivered harvests.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {statuses.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleFilterChange(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === s
                  ? 'bg-[#1B5E63] text-white shadow-sm'
                  : 'border border-dashed border-[#E3B877]/80 bg-[#FFFDF8] text-[#1B5E63] hover:bg-[#EAF2F2]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-3xl border border-dashed border-[#E3B877]/60 bg-[#FFF8EA]/70" />
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-10 text-center text-sm text-[#4A5555]">
          No orders found for this filter.
        </div>
      ) : (
        <>
          {/* Mobile stacked cards — zero horizontal scroll */}
          <div className="mt-6 flex flex-col gap-3 md:hidden">
            {orders.map((order) => (
              <div
                key={order._id}
                className="rounded-2xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-4 shadow-[0_6px_20px_-14px_rgba(27,94,99,0.16)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-[#141717]">
                      {order.batchTitle}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-[#4A5555]">{order.farmName}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono text-sm font-bold text-[#141717]">
                      ৳{order.totalAmount.toLocaleString('en-US')}
                    </div>
                    <div className="font-mono text-xs text-[#4A5555]">{order.quantityKg} kg</div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-[#E3B877]/50 pt-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-[#6B7676]">
                      Order:
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-[#6B7676]">
                      Pay:
                    </span>
                    <StatusBadge status={order.paymentStatus} />
                  </div>
                </div>

                {(order.paymentStatus === 'paid' ||
                  (order.status === 'delivered' && !order.review) ||
                  order.review) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-[#E3B877]/50 pt-3">
                    {order.paymentStatus === 'paid' && (
                      <button
                        type="button"
                        onClick={() => downloadOrderInvoice(order)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#1B5E63]/25 bg-[#EAF2F2]/70 px-3 py-1.5 text-xs font-semibold text-[#1B5E63] transition hover:bg-[#1B5E63] hover:text-white"
                      >
                        <FileDown className="h-3.5 w-3.5" /> Invoice PDF
                      </button>
                    )}
                    {order.status === 'delivered' && !order.review && (
                      <button
                        type="button"
                        onClick={() => setReviewOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#E07A2F] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C46018]"
                      >
                        <Star className="h-3.5 w-3.5" /> Rate Harvest
                      </button>
                    )}
                    {order.review && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF8EA] px-2.5 py-1 text-xs font-bold text-[#C46018] ring-1 ring-[#E3B877]/70">
                        <Star className="h-3.5 w-3.5 fill-[#E07A2F] text-[#E07A2F]" />
                        {order.review.rating}/5
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop / tablet table */}
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] shadow-[0_8px_24px_-14px_rgba(27,94,99,0.12)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-dashed border-[#E3B877]/70 bg-[#EAF2F2]/70 text-xs font-bold uppercase tracking-wider text-[#1B5E63]">
                  <tr>
                    <th className="px-4 py-3.5">Batch</th>
                    <th className="px-4 py-3.5">Farm</th>
                    <th className="px-4 py-3.5">Qty</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Order</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
                  {orders.map((order) => (
                    <tr key={order._id} className="transition hover:bg-[#FFF8EA]/60">
                      <td className="px-4 py-3.5 font-semibold text-[#141717]">
                        {order.batchTitle}
                      </td>
                      <td className="px-4 py-3.5 text-[#4A5555]">{order.farmName}</td>
                      <td className="px-4 py-3.5 font-mono text-[#141717]">
                        {order.quantityKg} kg
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#141717]">
                        ৳{order.totalAmount.toLocaleString('en-US')}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          {order.paymentStatus === 'paid' && (
                            <button
                              type="button"
                              onClick={() => downloadOrderInvoice(order)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#1B5E63]/25 bg-[#EAF2F2]/70 px-3 py-1 text-xs font-semibold text-[#1B5E63] transition hover:bg-[#1B5E63] hover:text-white"
                            >
                              <FileDown className="h-3.5 w-3.5" /> PDF
                            </button>
                          )}
                          {order.status === 'delivered' && !order.review && (
                            <button
                              type="button"
                              onClick={() => setReviewOrder(order)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#E07A2F] px-3 py-1 text-xs font-semibold text-white transition hover:bg-[#C46018]"
                            >
                              <Star className="h-3.5 w-3.5" /> Rate
                            </button>
                          )}
                          {order.review && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FFF8EA] px-2.5 py-0.5 text-xs font-bold text-[#C46018] ring-1 ring-[#E3B877]/70">
                              <Star className="h-3.5 w-3.5 fill-[#E07A2F] text-[#E07A2F]" />
                              {order.review.rating}/5
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#124246]/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleReviewSubmit}
            className="w-full max-w-md rounded-3xl border border-dashed border-[#E3B877]/90 bg-[#FFFDF8] p-6 shadow-[0_24px_60px_-20px_rgba(18,66,70,0.35)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#C46018]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E07A2F]" />
                  Harvest Review
                </div>
                <h3 className="mt-1 text-lg font-extrabold text-[#141717]">
                  Rate {reviewOrder.batchTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                aria-label="Close review modal"
                className="rounded-full p-1.5 text-[#4A5555] transition hover:bg-[#EAF2F2] hover:text-[#1B5E63]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-bold transition ${
                    n <= rating
                      ? 'border-[#E07A2F] bg-[#FDF2E9] text-[#C46018]'
                      : 'border-dashed border-[#E3B877]/80 bg-white text-[#4A5555] hover:bg-[#FFF8EA]'
                  }`}
                >
                  {n}★
                </button>
              ))}
            </div>

            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how fresh the harvest was..."
              className="mt-4 w-full rounded-2xl border border-[#E3B877]/80 bg-white p-3.5 text-sm text-[#141717] placeholder:text-[#7E8989] focus:border-[#1B5E63] focus:outline-none focus:ring-2 focus:ring-[#1B5E63]/15"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-full border border-dashed border-[#E3B877]/90 bg-white px-4 py-2 text-sm font-semibold text-[#1B5E63] transition hover:bg-[#EAF2F2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#E07A2F] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C46018]"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}