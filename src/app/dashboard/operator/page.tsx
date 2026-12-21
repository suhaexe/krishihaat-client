'use client';

import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { StatsCard } from '@/components/dashboard/StatsCard';

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
}

export default function OperatorOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<OperatorStats | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; stats: OperatorStats }>('/api/operator/stats', { auth: true })
      .then((res) => {
        if (active) setStats(res.stats);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div>
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
          <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
          Cooperative
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
          Operator Overview
        </h1>
      </div>

      {user && !user.isVerified && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-dashed border-[#E3B877] bg-[#FFF8EA] p-4 text-sm text-[#6E4412]">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C46018]" />
          <p className="font-medium">
            Your account is waiting for admin verification. You can create batches after you are verified.
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total Batches" value={stats?.totalBatches ?? '—'} />
        <StatsCard label="Open Batches" value={stats?.openBatches ?? '—'} />
        <StatsCard
          label="Total Kg Sold"
          value={stats ? `${stats.totalKgSold.toLocaleString('en-US')} kg` : '—'}
        />
        <StatsCard
          label="Total Revenue"
          value={stats ? `৳${stats.totalRevenue.toLocaleString('en-US')}` : '—'}
        />
      </div>
    </div>
  );
}