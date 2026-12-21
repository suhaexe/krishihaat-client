'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { Batch } from '@/types';

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    let active = true;
    const qs = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
    apiFetch<{ success: boolean; batches: Batch[] }>(`/api/admin/batches${qs}`, { auth: true })
      .then((res) => {
        if (active) setBatches(res.batches || []);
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
            Supply
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
            All Harvest Batches
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'open', 'dispatched', 'delivered', 'cancelled'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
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
        {batches.map((b) => (
          <div
            key={b._id}
            className="rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-4 shadow-[0_8px_20px_-18px_rgba(150,90,30,0.4)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold leading-snug text-[#1A1A1A]">{b.title}</p>
                <p className="mt-0.5 text-xs text-[#525859]">
                  {b.cropName} · {b.farmName}
                </p>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#E3B877]/50 pt-3 text-xs text-[#3D5254] tabular-nums">
              <span className="font-semibold text-[#124246]">
                {b.totalKg - b.availableKg} / {b.totalKg} kg sold
              </span>
              <span className="text-[#525859]">
                {new Date(b.harvestDate).toLocaleDateString('en-GB')}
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
              <th className="px-5 py-3.5">Batch</th>
              <th className="px-5 py-3.5">Farm</th>
              <th className="px-5 py-3.5">Crop</th>
              <th className="px-5 py-3.5">Sold / Total</th>
              <th className="px-5 py-3.5">Harvest Date</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
            {batches.map((b) => (
              <tr key={b._id} className="transition-colors hover:bg-[#FFF8EA]/40">
                <td className="px-5 py-3.5 font-semibold text-[#1A1A1A]">{b.title}</td>
                <td className="px-5 py-3.5 text-[#525859]">{b.farmName}</td>
                <td className="px-5 py-3.5 text-[#3D5254]">{b.cropName}</td>
                <td className="px-5 py-3.5 font-medium text-[#124246] tabular-nums">
                  {b.totalKg - b.availableKg} / {b.totalKg} kg
                </td>
                <td className="px-5 py-3.5 text-xs text-[#525859]">
                  {new Date(b.harvestDate).toLocaleDateString('en-GB')}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={b.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}