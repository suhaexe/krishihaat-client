'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { ConfirmModal } from '@/components/dashboard/ConfirmModal';
import type { Batch } from '@/types';

export default function MyBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const [confirmState, setConfirmState] = useState<{
    action: 'delete' | 'cancel';
    batch: Batch;
  } | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; batches: Batch[] }>('/api/batches/operator/my', { auth: true })
      .then((res) => {
        if (active) setBatches(res.batches || []);
      })
      .catch(() => {
        if (active) setBatches([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const reload = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  const changeStatus = async (batchId: string, status: 'dispatched' | 'delivered' | 'cancelled') => {
    try {
      await apiFetch(`/api/batches/${batchId}/status`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(`Batch marked as ${status}`);
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const deleteBatch = async (batchId: string) => {
    try {
      await apiFetch(`/api/batches/${batchId}`, {
        method: 'DELETE',
        auth: true,
      });
      toast.success('Batch deleted');
      reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const renderActions = (b: Batch) => (
    <div className="flex flex-wrap gap-1.5">
      <Link
        href={`/dashboard/operator/my-batches/${b._id}`}
        className="rounded-full border border-[#E3B877]/70 bg-white px-3 py-1 text-xs font-semibold text-[#124246] transition-colors hover:border-[#1B5E63] hover:bg-[#EAF2F2]"
      >
        Orders
      </Link>
      {b.status === 'open' && (
        <>
          <button
            type="button"
            onClick={() => changeStatus(b._id, 'dispatched')}
            className="rounded-full bg-[#E07A2F] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#C46018]"
          >
            Dispatch
          </button>
          <button
            type="button"
            onClick={() => setConfirmState({ action: 'cancel', batch: b })}
            className="rounded-full border border-[#B9382C]/40 bg-[#FDECE9]/80 px-3 py-1 text-xs font-semibold text-[#B9382C] transition-colors hover:bg-[#FDECE9]"
          >
            Cancel
          </button>
          {b.availableKg === b.totalKg && (
            <button
              type="button"
              onClick={() => setConfirmState({ action: 'delete', batch: b })}
              className="rounded-full border border-[#B9382C]/35 bg-white px-3 py-1 text-xs font-semibold text-[#B9382C] transition-colors hover:bg-[#FDECE9]"
            >
              Delete
            </button>
          )}
        </>
      )}
      {b.status === 'dispatched' && (
        <button
          type="button"
          onClick={() => changeStatus(b._id, 'delivered')}
          className="rounded-full bg-[#1B5E63] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#124246]"
        >
          Mark Delivered
        </button>
      )}
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            Supply
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
            My Harvest Batches
          </h1>
        </div>
        <Link
          href="/dashboard/operator/add-batch"
          className="rounded-full bg-[#E07A2F] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018]"
        >
          + Add Batch
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-3xl border border-[#E3B877]/45 bg-[#F5EFE2]/70" />
      ) : batches.length === 0 ? (
        <p className="mt-6 rounded-3xl border-2 border-dashed border-[#E3B877]/70 bg-[#FFFDF8] p-10 text-center text-sm text-[#525859]">
          You have not posted any harvest batches yet.
        </p>
      ) : (
        <>
          {/* Mobile cards (zero horizontal scroll) */}
          <div className="mt-6 space-y-3 md:hidden">
            {batches.map((b) => (
              <div
                key={b._id}
                className="rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-4 shadow-[0_8px_20px_-18px_rgba(150,90,30,0.4)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold leading-snug text-[#1A1A1A]">{b.title}</p>
                    <p className="mt-0.5 text-xs text-[#525859]">{b.cropName}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-[#3D5254] tabular-nums">
                  <span className="font-semibold text-[#124246]">
                    {b.totalKg - b.availableKg} / {b.totalKg} kg sold
                  </span>
                  <span className="font-bold text-[#124246]">৳{b.pricePerKg}/kg</span>
                </div>

                <div className="mt-3.5 border-t border-dashed border-[#E3B877]/50 pt-3">
                  {renderActions(b)}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop/tablet table */}
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-dashed border-[#E3B877]/65 bg-[#FFF8EA]/80 text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63]">
                <tr>
                  <th className="px-5 py-3.5">Title</th>
                  <th className="px-5 py-3.5">Crop</th>
                  <th className="px-5 py-3.5">Sold / Total</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
                {batches.map((b) => (
                  <tr key={b._id} className="transition-colors hover:bg-[#FFF8EA]/40">
                    <td className="px-5 py-3.5 font-semibold text-[#1A1A1A]">{b.title}</td>
                    <td className="px-5 py-3.5 text-[#525859]">{b.cropName}</td>
                    <td className="px-5 py-3.5 font-medium text-[#124246] tabular-nums">
                      {b.totalKg - b.availableKg} / {b.totalKg} kg
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#124246] tabular-nums">
                      ৳{b.pricePerKg}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-5 py-3.5">{renderActions(b)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        danger
        title={
          confirmState?.action === 'cancel' ? 'Cancel Harvest Batch?' : 'Delete Harvest Batch?'
        }
        message={
          confirmState?.action === 'cancel'
            ? 'Cancelling this batch will mark all confirmed paid orders as Refund Pending. This cannot be undone.'
            : 'This batch will be permanently deleted.'
        }
        confirmLabel={confirmState?.action === 'cancel' ? 'Yes, Cancel Batch' : 'Yes, Delete'}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => {
          if (!confirmState) return;
          if (confirmState.action === 'cancel') changeStatus(confirmState.batch._id, 'cancelled');
          else deleteBatch(confirmState.batch._id);
          setConfirmState(null);
        }}
      />
    </div>
  );
}