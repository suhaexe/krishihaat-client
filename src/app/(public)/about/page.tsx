'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Check,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  X,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const PAGE_CONTAINER = 'mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10';

export default function AboutPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';

  const traditionalSteps = bn
    ? [
        'খামার থেকে ফসল ওঠার পর একাধিক মধ্যস্বত্বভোগীর হাত বদল',
        'অস্বচ্ছ পাইকারি দাম — কৃষক ও ক্রেতা উভয়েরই ক্ষতি',
        'ফসল কাটার আগে চাহিদার কোনো নিশ্চিত হিসাব নেই',
        'সংরক্ষণ ও পরিবহনে সময় নষ্ট হওয়ায় তাজা ভাব কমে যায়',
      ]
    : [
        'Produce changes hands across 3–4 intermediaries before reaching cities',
        'Opaque wholesale markups hurt both growers and households',
        'No confirmed kg demand before farmers harvest',
        'Longer transit and storage reduce peak freshness',
      ];

  const krishiHaatSteps = bn
    ? [
        'যাচাইকৃত কৃষক সমবায়ের কাছ থেকে সরাসরি প্রি-অর্ডার',
        'প্রতি কেজির স্বচ্ছ দাম ও নির্ধারিত ডেলিভারি চার্জ',
        'ফসল কাটার আগেই নিশ্চিত অর্ডার ও পরিমাণ নির্ধারণ',
        'SSLCommerz যাচাইকরণ ও নিরাপদ স্টক সংরক্ষণ ব্যবস্থা',
      ]
    : [
        'Direct pre-orders from admin-verified farmer cooperatives',
        'Transparent per-kg pricing and upfront delivery charges',
        'Confirmed kg commitments before harvest day arrives',
        'Server-verified SSLCommerz payments and atomic stock checks',
      ];

  const roles = [
    {
      icon: ShoppingBasket,
      title: bn ? 'ক্রেতা' : 'Buyers',
      desc: bn
        ? 'জেলা, ধরন বা দাম অনুযায়ী খোলা ফসলের ব্যাচ বাছাই করে ফসল কাটার আগেই কেজি হিসাবে প্রি-অর্ডার করেন।'
        : 'Browse open batches by crop, district, or price per kg and reserve fresh quantities before harvest day.',
      tag: bn ? 'সরাসরি প্রি-অর্ডার' : 'Direct pre-order',
    },
    {
      icon: Sprout,
      title: bn ? 'যাচাইকৃত কৃষক সমবায়' : 'Verified Co-ops',
      desc: bn
        ? 'অ্যাডমিন যাচাইয়ের পর প্রতিটি সমবায় নিজস্ব ফসল, তারিখ, মজুত ও ডেলিভারি চার্জ নির্ধারণ করে সরাসরি বিক্রি করে।'
        : 'Reviewed by admins before listing a single batch. Co-ops set harvest dates, exact kg supply, and dispatch orders.',
      tag: bn ? 'যাচাইকৃত সরবরাহ' : 'Verified supply',
    },
    {
      icon: ShieldCheck,
      title: bn ? 'প্ল্যাটফর্ম অ্যাডমিন' : 'Platform Admins',
      desc: bn
        ? 'সমবায় যাচাই, ফসলের তালিকা পরিচালনা এবং কোনো ব্যাচ বাতিল হলে ক্রেতার রিফান্ড প্রক্রিয়া তদারকি করেন।'
        : 'Verify operator accounts, maintain the crop catalog, and oversee refunds whenever a harvest cannot be fulfilled.',
      tag: bn ? 'নিরাপদ ব্যবস্থাপনা' : 'Safety & trust',
    },
  ];

  return (
    <div
      className="min-h-[75vh] pt-10 pb-20 sm:pt-14 sm:pb-24"
      style={{
        background: 'linear-gradient(180deg, #FFF8EA 0%, #FCFCFA 28%, #FCFCFA 100%)',
      }}
    >
      <div className={PAGE_CONTAINER}>
        {/* Intro */}
        <header className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            {bn ? 'কৃষিহাট সম্পর্কে' : 'About KrishiHaat'}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[#1A1A1A] sm:text-5xl">
            {bn
              ? 'কম মধ্যস্বত্বভোগী। ন্যায্য ফসলের বাজার।'
              : 'Fewer middlemen. Fairer harvests.'}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#525859] sm:text-base">
            {bn
              ? 'বাংলাদেশে রাজশাহীর হিমসাগর আম, দিনাজপুরের লিচু, চিনিগুঁড়া চাল, সুন্দরবনের মধু বা পদ্মার ইলিশের মতো মৌসুমি ফসল শহরের ঘরে পৌঁছানোর আগে প্রায়ই ৩–৪টি মধ্যবর্তী হাত পার হয়। কৃষিহাট সেই অস্বচ্ছ ব্যবস্থার বদলে যাচাইকৃত কৃষক সমবায়ের সাথে সরাসরি প্রি-অর্ডার হাট গড়ে তুলেছে।'
              : 'In Bangladesh, seasonal produce like Rajshahi Himsagar mangoes, Dinajpur lychees, Chinigura rice, Sundarbans honey, and Padma hilsa often passes through 3 to 4 intermediaries before reaching city households. KrishiHaat replaces opaque wholesale chains with direct, verified harvest pre-orders.'}
          </p>
        </header>

        {/* Before vs KrishiHaat */}
        <section className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[#E6DFD2] bg-[#F7F6F2] p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#787F80]">
              {bn ? 'প্রচলিত ব্যবস্থা' : 'Traditional bazaar'}
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#3D4344]">
              {bn ? 'একাধিক মধ্যবর্তী হাতের জটিল পথ' : 'Long, opaque supply chains'}
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm text-[#525859]">
              {traditionalSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6DFD2] text-[#6B6F70]">
                    <X className="h-3 w-3" />
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* KrishiHaat */}
          <div className="rounded-3xl border-2 border-dashed border-[#E3B877]/80 bg-[#FFFDF8] p-6 shadow-[0_14px_34px_-24px_rgba(150,90,30,0.45)] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63]">
              {bn ? 'কৃষিহাট মডেল' : 'The KrishiHaat way'}
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#124246]">
              {bn ? 'ফসল কাটার আগেই সরাসরি প্রি-অর্ডার' : 'Direct harvest pre-orders'}
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm text-[#2A3233]">
              {krishiHaatSteps.map((step) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EAF2F2] text-[#1B5E63]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Three roles */}
        <section className="mt-14 border-t border-dashed border-[#E3B877]/65 pt-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#C46018]">
              {bn ? 'হাটের তিন স্তম্ভ' : 'How the haat stays honest'}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A] sm:text-3xl">
              {bn
                ? 'তিনটি স্পষ্ট ভূমিকা, একটি স্বচ্ছ বাজার'
                : 'Three clear roles, one transparent market'}
            </h2>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="flex flex-col rounded-2xl border border-[#E3B877]/60 bg-[#FFFDF8] p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2F2] text-[#1B5E63]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#FDF2E9] px-2.5 py-1 text-[11px] font-semibold text-[#C46018]">
                      {role.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#1A1A1A]">{role.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525859]">{role.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Calm closing CTA */}
        <section className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#E3B877]/65 bg-[#FFF8EA] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-xl">
            <h2 className="text-xl font-bold text-[#1A1A1A] sm:text-2xl">
              {bn
                ? 'আজকের খোলা ফসলের ডালি ঘুরে দেখুন'
                : 'Ready to explore today’s open harvests?'}
            </h2>
            <p className="mt-1.5 text-sm text-[#525859]">
              {bn
                ? 'প্রতি কেজির স্বচ্ছ দাম, ফসল কাটার তারিখ ও যাচাইকৃত সমবায় দেখে অর্ডার করুন।'
                : 'Compare per-kg rates, upcoming harvest dates, and verified cooperatives across Bangladesh.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/batches"
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E07A2F] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018]"
            >
              <span>{bn ? 'খোলা ব্যাচ দেখুন' : 'Browse open batches'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold text-[#1B5E63] underline decoration-[#E3B877] sm:pl-5 pl-5 underline-offset-4 transition-colors hover:text-[#124246]"
            >
              {bn ? 'কৃষক? ফসল তালিকাভুক্ত করুন →' : 'Grower? List a harvest →'}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}