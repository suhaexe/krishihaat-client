'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { StatsCard } from '@/components/dashboard/StatsCard';

interface UserStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

export default function UserOverviewPage() {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; stats: UserStats }>('/api/user/stats', { auth: true })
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
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C46018]">
          <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
          Buyer
        </div>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#141717] sm:text-3xl">
          Buyer Overview
        </h1>
        <p className="mt-1 text-sm text-[#4A5555]">
          Track your active harvest pre-orders, total weight purchased, and spending.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          label="Total Orders"
          value={stats ? stats.totalOrders.toLocaleString('en-US') : '—'}
        />
        <StatsCard
          label="Active Orders"
          value={stats ? stats.activeOrders.toLocaleString('en-US') : '—'}
          sub="Confirmed + Dispatched"
        />
        <StatsCard
          label="Total Kg Purchased"
          value={stats ? `${stats.totalKgPurchased.toLocaleString('en-US')} kg` : '—'}
        />
        <StatsCard
          label="Total Spent"
          value={stats ? `৳${stats.totalSpent.toLocaleString('en-US')}` : '—'}
        />
      </div>
    </div>
  );
}