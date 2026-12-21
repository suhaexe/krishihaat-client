'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import type { User } from '@/types';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const qs = roleFilter === 'all' ? '' : `?role=${roleFilter}`;
    apiFetch<{ success: boolean; users: User[] }>(`/api/admin/users${qs}`, { auth: true })
      .then((res) => {
        if (active) setUsers(res.users || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [roleFilter, reloadKey]);

  const toggleVerify = async (u: User) => {
    try {
      await apiFetch(`/api/admin/users/${u._id}/verify`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ isVerified: !u.isVerified }),
      });
      toast.success(u.isVerified ? 'Operator unverified' : 'Operator verified');
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            Accounts
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
            Manage Users
          </h1>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'user', 'operator', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                roleFilter === r
                  ? 'bg-[#1B5E63] text-white shadow-sm'
                  : 'border border-[#E3B877]/65 bg-[#FFFDF8] text-[#525859] hover:border-[#1B5E63] hover:text-[#124246]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile cards (zero horizontal scroll) */}
      <div className="mt-6 space-y-3 md:hidden">
        {users.map((u) => (
          <div
            key={u._id}
            className="rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-4 shadow-[0_8px_20px_-18px_rgba(150,90,30,0.4)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold text-[#1A1A1A]">{u.name}</p>
                <p className="mt-0.5 truncate text-xs text-[#525859]">{u.email}</p>
              </div>
              <span className="shrink-0 rounded-full bg-[#FDF2E9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#C46018]">
                {u.role}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-[#E3B877]/50 pt-3 text-xs">
              <span className="text-[#525859]">District: {u.district || '—'}</span>
              {u.role === 'operator' && (
                <button
                  type="button"
                  onClick={() => toggleVerify(u)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    u.isVerified
                      ? 'border border-[#B9382C]/35 bg-[#FDECE9]/80 text-[#B9382C]'
                      : 'bg-[#1B5E63] text-white'
                  }`}
                >
                  {u.isVerified ? 'Unverify' : 'Verify Operator'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop/tablet table */}
      <div className="mt-6 hidden overflow-hidden rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-dashed border-[#E3B877]/65 bg-[#FFF8EA]/80 text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63]">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">District</th>
              <th className="px-5 py-3.5">Operator Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
            {users.map((u) => (
              <tr key={u._id} className="transition-colors hover:bg-[#FFF8EA]/40">
                <td className="px-5 py-3.5 font-semibold text-[#1A1A1A]">{u.name}</td>
                <td className="px-5 py-3.5 text-[#525859]">{u.email}</td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-[#FDF2E9] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#C46018]">
                    {u.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-[#3D5254]">{u.district || '—'}</td>
                <td className="px-5 py-3.5">
                  {u.role === 'operator' ? (
                    <button
                      type="button"
                      onClick={() => toggleVerify(u)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        u.isVerified
                          ? 'border border-[#B9382C]/35 bg-[#FDECE9]/80 text-[#B9382C] hover:bg-[#FDECE9]'
                          : 'bg-[#1B5E63] text-white shadow-sm hover:bg-[#124246]'
                      }`}
                    >
                      {u.isVerified ? 'Unverify' : 'Verify Operator'}
                    </button>
                  ) : (
                    <span className="text-xs text-[#787F80]">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}