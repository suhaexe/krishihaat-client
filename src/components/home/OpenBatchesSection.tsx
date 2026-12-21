'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, BookOpen, Calendar, MapPin } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';
import type { Batch } from '@/types';

// Match this single line to the exact outer container class in Navbar.tsx / HeroSection.tsx
const PAGE_CONTAINER = 'mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10';

type ViewMode = 'baskets' | 'khata';

const CATEGORY_BN: Record<string, string> = {
  Fruit: 'ফল',
  Vegetable: 'সবজি',
  'Rice & Grain': 'চাল ও শস্য',
  Fish: 'মাছ',
  'Honey & Dairy': 'মধু ও দুগ্ধ',
  Spice: 'মসলা',
};

const COURTYARD_LANTERNS = [
  { left: '2%', cord: 18, tone: 'amber' as const, scale: 0.72, delay: 0 },
  { left: '84%', cord: 86, tone: 'sage' as const, scale: 0.82, delay: 0.35 },
  { left: '92%', cord: 50, tone: 'amber' as const, scale: 0.94, delay: 0.9 },
  { left: '97%', cord: 270, tone: 'coral' as const, scale: 0.76, delay: 0.55 },
];

const FIREFLIES = [
  { left: '28%', top: '10%', size: 5, delay: 0.2 },
  { left: '47%', top: '8%', size: 4, delay: 1.0 },
  { left: '66%', top: '13%', size: 5, delay: 0.5 },
  { left: '78%', top: '20%', size: 4, delay: 1.4 },
  { left: '14%', top: '58%', size: 5, delay: 0.7 },
  { left: '88%', top: '62%', size: 5, delay: 1.2 },
];

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? 'bn-BD' : 'en-US');
}

function formatCategory(category: string, bn: boolean): string {
  if (!bn) return category;
  return CATEGORY_BN[category] ?? category;
}

function formatHarvestDate(iso: string, bn: boolean): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  }).format(parsed);
}

function getClaimedPercent(batch: Batch): number {
  if (!batch.totalKg || batch.totalKg <= 0) return 0;
  const claimed = Math.max(0, batch.totalKg - batch.availableKg);
  return Math.min(100, Math.round((claimed / batch.totalKg) * 100));
}

function lotCode(index: number, bn: boolean): string {
  const num = String(index + 1).padStart(2, '0');
  if (!bn) return `#${num}`;
  return `#${num.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)])}`;
}

/** Cute hand-drawn Bengali produce icons */
function BengalCropIcon({
  category,
  className = 'h-4 w-4',
}: {
  category: string;
  className?: string;
}) {
  switch (category) {
    case 'Fruit':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M13 5c3.5 0 6 2.7 6 6.4 0 4.5-3.4 8.6-7.6 8.6-2.8 0-5.4-1.8-5.4-4.7 0-2.1 1.4-3.3 2.5-5.1C9.6 8.4 10.2 5 13 5Z" />
          <path d="M12.5 5c-.2-1.8-1-3-2.5-3.5" />
          <path d="M12.5 4.5c1.8-1.4 3.8-1.5 5-.5-1.2 1.2-3 1.6-5 .5Z" />
        </svg>
      );
    case 'Fish':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M18.5 12c-2.5-3.5-6.2-5-10-4.2L4 5.5l1.6 4.2L4 14l4.5-1.8c3.8.8 7.5-.7 10-4.2Z" transform="translate(0 2)" />
          <circle cx="15.5" cy="11.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'Rice & Grain':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 20c1-6 4-11 10-14" />
          <path d="M10.5 14.5c-2.2-.3-3.5-1.6-3.5-3.3 1.9.1 3.3 1.3 3.5 3.3Z" />
          <path d="M13 11c-2.2-.3-3.5-1.6-3.5-3.3 1.9.1 3.3 1.3 3.5 3.3Z" />
          <path d="M15.8 7.8c-.2 2.1 1 3.5 2.7 3.7.1-1.9-1-3.3-2.7-3.7Z" />
        </svg>
      );
    case 'Honey & Dairy':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M8 6h8" />
          <path d="M9.5 6v2c-2.5 1.3-4 3.6-4 6.2C5.5 17.6 8.3 20 12 20s6.5-2.4 6.5-5.8c0-2.6-1.5-4.9-4-6.2V6" />
          <path d="M7.5 13.5c2 1 6.8 1 9 0" />
        </svg>
      );
    case 'Spice':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M15 4c0 1.5-.8 2.5-1.5 3" />
          <path d="M13.5 7c3 .5 4.8 3.2 3.8 6.4-1.1 3.6-4.8 6-9.8 6.1 2.2-2.2 3.2-4.8 3-7.6-.1-2.5 1.2-4.6 3-4.9Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 4v2.5" />
          <path d="M12 6.5c3.5 0 6 2.8 6 6.8 0 3.7-2.6 6.7-6 6.7s-6-3-6-6.7c0-4 2.5-6.8 6-6.8Z" />
          <path d="M9.5 8.5c-1 1.5-1.5 3.8-1 6" />
        </svg>
      );
  }
}

/** Swaying paper lantern (ফানুস) with warm candle halo */
function PaperLantern({
  cordHeight,
  tone,
  scale = 1,
  delay = 0,
  idKey,
}: {
  cordHeight: number;
  tone: 'amber' | 'coral' | 'sage';
  scale?: number;
  delay?: number;
  idKey: string;
}) {
  const palette = {
    amber: {
      top: '#FDE68A',
      mid: '#FBBF24',
      edge: '#D97706',
      glow: 'rgba(251, 191, 36, 0.58)',
    },
    coral: {
      top: '#FED7AA',
      mid: '#F97316',
      edge: '#C2410C',
      glow: 'rgba(249, 115, 22, 0.45)',
    },
    sage: {
      top: '#CCFBF1',
      mid: '#2DD4BF',
      edge: '#0F766E',
      glow: 'rgba(45, 212, 191, 0.36)',
    },
  }[tone];

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none origin-top"
      style={{ transform: `scale(${scale})` }}
      animate={{ rotate: [-2.4, 2.4, -2.4] }}
      transition={{ duration: 4.8 + delay, delay, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="mx-auto w-[1.5px] bg-[#8D6843]/35" style={{ height: cordHeight }} />
      <div className="relative flex flex-col items-center">
        <motion.span
          className="absolute top-1/2 left-1/2 -z-10 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl"
          style={{ background: `radial-gradient(circle, ${palette.glow} 0%, transparent 72%)` }}
          animate={{ opacity: [0.65, 1, 0.65], scale: [0.95, 1.1, 0.95] }}
          transition={{ duration: 3.1, delay, repeat: Infinity, ease: 'easeInOut' }}
        />
        <svg width="38" height="52" viewBox="0 0 38 52" fill="none">
          <defs>
            <radialGradient id={`lan-${idKey}`} cx="50%" cy="46%" r="54%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="55%" stopColor={palette.top} />
              <stop offset="100%" stopColor={palette.mid} />
            </radialGradient>
          </defs>
          <rect x="13" y="1" width="12" height="3.5" rx="1.5" fill="#5C4024" />
          <ellipse
            cx="19"
            cy="21"
            rx="15"
            ry="17"
            fill={`url(#lan-${idKey})`}
            stroke={palette.edge}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path d="M5.5 15.5 Q19 19 32.5 15.5" stroke={palette.edge} strokeOpacity="0.32" strokeWidth="1" />
          <path d="M4.2 21 Q19 25 33.8 21" stroke={palette.edge} strokeOpacity="0.32" strokeWidth="1" />
          <path d="M5.5 26.5 Q19 30 32.5 26.5" stroke={palette.edge} strokeOpacity="0.32" strokeWidth="1" />
          <rect x="14" y="37" width="10" height="3" rx="1.5" fill="#5C4024" />
          <path d="M19 40 V50 M16.5 40 L15 48 M21.5 40 L23 48" stroke="#C26D2D" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
    </motion.div>
  );
}

function CourtyardLanterns({ containerClass }: { containerClass: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-14 overflow-hidden">
      <div className={`relative h-full ${containerClass}`}>
        <svg viewBox="0 0 1200 130" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-32 w-full opacity-30">
          <path d="M 880 6 Q 1040 78 1200 4" fill="none" stroke="#8F6B43" strokeWidth="1.4" />
        </svg>

        <div className="hidden sm:block">
          {COURTYARD_LANTERNS.map((l, i) => (
            <div
              key={i}
              className={`absolute top-0 ${i === 3 ? 'hidden 2xl:block' : ''}`}
              style={{ left: l.left }}
            >
              <PaperLantern
                idKey={`top-${i}`}
                cordHeight={l.cord}
                tone={l.tone}
                scale={l.scale}
                delay={l.delay}
              />
            </div>
          ))}
        </div>

        {FIREFLIES.map((f, idx) => (
          <motion.span
            key={idx}
            className="absolute rounded-full bg-[#FBBF24]/70 blur-[1px]"
            style={{ left: f.left, top: f.top, width: f.size, height: f.size }}
            animate={{ y: [0, -10, 0], opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 4.2 + idx * 0.5, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    </div>
  );
}

function StockSeedPips({ batch, bn }: { batch: Batch; bn: boolean }) {
  const claimedPct = getClaimedPercent(batch);
  const totalPips = 5;
  const filledPips =
    claimedPct === 0 ? 0 : Math.max(1, Math.round((claimedPct / 100) * totalPips));
  const isHot = claimedPct >= 70;

  return (
    <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-1" aria-label={`${claimedPct}% booked`}>
          {Array.from({ length: totalPips }).map((_, i) => (
            <span
              key={i}
              className={`h-2 w-2 rounded-full border transition-colors ${
                i < filledPips
                  ? isHot
                    ? 'border-[var(--kh-orange)] bg-[var(--kh-orange)]'
                    : 'border-[var(--kh-teal)] bg-[var(--kh-teal)]'
                  : 'border-[#DCCBB0] bg-white'
              }`}
            />
          ))}
        </div>
        <span className="ml-0.5 font-semibold text-[var(--kh-ink)]">
          {formatNum(batch.availableKg, bn)} {bn ? 'কেজি বাকি' : 'kg left'}
        </span>
      </div>

      <span className="text-[11px] text-[var(--kh-muted)]">
        {bn ? 'সর্বনিম্ন' : 'Min'} {formatNum(batch.minOrderKg, bn)} {bn ? 'কেজি' : 'kg'}
      </span>
    </div>
  );
}

function RoundDaliTray({
  batch,
  index,
  bn,
}: {
  batch: Batch;
  index: number;
  bn: boolean;
}) {
  const uid = `prom-${index}-${batch._id.slice(-4)}`;

  return (
    <div className="relative w-[192px] shrink-0">
      <div
        aria-hidden="true"
        className="absolute inset-x-3 -bottom-2 h-5 rounded-[50%] bg-[#7A4A18]/22 blur-md transition-transform duration-300 group-hover:scale-105"
      />

      <div className="relative aspect-square w-full rounded-full p-[11.5%] shadow-[inset_0_3px_10px_rgba(92,50,12,0.28)]">
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <radialGradient id={`dali-rim-${uid}`} cx="50%" cy="45%" r="52%">
              <stop offset="72%" stopColor="#8A521D" />
              <stop offset="84%" stopColor="#DFB476" />
              <stop offset="94%" stopColor="#C88D48" />
              <stop offset="100%" stopColor="#9A6126" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="120" r="117" fill={`url(#dali-rim-${uid})`} />
          <circle
            cx="120"
            cy="120"
            r="109"
            fill="none"
            stroke="#F7E2BC"
            strokeOpacity="0.68"
            strokeWidth="5"
            strokeDasharray="9 7"
            strokeLinecap="round"
          />
          <circle
            cx="120"
            cy="120"
            r="101"
            fill="none"
            stroke="#8B521D"
            strokeOpacity="0.45"
            strokeWidth="3.5"
            strokeDasharray="6 8"
          />
          <circle cx="120" cy="120" r="93" fill="#6F4116" />
        </svg>

        <div className="relative z-10 h-full w-full overflow-hidden rounded-full border-2 border-[#EED3A3]/75 bg-[#F4E7CF] shadow-[inset_0_8px_18px_rgba(45,22,4,0.3)]">
          <img
            src={batch.image}
            alt={batch.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_16px_rgba(68,36,8,0.28)]"
          />
        </div>

        {/* High-contrast lot seal */}
        <span className="absolute top-1.5 left-1.5 z-20 rounded-full border border-[#FFFDF8]/85 bg-[var(--kh-teal-dark)] px-2.5 py-0.5 text-[10px] font-bold text-[#FFFDF8] shadow-sm tabular-nums">
          {lotCode(index, bn)}
        </span>

        {/* Tied Kraft Price Tag swinging on hover */}
        <div className="pointer-events-none absolute -right-1 bottom-1.5 z-20 origin-top-left rotate-[-6deg] transition-transform duration-300 ease-out group-hover:rotate-[4deg]">
          <div className="flex items-center gap-0.5">
            <span className="h-2.5 w-2.5 rounded-full border border-[#7A4B1E] bg-[#FDE68A] shadow-sm" />
            <div className="-ml-1 rounded-xl border border-[#C99F66] bg-[#FFF8E6] px-2.5 py-1.5 shadow-[0_10px_20px_-6px_rgba(92,56,18,0.36)]">
              <span className="block text-[13px] font-bold leading-none text-[var(--kh-ink)] tabular-nums">
                ৳{formatNum(batch.pricePerKg, bn)}
                <span className="text-[10px] font-medium text-[var(--kh-muted)]">
                  /{bn ? 'কেজি' : 'kg'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Hanging rope layout ---------- */
const ROPE_COLOR = '#8D6843';
const ROPE_TOP = 6;
const ROPE_SAG = 44;
const ROPE_H = 64;
const TILTS = [-1.3, 0.9, -0.7];
const FLAG_CLIP = 'polygon(0 0, 100% 0, 50% 100%)';

/** Height of the rope (px) at horizontal position t (0 to 1) along a row */
function ropeY(t: number): number {
  return ROPE_TOP + 4 * ROPE_SAG * t * (1 - t);
}

// Card centres sit on the rope; the middle card hangs lowest.
// Margins are literal so Tailwind can see them: ropeY(1/6)=30, ropeY(1/4)=39, ropeY(1/2)=50.
const ROW_LAYOUT: Record<number, { grid: string; margins: string[]; centers: number[] }> = {
  3: {
    grid: 'lg:grid-cols-3',
    margins: ['lg:mt-[30px]', 'lg:mt-[50px]', 'lg:mt-[30px]'],
    centers: [1 / 6, 1 / 2, 5 / 6],
  },
  2: {
    grid: 'lg:mx-auto lg:w-2/3 lg:grid-cols-2',
    margins: ['lg:mt-[39px]', 'lg:mt-[39px]'],
    centers: [1 / 4, 3 / 4],
  },
  1: {
    grid: 'lg:mx-auto lg:w-1/3 lg:grid-cols-1',
    margins: ['lg:mt-[50px]'],
    centers: [1 / 2],
  },
};

function RopeLine({ centers }: { centers: number[] }) {
  const reduce = useReducedMotion();
  const count = 24;
  const flags = Array.from({ length: count }, (_, i) => (i + 0.5) / count).filter((t) =>
    centers.every((c) => Math.abs(t - c) > 0.09),
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 hidden lg:block"
      style={{ height: ROPE_H }}
    >
      <svg
        viewBox={`0 0 1000 ${ROPE_H}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        <path
          d={`M0 ${ROPE_TOP} Q500 ${ROPE_TOP + 2 * ROPE_SAG} 1000 ${ROPE_TOP}`}
          fill="none"
          stroke={ROPE_COLOR}
          strokeWidth="2.4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="absolute -left-1 h-2.5 w-2.5 rounded-full bg-[#7A4B1E]" style={{ top: ROPE_TOP - 5 }} />
      <span className="absolute -right-1 h-2.5 w-2.5 rounded-full bg-[#7A4B1E]" style={{ top: ROPE_TOP - 5 }} />
      {flags.map((t, i) => (
        <motion.span
          key={t}
          className="absolute block h-[16px] w-[12px] origin-top"
          style={{
            left: `${t * 100}%`,
            top: ropeY(t) - 1,
            marginLeft: -6,
            clipPath: FLAG_CLIP,
            background: i % 2 === 0 ? 'var(--kh-teal)' : 'var(--kh-orange)',
          }}
          animate={reduce ? undefined : { rotate: [-5, 5, -5] }}
          transition={{
            duration: 3.2 + (i % 4) * 0.4,
            delay: (i % 5) * 0.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

/** Below lg each card hangs from its own short garland */
function ScallopRope() {
  return (
    <div aria-hidden="true" className="relative h-[21px] w-full lg:hidden">
      <svg viewBox="0 0 100 21" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path
          d="M0 0 Q50 42 100 0"
          fill="none"
          stroke={ROPE_COLOR}
          strokeWidth="2.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {[0.08, 0.2, 0.8, 0.92].map((t, i) => (
        <span
          key={t}
          className="absolute block h-[14px] w-[10px]"
          style={{
            left: `${t * 100}%`,
            top: 84 * t * (1 - t) - 1,
            marginLeft: -5,
            clipPath: FLAG_CLIP,
            background: i % 2 === 0 ? 'var(--kh-teal)' : 'var(--kh-orange)',
          }}
        />
      ))}
    </div>
  );
}

/** Two strings tie the tray's rim to the rope, like a hung plate */
function HangStrings() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative mx-auto h-[25px] w-[192px]">
      <svg viewBox="0 0 192 57" width="192" height="57" className="absolute left-0 top-0 z-30 overflow-visible">
        <path d="M96 0 L28 57 M96 0 L164 57" stroke={ROPE_COLOR} strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <circle cx="96" cy="0" r="3" fill="#B9812F" />
        <circle cx="28" cy="57" r="2.6" fill="#7A4B1E" />
        <circle cx="164" cy="57" r="2.6" fill="#7A4B1E" />
      </svg>
    </div>
  );
}

/** Vertical Dali stall card that hangs from the rope */
function DaliPromenadeCard({
  batch,
  index,
  tilt,
  offsetClass,
  bn,
}: {
  batch: Batch;
  index: number;
  tilt: number;
  offsetClass: string;
  bn: boolean;
}) {
  const reduce = useReducedMotion();
  const cropLabel = batch.cropName || batch.category;
  const delay = Math.min(index * 0.06, 0.3);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18, rotate: reduce ? tilt : tilt + 7 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ rotate: 0, y: 2, transition: { duration: 0.35 } }}
      transition={{
        opacity: { duration: 0.35, delay },
        y: { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] },
        rotate: reduce ? { duration: 0 } : { type: 'spring', stiffness: 55, damping: 6, delay },
      }}
      style={{ transformOrigin: '50% 0%' }}
      className={`relative ${offsetClass}`}
    >
      <ScallopRope />
      <HangStrings />
      <Link
        href={`/batches/${batch._id}`}
        className="group relative flex flex-col items-center focus-visible:outline-none"
      >
        {/* Warm golden lantern glow on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-12 h-44 w-44 rounded-full bg-[#FDE68A]/45 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-95"
        />

        {/* Overlapping round Dali tray */}
        <div className="relative z-20 -mb-9">
          <RoundDaliTray batch={batch} index={index} bn={bn} />
        </div>

        {/* Clean unified linen market card */}
        <div className="relative z-10 flex w-full flex-1 flex-col rounded-[26px] border border-[#E5D3B3] bg-[#FFFDF8]/95 px-5 pt-12 pb-4 shadow-[0_14px_30px_-20px_rgba(92,56,18,0.26)] transition-all duration-300 group-hover:border-[#D9822B]/70 group-hover:shadow-[0_22px_40px_-18px_rgba(180,95,28,0.28)]">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-[var(--kh-teal-dark)]">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EAF4F0] text-[var(--kh-teal-dark)]">
                <BengalCropIcon category={batch.category} className="h-3.5 w-3.5" />
              </span>
              <span className="truncate">{cropLabel}</span>
            </span>

            <span className="inline-flex shrink-0 items-center gap-1 text-[var(--kh-muted)] tabular-nums">
              <Calendar className="h-3 w-3 text-[var(--kh-orange)]" />
              {formatHarvestDate(batch.harvestDate, bn)}
            </span>
          </div>

          <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] text-[1.06rem] font-semibold leading-snug tracking-[-0.015em] text-[var(--kh-ink)] transition-colors group-hover:text-[var(--kh-teal-dark)]">
            {batch.title}
          </h3>

          <p className="mt-1 inline-flex w-full items-center gap-1 truncate text-xs text-[var(--kh-muted)]">
            <MapPin className="h-3 w-3 shrink-0 text-[var(--kh-orange)]" />
            <span className="font-semibold text-[var(--kh-ink)]">{batch.district}</span>
            <span className="text-[#D9C7AA]">·</span>
            <span className="truncate">{batch.farmName || batch.operatorName}</span>
          </p>

          <div className="mt-3.5">
            <StockSeedPips batch={batch} bn={bn} />
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#DFC9A6] pt-2.5">
            <span className="text-[11px] font-medium text-[#7C5A2B]">
              {formatCategory(batch.category, bn)}
            </span>

            <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--kh-orange)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_4px_12px_-4px_rgba(217,107,39,0.55)] transition-colors group-hover:bg-[var(--kh-orange-dark)]">
              <span>{bn ? 'বিস্তারিত' : 'View Details'}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

/** Rows of three cards hanging from a sagging rope; reusable on /batches */
export function BatchRopeGrid({ batches, bn }: { batches: Batch[]; bn: boolean }) {
  const rows: Batch[][] = [];
  for (let i = 0; i < batches.length; i += 3) rows.push(batches.slice(i, i + 3));
  const single = batches.length === 1;

  return (
    <div
      className={`grid grid-cols-1 gap-x-8 gap-y-6 lg:block lg:space-y-14 ${
        single ? 'sm:mx-auto sm:max-w-sm' : 'sm:grid-cols-2'
      }`}
    >
      {rows.map((row, r) => {
        const layout = ROW_LAYOUT[row.length];
        return (
          <div
            key={r}
            className={`contents lg:relative lg:grid lg:items-start lg:gap-x-10 ${layout.grid}`}
          >
            <RopeLine centers={layout.centers} />
            {row.map((batch, i) => (
              <DaliPromenadeCard
                key={batch._id}
                batch={batch}
                index={r * 3 + i}
                tilt={TILTS[i]}
                offsetClass={layout.margins[i]}
                bn={bn}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function CourtyardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-[340px] animate-pulse rounded-[26px] bg-[#EFE3CC]/65" />
      ))}
    </div>
  );
}

/** Soft river edge that eases the page from the section above into the courtyard */
function RiverDivider() {
  const reduce = useReducedMotion();
  const wave = 'C120 54 240 54 360 40 S600 26 720 40 S960 54 1080 40 S1320 26 1440 40';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[72px]">
      <svg viewBox="0 0 1440 72" preserveAspectRatio="none" className="h-full w-full">
        <defs>
          <linearGradient id="river-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#EAF2F2" stopOpacity="0" />
            <stop offset="1" stopColor="#EAF2F2" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path d={`M0 40 ${wave} V0 H0 Z`} fill="url(#river-fade)" />
        <path
          d={`M0 49 ${wave.replace(/(\d+) (\d+)/g, (_, x, y) => `${x} ${Number(y) + 9}`)}`}
          fill="none"
          stroke="#1B5E63"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M0 57 ${wave.replace(/(\d+) (\d+)/g, (_, x, y) => `${x} ${Number(y) + 17}`)}`}
          fill="none"
          stroke="#1B5E63"
          strokeOpacity="0.12"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <motion.div
        className="absolute left-[25%] top-[14px] origin-bottom"
        animate={reduce ? undefined : { x: [-14, 14, -14], y: [0, -3, 0], rotate: [-3, 3, -3] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="34" height="28" viewBox="0 0 34 28" fill="none">
          <path d="M17 1 L31 15 H17 Z" fill="#1B5E63" />
          <path d="M15 5 L4 15 H15 Z" fill="#124246" />
          <path d="M2 16 H32 L27 25 H7 Z" fill="#E07A2F" />
        </svg>
      </motion.div>
    </div>
  );
}

export default function OpenBatchesSection() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';

  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('baskets');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{ success: boolean; batches: Batch[] }>('/api/batches?home=true');
        if (!active) return;
        const list = Array.isArray(res.batches)
          ? res.batches.filter((b) => (b.availableKg ?? 0) > 0).slice(0, 6)
          : [];
        setBatches(list);
        setError('');
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load open harvest batches.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(batches.map((b) => b.category)));
    return ['All', ...unique];
  }, [batches]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return batches;
    return batches.filter((b) => b.category === selectedCategory);
  }, [batches, selectedCategory]);

  const stats = useMemo(() => {
    const districtSet = new Set(batches.map((b) => b.district));
    const totalAvailableKg = batches.reduce((acc, b) => acc + (b.availableKg || 0), 0);
    const prices = batches.map((b) => b.pricePerKg).filter((p) => typeof p === 'number' && p > 0);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;

    return {
      lotCount: batches.length,
      districtCount: districtSet.size,
      totalAvailableKg,
      minPrice,
      maxPrice,
    };
  }, [batches]);

  return (
    <section
      id="open-batches"
      className="relative overflow-hidden pt-16 pb-14 md:pt-20 md:pb-16"
      style={{
        background:
          'linear-gradient(180deg, var(--kh-bg) 0%, #FDF7EA 14%, #FAF1DC 55%, #FDF8EC 86%, var(--kh-bg) 100%)',
      }}
    >
      <CourtyardLanterns containerClass={PAGE_CONTAINER} />
      <RiverDivider />

      <div className={`${PAGE_CONTAINER} relative`}>
        {/* Courtyard Header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A4F17]">
              <span className="h-2 w-2 rounded-full bg-[var(--kh-orange)] shadow-[0_0_8px_rgba(245,158,11,0.75)]" />
              {bn ? 'আলোকিত আড়ত প্রাঙ্গণ' : 'Lantern-lit courtyard haat'}
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[var(--kh-ink)] sm:text-[2.45rem]">
              {bn ? 'আজকের তাজা আড়ত' : 'Open harvest batches'}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--kh-muted)] sm:text-[15px]">
              {bn
                ? 'বাংলার খামারীদের ডালায় সাজানো তাজা ফসল — কাটার আগেই ওজন ও দর দেখে বুক করুন।'
                : 'Hand-arranged cooperative dali trays straight from Bangladesh’s farms — reserved before harvest.'}
            </p>

            {!loading && !error && stats.lotCount > 0 && (
              <p className="mt-3.5 inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B5439] tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--kh-teal)]" />
                <span>
                  {formatNum(stats.lotCount, bn)} {bn ? 'টি ডালা' : 'dali trays'}
                </span>
                <span className="text-[#D4B483]">·</span>
                <span>
                  {formatNum(stats.districtCount, bn)} {bn ? 'টি জেলা' : 'districts'}
                </span>
                <span className="text-[#D4B483]">·</span>
                <span>
                  {formatNum(stats.totalAvailableKg, bn)} {bn ? 'কেজি বাকি' : 'kg available'}
                </span>
                <span className="text-[#D4B483]">·</span>
                <span className="font-semibold text-[var(--kh-orange-dark)]">
                  ৳{formatNum(stats.minPrice, bn)}–{formatNum(stats.maxPrice, bn)}/
                  {bn ? 'কেজি' : 'kg'}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label={bn ? 'ডালা বা খাতা ভিউ' : 'View layout'}
              className="inline-flex items-center rounded-full border border-[#DFCCA8] bg-[#FFFDF8] p-1 shadow-sm"
            >
              <button
                type="button"
                onClick={() => setViewMode('baskets')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'baskets'
                    ? 'bg-[var(--kh-teal)] text-white'
                    : 'text-[var(--kh-muted)] hover:text-[var(--kh-ink)]'
                }`}
              >
                {bn ? 'ডালা' : 'Dali'}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('khata')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  viewMode === 'khata'
                    ? 'bg-[var(--kh-teal)] text-white'
                    : 'text-[var(--kh-muted)] hover:text-[var(--kh-ink)]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {bn ? 'খাতা' : 'Khata'}
              </button>
            </div>

            <Link
              href="/batches"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--kh-orange)] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(217,107,39,0.6)] transition-colors hover:bg-[var(--kh-orange-dark)]"
            >
              {bn ? 'সব লট দেখুন' : 'Browse all batches'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[#DFCCA8] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              const label =
                cat === 'All' ? (bn ? 'সব ডালা' : 'All trays') : formatCategory(cat, bn);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'border border-[#E3D1B2] bg-[#FFFDF8]/90 text-[var(--kh-muted)] hover:border-[#C99E64] hover:text-[var(--kh-ink)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="courtyardDaliPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--kh-teal)]"
                    />
                  )}
                  {cat !== 'All' && (
                    <BengalCropIcon category={cat} className="relative z-10 h-3.5 w-3.5" />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hanging Dali rope / Khata */}
        <div className="mt-10">
          {loading ? (
            <CourtyardSkeleton />
          ) : error ? (
            <div className="rounded-[24px] border border-[#E5D3B3] bg-[#FFFDF8] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[var(--kh-ink)]">
                {bn ? 'আড়তের ডালা লোড করা যায়নি' : 'Could not load harvest trays'}
              </p>
              <p className="mt-1 text-xs text-[var(--kh-muted)]">{error}</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[24px] border border-[#E5D3B3] bg-[#FFFDF8] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[var(--kh-ink)]">
                {bn ? 'এই মুহূর্তে কোনো ডালা খোলা নেই' : 'No open trays right now'}
              </p>
              <p className="mt-1 text-xs text-[var(--kh-muted)]">
                {bn
                  ? 'অন্যান্য ফসলের জন্য সব ব্যাচ দেখুন।'
                  : 'Browse all batches for upcoming harvest dates.'}
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {viewMode === 'baskets' ? (
                <motion.div
                  key={`baskets-${selectedCategory}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <BatchRopeGrid batches={filtered} bn={bn} />
                </motion.div>
              ) : (
                /* Khata Register View */
                <motion.div
                  key={`khata-${selectedCategory}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden rounded-[24px] border border-[#E5D3B3] bg-[#FFFDF8] shadow-[0_14px_34px_-22px_rgba(128,82,30,0.24)]"
                >
                  <div className="hidden grid-cols-12 gap-4 border-b border-dashed border-[#E3CFAF] bg-[#FBF4E6]/80 px-6 py-3 text-[11px] font-semibold text-[#7C5A2B] md:grid">
                    <span className="col-span-1">{bn ? 'নং' : 'Lot'}</span>
                    <span className="col-span-4">{bn ? 'ফসল ও সমবায়' : 'Basket & farm'}</span>
                    <span className="col-span-2">{bn ? 'জেলা' : 'District'}</span>
                    <span className="col-span-2">{bn ? 'সংগ্রহ' : 'Harvest'}</span>
                    <span className="col-span-2">{bn ? 'বাকি ওজন' : 'Stock'}</span>
                    <span className="col-span-1 text-right">{bn ? 'দর' : 'Rate'}</span>
                  </div>

                  <div className="divide-y divide-dashed divide-[#EADAC0]">
                    {filtered.map((batch, idx) => {
                      const cropLabel = batch.cropName || batch.category;
                      const claimedPct = getClaimedPercent(batch);
                      const filledPips =
                        claimedPct === 0 ? 0 : Math.max(1, Math.round((claimedPct / 100) * 5));

                      return (
                        <Link
                          key={batch._id}
                          href={`/batches/${batch._id}`}
                          className="group grid grid-cols-1 items-center gap-3 px-6 py-4 transition-colors hover:bg-[#FBF4E6]/70 md:grid-cols-12 md:gap-4"
                        >
                          <div className="text-xs font-bold text-[var(--kh-teal-dark)] tabular-nums md:col-span-1">
                            {lotCode(idx, bn)}
                          </div>

                          <div className="flex items-center gap-3.5 md:col-span-4">
                            <img
                              src={batch.image}
                              alt={batch.title}
                              loading="lazy"
                              className="h-12 w-12 shrink-0 rounded-full border-2 border-[#D4B483] object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--kh-ink)] group-hover:text-[var(--kh-teal-dark)]">
                                {batch.title}
                              </p>
                              <p className="inline-flex items-center gap-1 truncate text-xs text-[var(--kh-muted)]">
                                <BengalCropIcon
                                  category={batch.category}
                                  className="h-3 w-3 text-[var(--kh-teal)]"
                                />
                                <span>
                                  {cropLabel} · {batch.farmName || batch.operatorName}
                                </span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs md:col-span-2 md:block">
                            <span className="text-[var(--kh-subtle)] md:hidden">
                              {bn ? 'জেলা' : 'District'}
                            </span>
                            <span className="font-medium text-[var(--kh-ink)]">
                              {batch.district}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-[var(--kh-muted)] tabular-nums md:col-span-2 md:block">
                            <span className="text-[var(--kh-subtle)] md:hidden">
                              {bn ? 'সংগ্রহ' : 'Harvest'}
                            </span>
                            <span>{formatHarvestDate(batch.harvestDate, bn)}</span>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-xs tabular-nums md:col-span-2 md:justify-start">
                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, pipIdx) => (
                                <span
                                  key={pipIdx}
                                  className={`h-2 w-2 rounded-full border ${
                                    pipIdx < filledPips
                                      ? 'border-[var(--kh-teal)] bg-[var(--kh-teal)]'
                                      : 'border-[#D9C7AA] bg-white'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-semibold text-[var(--kh-ink)]">
                              {formatNum(batch.availableKg, bn)} {bn ? 'কেজি' : 'kg'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between md:col-span-1 md:justify-end">
                            <span className="text-xs text-[var(--kh-subtle)] md:hidden">
                              {bn ? 'দর' : 'Rate'}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="rounded-lg border border-[#D4B483] bg-[#FFF6E3] px-2 py-0.5 text-xs font-bold text-[var(--kh-ink)] tabular-nums">
                                ৳{formatNum(batch.pricePerKg, bn)}
                              </span>
                              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--kh-orange)] text-white transition-transform group-hover:scale-105">
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  );
}