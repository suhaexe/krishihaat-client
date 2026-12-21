'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Leaf, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'operator'
        ? '/dashboard/operator'
        : '/dashboard/user';

  const navLinks = [
    { href: '/', label: t.home },
    { href: '/batches', label: t.batches },
    { href: '/ai-assistant', label: t.aiAssistant },
    { href: '/about', label: t.about },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E2DC] bg-[#FCFCFA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-[#1A1A1A]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1B5E63] text-white">
            <Leaf className="h-4 w-4" />
          </span>
          <span className="font-sans text-[17px] font-semibold tracking-tight">
            {t.brand}
          </span>
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-6 lg:flex xl:ml-20 xl:gap-7">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative whitespace-nowrap py-1 font-sans text-sm font-medium transition ${
                  active
                    ? 'text-[#C46018]'
                    : 'text-[#525252] hover:text-[#1A1A1A]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#E07A2F]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E2DC] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#1A1A1A] transition hover:border-[#1B5E63] hover:text-[#1B5E63]"
          >
            <Globe className="h-3.5 w-3.5 text-[#1B5E63]" />
            <span>{lang === 'en' ? 'বাং' : 'EN'}</span>
          </button>

          {loading ? (
            <div className="h-8 w-24 animate-pulse rounded-md bg-[#EAE7E1]" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 rounded-md border border-[#E6E2DC] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#1A1A1A] transition hover:border-[#1B5E63]"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#1B5E63] text-[10px] font-semibold text-white">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{user.name}</span>
              </Link>

              <button
                type="button"
                onClick={logout}
                title={t.logout}
                aria-label={t.logout}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E6E2DC] bg-white text-[#525252] transition hover:border-[#C46018] hover:text-[#C46018]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-md px-3 py-1.5 font-sans text-sm font-medium text-[#1A1A1A] transition hover:text-[#1B5E63]"
              >
                {t.login}
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#E07A2F] px-3.5 py-1.5 font-sans text-sm font-medium text-white transition hover:bg-[#C46018]"
              >
                {t.register}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#E6E2DC] bg-white text-[#1A1A1A] lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6E2DC] bg-[#FCFCFA] px-5 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`font-sans text-sm font-medium ${
                  isActive(link.href) ? 'text-[#C46018]' : 'text-[#1A1A1A]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6E2DC] pt-4">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E2DC] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#1A1A1A]"
            >
              <Globe className="h-3.5 w-3.5 text-[#1B5E63]" />
              {lang === 'en' ? 'বাং' : 'EN'}
            </button>

            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md bg-[#1B5E63] px-3.5 py-1.5 font-sans text-xs font-medium text-white"
                >
                  {t.dashboard}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="rounded-md border border-[#E6E2DC] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#C46018]"
                >
                  {t.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md border border-[#E6E2DC] bg-white px-3 py-1.5 font-sans text-xs font-medium text-[#1A1A1A]"
                >
                  {t.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md bg-[#E07A2F] px-3.5 py-1.5 font-sans text-xs font-medium text-white"
                >
                  {t.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}