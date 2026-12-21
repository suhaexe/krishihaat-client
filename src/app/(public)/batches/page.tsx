'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { BANGLADESH_DISTRICTS, CROP_CATEGORIES } from '@/lib/districts';
import type { Batch } from '@/types';
import { BatchCard } from '@/components/batches/BatchCard';

const PAGE_CONTAINER = 'mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10';

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? 'bn-BD' : 'en-US');
}

function BatchesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang } = useLanguage();
  const bn = lang === 'bn';

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const district = searchParams.get('district') || '';
  const sort = searchParams.get('sort') || 'latest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const hasActiveFilters = Boolean(search || category || district || sort !== 'latest');

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    router.push(`/batches?${next.toString()}`);
  };

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams();
    if (search) query.set('search', search);
    if (category) query.set('category', category);
    if (district) query.set('district', district);
    if (sort) query.set('sort', sort);
    query.set('page', String(page));
    query.set('limit', '9');

    apiFetch<{
      success: boolean;
      batches: Batch[];
      total: number;
      totalPages: number;
    }>(`/api/batches?${query.toString()}`)
      .then((res) => {
        if (!active) return;
        setBatches(res.batches || []);
        setTotal(res.total || 0);
        setTotalPages(res.totalPages || 1);
      })
      .catch(() => {
        if (!active) return;
        setBatches([]);
        setTotal(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, district, sort, page]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: '1' });
  };

  const resetAll = () => {
    setSearchInput('');
    router.push('/batches');
  };

  return (
    <div
      className="min-h-[70vh] pb-16 pt-10 sm:pt-12"
      style={{
        background: 'linear-gradient(180deg, #FFF8EA 0%, #FCFCFA 26%, #FCFCFA 100%)',
      }}
    >
      <div className={PAGE_CONTAINER}>
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
              <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
              {bn ? 'সরাসরি খামারের ফসল' : 'Direct farm supply'}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.025em] text-[#1A1A1A] sm:text-4xl">
              {bn ? 'খোলা ফসলের ব্যাচ' : 'Open Harvest Batches'}
            </h1>
          </div>

          <p className="rounded-full border border-[#E3B877]/60 bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-medium text-[#525859] tabular-nums">
            {bn
              ? `${formatNum(total, true)}টি ব্যাচের মধ্যে ${formatNum(batches.length, true)}টি দেখানো হচ্ছে`
              : `Showing ${formatNum(batches.length, false)} of ${formatNum(total, false)} batches`}
          </p>
        </div>

        {/* Filters bar */}
        <div className="mt-7 rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-3.5 shadow-[0_10px_26px_-22px_rgba(150,90,30,0.4)]">
          <div className="grid gap-3 md:grid-cols-12">
            <form onSubmit={handleSearchSubmit} className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787F80]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={bn ? 'ফসল বা ব্যাচ খুঁজুন...' : 'Search batch or crop...'}
                className="w-full rounded-xl border border-[#E6DFD2] bg-white py-2.5 pl-10 pr-3 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63]"
              />
            </form>

            <select
              value={category}
              onChange={(e) => updateParams({ category: e.target.value, page: '1' })}
              aria-label="Filter by category"
              className="rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[#1B5E63] md:col-span-3"
            >
              <option value="">{bn ? 'সব ধরন' : 'All Categories'}</option>
              {CROP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={district}
              onChange={(e) => updateParams({ district: e.target.value, page: '1' })}
              aria-label="Filter by district"
              className="rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[#1B5E63] md:col-span-3"
            >
              <option value="">{bn ? 'সব জেলা' : 'All Districts'}</option>
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value, page: '1' })}
              aria-label="Sort batches"
              className="rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[#1B5E63] md:col-span-2"
            >
              <option value="latest">{bn ? 'সর্বশেষ' : 'Latest'}</option>
              <option value="price-asc">{bn ? 'দাম: কম থেকে বেশি' : 'Price: Low to High'}</option>
              <option value="price-desc">{bn ? 'দাম: বেশি থেকে কম' : 'Price: High to Low'}</option>
              <option value="harvest-soonest">{bn ? 'ফসল: আসন্ন' : 'Harvest: Soonest'}</option>
            </select>
          </div>
        </div>

        {/* Quick category pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-[#787F80]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {bn ? 'ধরন:' : 'Quick filter:'}
          </span>
          <button
            type="button"
            onClick={() => updateParams({ category: '', page: '1' })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              category === ''
                ? 'bg-[#1B5E63] text-white'
                : 'border border-[#E3B877]/60 bg-[#FFFDF8] text-[#525859] hover:border-[#1B5E63] hover:text-[#124246]'
            }`}
          >
            {bn ? 'সব' : 'All'}
          </button>
          {CROP_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updateParams({ category: c, page: '1' })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                category === c
                  ? 'bg-[#1B5E63] text-white'
                  : 'border border-[#E3B877]/60 bg-[#FFFDF8] text-[#525859] hover:border-[#1B5E63] hover:text-[#124246]'
              }`}
            >
              {c}
            </button>
          ))}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#C46018] transition-colors hover:bg-[#FDF2E9]"
            >
              <X className="h-3.5 w-3.5" />
              {bn ? 'রিসেট করুন' : 'Clear filters'}
            </button>
          )}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-[400px] animate-pulse rounded-2xl border border-[#E3B877]/40 bg-[#F5EFE2]/70"
              />
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="mt-10 rounded-2xl border-2 border-dashed border-[#E3B877]/70 bg-[#FFFDF8] p-12 text-center">
            <h3 className="text-lg font-bold text-[#1A1A1A]">
              {bn ? 'কোনো মিল পাওয়া যায়নি' : 'No matching batches found'}
            </h3>
            <p className="mt-2 text-sm text-[#525859]">
              {bn
                ? 'খোঁজার শব্দ পরিবর্তন করুন বা অন্য ধরন ও জেলা নির্বাচন করুন।'
                : 'Try clearing your search or selecting a different category or district.'}
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 rounded-full bg-[#E07A2F] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018]"
            >
              {bn ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((b, i) => (
              <BatchCard key={b._id} batch={b} index={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParams({ page: String(page - 1) })}
              className="inline-flex items-center gap-1 rounded-full border border-[#E3B877]/65 bg-[#FFFDF8] px-4 py-2 text-sm font-semibold text-[#124246] transition-colors hover:border-[#1B5E63] hover:bg-[#EAF2F2] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              {bn ? 'আগের' : 'Prev'}
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateParams({ page: String(p) })}
                className={`h-9 w-9 rounded-full text-sm font-semibold tabular-nums transition-colors ${
                  p === page
                    ? 'bg-[#1B5E63] text-white shadow-sm'
                    : 'border border-[#E3B877]/60 bg-[#FFFDF8] text-[#124246] hover:border-[#1B5E63] hover:bg-[#EAF2F2]'
                }`}
              >
                {formatNum(p, bn)}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => updateParams({ page: String(page + 1) })}
              className="inline-flex items-center gap-1 rounded-full border border-[#E3B877]/65 bg-[#FFFDF8] px-4 py-2 text-sm font-semibold text-[#124246] transition-colors hover:border-[#1B5E63] hover:bg-[#EAF2F2] disabled:opacity-40"
            >
              {bn ? 'পরের' : 'Next'}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-5 py-16 text-center text-sm text-[#525859]">
          Loading harvest batches...
        </div>
      }
    >
      <BatchesContent />
    </Suspense>
  );
}