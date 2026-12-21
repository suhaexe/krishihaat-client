'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CreditCard,
  Home,
  LayoutDashboard,
  Leaf,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShoppingBag,
  Sprout,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    const expectedBase =
      user.role === 'admin'
        ? '/dashboard/admin'
        : user.role === 'operator'
          ? '/dashboard/operator'
          : '/dashboard/user';

    const isSharedProfile = pathname.startsWith('/dashboard/profile');
    if (!isSharedProfile && !pathname.startsWith(expectedBase)) {
      router.replace(expectedBase);
    }
  }, [user, loading, pathname, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF8EA]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E3B877]/45 border-t-[#1B5E63]" />
      </div>
    );
  }

  const menuByRole = {
    user: [
      { href: '/dashboard/user', label: 'Overview', icon: LayoutDashboard },
      { href: '/dashboard/user/orders', label: 'My Orders', icon: ShoppingBag },
      { href: '/dashboard/user/payments', label: 'Payment History', icon: CreditCard },
    ],
    operator: [
      { href: '/dashboard/operator', label: 'Overview', icon: LayoutDashboard },
      { href: '/dashboard/operator/add-batch', label: 'Add Batch', icon: PlusCircle },
      { href: '/dashboard/operator/my-batches', label: 'My Batches', icon: Package },
    ],
    admin: [
      { href: '/dashboard/admin', label: 'Analytics', icon: LayoutDashboard },
      { href: '/dashboard/admin/crops', label: 'Manage Crops', icon: Sprout },
      { href: '/dashboard/admin/users', label: 'Manage Users', icon: Users },
      { href: '/dashboard/admin/batches', label: 'All Batches', icon: Package },
      { href: '/dashboard/admin/transactions', label: 'Transactions', icon: CreditCard },
    ],
  };

  const links = [
    ...menuByRole[user.role],
    { href: '/dashboard/profile', label: 'Profile', icon: UserIcon },
  ];

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    router.push('/');
  };

  return (
    <div className="flex min-h-screen bg-[#FCFCFA] text-[#1A1A1A]">
      {/* Mobile drawer backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-[#124246]/25 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-dashed border-[#E3B877]/75 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'linear-gradient(180deg, #E7F0F0 0%, #DFECEC 100%)',
        }}
      >
        <div className="flex h-16 items-center justify-between border-b border-dashed border-[#1B5E63]/15 px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#124246] transition-opacity hover:opacity-85"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1B5E63] text-white shadow-sm">
              <Leaf className="h-4 w-4" />
            </span>
            KrishiHaat
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#124246] hover:bg-white/60 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-4">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#1B5E63] font-semibold text-white shadow-sm'
                    : 'text-[#3D5254] hover:bg-[#FFFDF8]/75 hover:text-[#124246]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1.5 border-t border-dashed border-[#1B5E63]/15 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-[#3D5254] transition-colors hover:bg-[#FFFDF8]/75 hover:text-[#124246]"
          >
            <Home className="h-4 w-4 shrink-0" /> Back to Home
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-[#B9382C] transition-colors hover:bg-[#FDECE9]/85"
          >
            <LogOut className="h-4 w-4 shrink-0" /> Logout
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-dashed border-[#E3B877]/65 bg-[#FFFDF8]/95 px-4 backdrop-blur-sm sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-[#E3B877]/65 bg-white p-2 text-[#124246] hover:bg-[#EAF2F2] lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C46018] lg:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            <span>{user.role} Workspace</span>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold leading-tight text-[#1A1A1A]">{user.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1B5E63]">
                {user.role}
              </p>
            </div>
            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="h-9 w-9 rounded-full border-2 border-[#E3B877]/70 object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FDF2E9] bg-[#1B5E63] text-xs font-bold text-white shadow-sm">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}