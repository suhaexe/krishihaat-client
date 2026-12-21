'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, Leaf, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import type { CropCategory } from '@/types';

const PAGE_CONTAINER = 'mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10';

const QUICK_LINKS = [
  { href: '/', en: 'Home', bn: 'হোম' },
  { href: '/batches', en: 'Harvest Batches', bn: 'ফসলের ব্যাচ' },
  { href: '/ai-assistant', en: 'AI Assistant', bn: 'এআই সহায়ক' },
  { href: '/#how-it-works', en: 'How It Works', bn: 'কীভাবে কাজ করে' },
];

const CROP_CATEGORIES: { value: CropCategory; en: string; bn: string }[] = [
  { value: 'Fruit', en: 'Fruit', bn: 'ফল' },
  { value: 'Vegetable', en: 'Vegetable', bn: 'সবজি' },
  { value: 'Rice & Grain', en: 'Rice & Grain', bn: 'চাল ও শস্য' },
  { value: 'Fish', en: 'Fish', bn: 'মাছ' },
  { value: 'Honey & Dairy', en: 'Honey & Dairy', bn: 'মধু ও দুগ্ধজাত' },
  { value: 'Spice', en: 'Spice', bn: 'মসলা' },
];

const SOCIAL_LINKS = [
  {
    name: 'X',
    href: 'https://x.com',
    label: 'KrishiHaat on X',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    label: 'KrishiHaat on Facebook',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M22 12.06C22 6.505 17.523 2 12 2S2 6.505 2 12.06c0 5.022 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.915 3.777-3.915 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.775-1.63 1.57v1.887h2.773l-.443 2.91h-2.33V22C18.343 21.244 22 17.082 22 12.06z" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com',
    label: 'KrishiHaat on YouTube',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export default function Footer() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const showWaveDivider = pathname !== '/';

  return (
    <div className="relative w-full">
      {/* Gentle curved wave divider on inner pages (homepage already has village horizon) */}
      {showWaveDivider && (
        <div className="pointer-events-none w-full overflow-hidden bg-transparent leading-none">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="block h-[28px] w-full sm:h-[40px]"
          >
            <path
              d="M 0 30 Q 360 4 720 26 T 1440 22 L 1440 48 L 0 48 Z"
              fill="#E7F0F0"
            />
            <path
              d="M 0 30 Q 360 4 720 26 T 1440 22"
              fill="none"
              stroke="#E3B877"
              strokeWidth="1.4"
              strokeDasharray="6 6"
              opacity="0.55"
            />
          </svg>
        </div>
      )}

      <footer
        className="relative w-full text-[#3D5254]"
        style={{
          background: 'linear-gradient(180deg, #E7F0F0 0%, #DFECEC 100%)',
        }}
      >
        <div className={`${PAGE_CONTAINER} pt-10 pb-6`}>
          <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 lg:grid-cols-[1.5fr_0.85fr_0.9fr_1.15fr] lg:gap-10">
            {/* Brand */}
            <div className="col-span-2 flex flex-col gap-4 border-b border-dashed border-[#1B5E63]/18 pb-6 sm:col-span-3 sm:flex-row sm:items-end sm:justify-between lg:col-span-1 lg:block lg:max-w-xs lg:border-b-0 lg:pb-0">
              <div className="max-w-sm lg:max-w-xs">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2.5 text-[#124246] transition-opacity hover:opacity-85"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B5E63] text-white shadow-sm">
                    <Leaf className="h-5 w-5" />
                  </span>
                  <span className="text-lg font-bold tracking-tight">
                    {bn ? 'কৃষিহাট' : 'KrishiHaat'}
                  </span>
                </Link>
                <p className="mt-3 text-sm leading-relaxed text-[#4A5E60] lg:mt-4">
                  {bn
                    ? 'ফসল কাটার আগেই বাংলাদেশের যাচাইকৃত কৃষক সমবায়গুলোকে সরাসরি শহরের ক্রেতাদের সাথে যুক্ত করছে।'
                    : 'Connecting verified farmer cooperatives across Bangladesh directly with city buyers before harvest day.'}
                </p>
              </div>

              {/* Social Links */}
              <div className="flex shrink-0 items-center gap-2.5 lg:mt-5">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-dashed border-[#E3B877] bg-[#FFFDF8] text-[#124246] transition-colors hover:border-[#1B5E63] hover:bg-[#1B5E63] hover:text-white"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63] lg:pt-2">
                {bn ? 'দ্রুত লিংক' : 'Quick Links'}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {QUICK_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-[#C46018]"
                    >
                      {bn ? link.bn : link.en}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Crop Categories */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63] lg:pt-2">
                {bn ? 'ফসলের ধরন' : 'Crop Categories'}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {CROP_CATEGORIES.map((cat) => (
                  <li key={cat.value}>
                    <Link
                      href={`/batches?category=${encodeURIComponent(cat.value)}`}
                      className="transition-colors hover:text-[#C46018]"
                    >
                      {bn ? cat.bn : cat.en}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="col-span-2 border-t border-dashed border-[#1B5E63]/18 pt-6 sm:col-span-1 sm:border-t-0 sm:pt-0">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63] lg:pt-2">
                {bn ? 'যোগাযোগ' : 'Contact'}
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#1B5E63]" />
                  <a
                    href="mailto:support@krishihaat.com"
                    className="transition-colors hover:text-[#C46018]"
                  >
                    support@krishihaat.com
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#1B5E63]" />
                  <a
                    href="tel:+8801711000000"
                    className="transition-colors hover:text-[#C46018]"
                  >
                    +880 1711-000000
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E63]" />
                  <span>
                    {bn ? 'বনানী, ঢাকা, বাংলাদেশ' : 'Banani, Dhaka, Bangladesh'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E63]" />
                  <span>
                    {bn
                      ? 'শনি – বৃহঃ: সকাল ৯:০০ – রাত ৮:০০'
                      : 'Sat – Thu: 9:00 AM – 8:00 PM'}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-9 border-t border-dashed border-[#1B5E63]/20 pt-5 text-center text-xs text-[#546A6C]">
            © 2026{' '}
            {bn ? 'কৃষিহাট। সর্বস্বত্ব সংরক্ষিত।' : 'KrishiHaat. All rights reserved.'}
          </div>
        </div>
      </footer>
    </div>
  );
}