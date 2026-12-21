'use client';

import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '@/lib/api';
import { StatsCard } from '@/components/dashboard/StatsCard';

interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: { category: string; revenue: number; orders: number }[];
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; stats: AdminStats }>('/api/admin/stats', { auth: true })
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
          Overview
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
          Platform Analytics
        </h1>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard label="Total Users" value={stats?.totalUsers ?? '—'} />
        <StatsCard
          label="Total Operators"
          value={stats?.totalOperators ?? '—'}
          sub={stats ? `${stats.pendingOperators} waiting for verification` : ''}
        />
        <StatsCard label="Total Batches" value={stats?.totalBatches ?? '—'} />
        <StatsCard
          label="Total Revenue"
          value={stats ? `৳${stats.totalRevenue.toLocaleString('en-US')}` : '—'}
        />
      </div>

      <div className="mt-8 rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] p-6 shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#124246]">
            Revenue by Crop Category (BDT)
          </h2>
          <span className="rounded-full bg-[#EAF2F2] px-3 py-1 text-xs font-semibold text-[#1B5E63]">
            Paid orders only
          </span>
        </div>

        <div className="mt-6 h-80 w-full">
          {stats && stats.revenueByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.revenueByCategory}>
                <CartesianGrid strokeDasharray="4 4" stroke="#E6DFD2" />
                <XAxis dataKey="category" stroke="#525859" fontSize={12} />
                <YAxis stroke="#525859" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFDF8',
                    border: '1px solid rgba(227,184,119,0.8)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" fill="#1B5E63" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-[#E3B877]/60 bg-[#FFF8EA]/50 text-sm text-[#525859]">
              No revenue data yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}