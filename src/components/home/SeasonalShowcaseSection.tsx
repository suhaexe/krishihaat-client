"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Apple,
  ArrowUpRight,
  Carrot,
  Cherry,
  Citrus,
  Droplets,
  Fish,
  Flame,
  Leaf,
  Sprout,
  Wheat,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const PAGE_CONTAINER = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10";

type Crop = { en: string; bn: string; district: string; dBn: string };
type Season = {
  bn: string;
  en: string;
  gloss: string;
  glossBn: string;
  months: string;
  monthsBn: string;
  bnMonths: string;
  tint: string;
  crops: Crop[];
};

const CROP_ICONS: Record<string, typeof Leaf> = {
  "Himsagar mango": Citrus,
  Lychee: Cherry,
  "Sundarbans honey": Droplets,
  "Fazli mango": Citrus,
  Pineapple: Leaf,
  Jackfruit: Sprout,
  "Padma hilsa": Fish,
  Guava: Apple,
  "Chinigura rice": Wheat,
  "Winter vegetables": Carrot,
  "Date-palm jaggery": Droplets,
  "Sun-dried chili": Flame,
  Watermelon: Citrus,
  "Green mango": Leaf,
};

const SEASONS: Season[] = [
  {
    bn: "গ্রীষ্ম",
    en: "Grishmo",
    gloss: "Summer",
    glossBn: "গ্রীষ্মকাল",
    months: "mid-Apr to mid-Jun",
    monthsBn: "মধ্য এপ্রিল – মধ্য জুন",
    bnMonths: "বৈশাখ – জ্যৈষ্ঠ",
    tint: "#FBD9B5",
    crops: [
      {
        en: "Himsagar mango",
        bn: "হিমসাগর আম",
        district: "Rajshahi",
        dBn: "রাজশাহী",
      },
      { en: "Lychee", bn: "লিচু", district: "Dinajpur", dBn: "দিনাজপুর" },
      {
        en: "Sundarbans honey",
        bn: "সুন্দরবনের মধু",
        district: "Satkhira",
        dBn: "সাতক্ষীরা",
      },
    ],
  },
  {
    bn: "বর্ষা",
    en: "Borsha",
    gloss: "Monsoon",
    glossBn: "বর্ষাকাল",
    months: "mid-Jun to mid-Aug",
    monthsBn: "মধ্য জুন – মধ্য আগস্ট",
    bnMonths: "আষাঢ় – শ্রাবণ",
    tint: "#CDE4E3",
    crops: [
      {
        en: "Fazli mango",
        bn: "ফজলি আম",
        district: "Chapainawabganj",
        dBn: "চাঁপাইনবাবগঞ্জ",
      },
      { en: "Pineapple", bn: "আনারস", district: "Tangail", dBn: "টাঙ্গাইল" },
      { en: "Jackfruit", bn: "কাঁঠাল", district: "Gazipur", dBn: "গাজীপুর" },
    ],
  },
  {
    bn: "শরৎ",
    en: "Shorot",
    gloss: "Autumn",
    glossBn: "শরৎকাল",
    months: "mid-Aug to mid-Oct",
    monthsBn: "মধ্য আগস্ট – মধ্য অক্টোবর",
    bnMonths: "ভাদ্র – আশ্বিন",
    tint: "#DCEBC8",
    crops: [
      {
        en: "Padma hilsa",
        bn: "পদ্মার ইলিশ",
        district: "Munshiganj",
        dBn: "মুন্সীগঞ্জ",
      },
      { en: "Guava", bn: "পেয়ারা", district: "Pirojpur", dBn: "পিরোজপুর" },
    ],
  },
  {
    bn: "হেমন্ত",
    en: "Hemonto",
    gloss: "Late autumn",
    glossBn: "হেমন্তকাল",
    months: "mid-Oct to mid-Dec",
    monthsBn: "মধ্য অক্টোবর – মধ্য ডিসেম্বর",
    bnMonths: "কার্তিক – অগ্রহায়ণ",
    tint: "#F4E3A8",
    crops: [
      {
        en: "Chinigura rice",
        bn: "চিনিগুঁড়া চাল",
        district: "Dinajpur",
        dBn: "দিনাজপুর",
      },
      {
        en: "Winter vegetables",
        bn: "শীতের সবজি",
        district: "Bogura",
        dBn: "বগুড়া",
      },
    ],
  },
  {
    bn: "শীত",
    en: "Sheet",
    gloss: "Winter",
    glossBn: "শীতকাল",
    months: "mid-Dec to mid-Feb",
    monthsBn: "মধ্য ডিসেম্বর – মধ্য ফেব্রুয়ারি",
    bnMonths: "পৌষ – মাঘ",
    tint: "#E1ECF1",
    crops: [
      {
        en: "Date-palm jaggery",
        bn: "খেজুরের গুড়",
        district: "Jashore",
        dBn: "যশোর",
      },
      {
        en: "Sun-dried chili",
        bn: "রোদে শুকানো মরিচ",
        district: "Bogura",
        dBn: "বগুড়া",
      },
      {
        en: "Chinigura rice",
        bn: "চিনিগুঁড়া চাল",
        district: "Dinajpur",
        dBn: "দিনাজপুর",
      },
    ],
  },
  {
    bn: "বসন্ত",
    en: "Boshonto",
    gloss: "Spring",
    glossBn: "বসন্তকাল",
    months: "mid-Feb to mid-Apr",
    monthsBn: "মধ্য ফেব্রুয়ারি – মধ্য এপ্রিল",
    bnMonths: "ফাল্গুন – চৈত্র",
    tint: "#F5D5C8",
    crops: [
      {
        en: "Watermelon",
        bn: "তরমুজ",
        district: "Patuakhali",
        dBn: "পটুয়াখালী",
      },
      {
        en: "Green mango",
        bn: "কাঁচা আম",
        district: "Rajshahi",
        dBn: "রাজশাহী",
      },
      {
        en: "Sundarbans honey",
        bn: "সুন্দরবনের মধু",
        district: "Satkhira",
        dBn: "সাতক্ষীরা",
      },
    ],
  },
];

function seasonIndex(d: Date): number {
  const k = (d.getMonth() + 1) * 100 + d.getDate();
  if (k >= 1215 || k <= 212) return 4;
  if (k <= 413) return 5;
  if (k <= 614) return 0;
  if (k <= 815) return 1;
  if (k <= 1015) return 2;
  return 3;
}

const subscribeNever = () => () => {};

const sn = (a: number) => Math.round(Math.sin(a) * 1e4) / 1e4;
const cs = (a: number) => Math.round(Math.cos(a) * 1e4) / 1e4;

const CX = 180;
const PETAL = "M0 0 C-44 -52 -32 -128 0 -146 C32 -128 44 -52 0 0 Z";

export function SeasonalShowcaseSection() {
  const { lang } = useLanguage();
  const bn = lang === "bn";
  const current = useSyncExternalStore(
    subscribeNever,
    () => seasonIndex(new Date()),
    () => null,
  );
  const [picked, setPicked] = useState<number | null>(null);

  const shown = picked ?? current ?? 4;
  const season = SEASONS[shown];
  const isNow = shown === current;

  return (
    <section
      className="relative overflow-hidden border-t border-dashed border-[#E3B877]/35 py-12 md:py-14"
      style={{
        background: "linear-gradient(180deg, #FCFCFA 0%, #FFF8EA 100%)",
      }}
    >
      <div className={PAGE_CONTAINER}>
        <header className="max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#B8560F]">
            <span className="h-2 w-2 rounded-full bg-[var(--kh-orange)]" />
            {bn ? "ঋতু অনুযায়ী ফসল" : "Crops by season"}
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--kh-ink)] sm:text-5xl">
            {bn ? "হাটের ছয় ঋতু" : "Six Seasons of the Haat"}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[var(--kh-muted)]">
            {bn
              ? "বাংলাদেশের বছরে ছয়টি ঋতু, আর প্রতিটি আনে আলাদা ফসল। একটি পাপড়ি ছুঁয়ে দেখুন কী ফলছে। জ্বলজ্বলে পাপড়িটি এখনকার ঋতু।"
              : "The year in Bangladesh has six seasons, and each one brings different harvests. Tap a petal to see what is growing. The glowing one is now."}
          </p>
        </header>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,400px)_1fr] lg:gap-16">
          <svg
            viewBox="0 0 360 360"
            className="mx-auto h-auto w-full max-w-[360px]"
            role="group"
            aria-label={bn ? "ছয় ঋতুর চক্র" : "Wheel of six seasons"}
          >
            <circle
              cx={CX}
              cy={CX}
              r="166"
              fill="none"
              stroke="#E3B877"
              strokeOpacity="0.55"
              strokeWidth="1.4"
              strokeDasharray="3 7"
            />
            {SEASONS.map((s, i) => {
              const sel = i === shown;
              const rad = (i * 60 * Math.PI) / 180;
              const lx = Math.round((CX + 94 * sn(rad)) * 100) / 100;
              const ly = Math.round((CX - 94 * cs(rad)) * 100) / 100;
              const tx = Math.round((CX + 132 * sn(rad)) * 100) / 100;
              const ty = Math.round((CX - 132 * cs(rad)) * 100) / 100;
              return (
                <g
                  key={s.en}
                  role="button"
                  tabIndex={0}
                  aria-pressed={sel}
                  aria-label={`${s.en}, ${s.gloss}`}
                  className="cursor-pointer outline-none"
                  onClick={() => setPicked(i)}
                  onFocus={() => setPicked(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPicked(i);
                    }
                  }}
                >
                  <path
                    d={PETAL}
                    transform={`translate(${CX} ${CX}) rotate(${i * 60}) scale(${sel ? 1.06 : 1})`}
                    fill={s.tint}
                    stroke={sel ? "#E07A2F" : "#9B7B4A"}
                    strokeWidth={sel ? 3 : 1.4}
                    strokeDasharray={sel ? undefined : "5 4"}
                    strokeLinejoin="round"
                  />
                  <text
                    x={lx}
                    y={ly - 2}
                    textAnchor="middle"
                    fontSize="19"
                    fontWeight="600"
                    fill="#1F2A24"
                  >
                    {s.bn}
                  </text>
                  <text
                    x={lx}
                    y={ly + 15}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#5C5A4E"
                  >
                    {s.en}
                  </text>
                  {i === current && (
                    <g>
                      <circle
                        cx={tx}
                        cy={ty}
                        r="14"
                        fill="#E07A2F"
                        opacity="0.28"
                        className="motion-safe:animate-pulse"
                      />
                      <circle
                        cx={tx}
                        cy={ty}
                        r="6.5"
                        fill="#E07A2F"
                        stroke="#FFFDF8"
                        strokeWidth="2"
                      />
                    </g>
                  )}
                </g>
              );
            })}
            <circle
              cx={CX}
              cy={CX}
              r="36"
              fill="#FFFDF8"
              stroke="#8D6843"
              strokeWidth="1.4"
              strokeDasharray="4 4"
            />
            <text
              x={CX}
              y={CX - 2}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill="#124246"
            >
              {bn ? season.bnMonths.split(" – ")[0] : season.en}
            </text>
            <text
              x={CX}
              y={CX + 13}
              textAnchor="middle"
              fontSize="10"
              fill="#5C5A4E"
            >
              {bn ? season.bnMonths.split(" – ")[1] : season.gloss}
            </text>
          </svg>

          <div
            className="min-w-0 rounded-[26px] border-2 border-dashed border-[#E3B877]/70 bg-[#FFFDF8] p-6 shadow-[0_18px_36px_-26px_rgba(150,90,30,0.55)] md:p-8"
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={shown}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <h3 className="text-4xl font-semibold text-[var(--kh-ink)]">
                    {season.bn}
                  </h3>
                  <span className="text-lg text-[var(--kh-muted)]">
                    {season.en} · {bn ? season.glossBn : season.gloss}
                  </span>
                  {isNow ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kh-teal-soft)] px-3 py-1 text-sm font-semibold text-[var(--kh-teal-dark)]">
                      <span className="h-2 w-2 rounded-full bg-[var(--kh-orange)]" />
                      {bn ? "এখন চলছে" : "In season now"}
                    </span>
                  ) : (
                    current !== null && (
                      <button
                        type="button"
                        onClick={() => setPicked(current)}
                        className="rounded-full border border-dashed border-[var(--kh-teal)] px-3 py-1 text-sm font-semibold text-[var(--kh-teal-dark)] hover:bg-[var(--kh-teal-soft)]"
                      >
                        {bn ? "এখনকার ঋতুতে ফিরুন" : "Back to this season"}
                      </button>
                    )
                  )}
                </div>
                <p className="mt-2 text-[15px] text-[var(--kh-muted)]">
                  {bn ? season.monthsBn : season.months} · {season.bnMonths}
                </p>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {season.crops.map((c) => {
                    const Icon = CROP_ICONS[c.en] ?? Leaf;
                    return (
                    <li key={c.en}>
                      <Link
                        href={`/batches?district=${encodeURIComponent(c.district)}`}
                        className="group flex h-full items-center gap-3 rounded-2xl border border-[#EADFC9] bg-[#FFFBF2] p-4 transition hover:border-[var(--kh-orange)] hover:bg-white"
                      >
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[3px] border-[#C99552]"
                          style={{ background: season.tint }}
                        >
                          <Icon
                            className="h-4 w-4 text-[#124246]"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold leading-snug text-[var(--kh-ink)]">
                            {bn ? c.bn : c.en}
                          </span>
                          <span className="block text-sm text-[var(--kh-muted)]">
                            {bn ? c.dBn : c.district}
                          </span>
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--kh-subtle)] transition group-hover:text-[var(--kh-orange-dark)]" />
                      </Link>
                    </li>
                    );
                  })}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}