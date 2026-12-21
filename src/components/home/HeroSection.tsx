"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Batch } from "@/types";

// Keep identical across Navbar.tsx, HeroSection.tsx, and OpenBatchesSection.tsx
const PAGE_CONTAINER = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10";

function quadBezierY(t: number, y0: number, cy: number, y1: number): number {
  const inv = 1 - t;
  return inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
}

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? "bn-BD" : "en-US");
}

function formatHarvestDate(iso: string, bn: boolean): string {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return iso;
  return new Intl.DateTimeFormat(bn ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(parsed);
}

function SwayingLantern({
  x,
  top,
  ropeHeight,
  color,
  glowColor,
  delay = 0,
  scale = 1,
}: {
  x: string;
  top: string;
  ropeHeight: number;
  color: string;
  glowColor: string;
  delay?: number;
  scale?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute z-0 hidden origin-top sm:block"
      style={{ left: x, top }}
      initial={{ rotate: -3 }}
      animate={{ rotate: [3, -3, 3] }}
      transition={{
        duration: 4.8 + delay,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      <div
        className="mx-auto w-[1px] bg-[#b59469]/70"
        style={{ height: `${ropeHeight}px` }}
      />
      <div
        className="relative -mt-0.5 flex flex-col items-center"
        style={{ transform: `scale(${scale})` }}
      >
        <div
          className="absolute top-1 h-6 w-6 rounded-full opacity-55 blur-md"
          style={{ backgroundColor: glowColor }}
        />
        <div className="h-1 w-3 rounded-t-sm bg-[#8e673b]" />
        <div
          className="relative h-7 w-5 rounded-[45%] border border-black/10 shadow-sm"
          style={{
            background: `radial-gradient(circle at 38% 35%, #fffdf5 0%, ${color} 68%, rgba(0,0,0,0.12) 100%)`,
          }}
        >
          <span className="absolute inset-x-1 top-1/3 h-[0.5px] bg-black/10" />
          <span className="absolute inset-x-1 top-2/3 h-[0.5px] bg-black/10" />
        </div>
        <div className="h-1 w-2.5 rounded-b-sm bg-[#8e673b]" />
        <div className="h-2.5 w-[1.5px] bg-[#c46018]/70" />
      </div>
    </motion.div>
  );
}

function AlponaSunrise() {
  const petals = Array.from({ length: 12 }, (_, i) => i * 30);
  const innerDots = Array.from({ length: 16 }, (_, i) => i * 22.5);

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 440 440"
      className="pointer-events-none absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 select-none sm:h-[580px] sm:w-[580px] lg:h-[660px] lg:w-[660px]"
      initial={{ rotate: 0 }}
      animate={{ rotate: 360 }}
      transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
    >
      <defs>
        <radialGradient id="khAlponaSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E07A2F" stopOpacity="0.24" />
          <stop offset="52%" stopColor="#F4BE63" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FCFCFA" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="220" cy="220" r="210" fill="url(#khAlponaSun)" />

      {/* Outer dashed ring */}
      <circle
        cx="220"
        cy="220"
        r="198"
        fill="none"
        stroke="#1B5E63"
        strokeOpacity="0.24"
        strokeWidth="1.25"
        strokeDasharray="3 7"
      />
      <circle
        cx="220"
        cy="220"
        r="182"
        fill="none"
        stroke="#E07A2F"
        strokeOpacity="0.30"
        strokeWidth="1.2"
      />

      {/* Lotus petals */}
      <g
        fill="#E07A2F"
        fillOpacity="0.04"
        stroke="#E07A2F"
        strokeOpacity="0.36"
        strokeWidth="1.35"
      >
        {petals.map((angle) => (
          <path
            key={`outer-${angle}`}
            d="M 220 40 C 240 78 240 112 220 140 C 200 112 200 78 220 40 Z"
            transform={`rotate(${angle} 220 220)`}
          />
        ))}
      </g>

      {/* Secondary teal scallop ring */}
      <g fill="#1B5E63" fillOpacity="0.24">
        {innerDots.map((angle) => (
          <circle
            key={`dot-${angle}`}
            cx="220"
            cy="92"
            r="3.2"
            transform={`rotate(${angle} 220 220)`}
          />
        ))}
      </g>

      <circle
        cx="220"
        cy="220"
        r="114"
        fill="none"
        stroke="#1B5E63"
        strokeOpacity="0.26"
        strokeWidth="1.25"
      />
      <circle
        cx="220"
        cy="220"
        r="80"
        fill="none"
        stroke="#E07A2F"
        strokeOpacity="0.28"
        strokeWidth="1.1"
        strokeDasharray="5 5"
      />
    </motion.svg>
  );
}

function HaatStallIllustration({
  lotCount,
  districtCount,
  minPrice,
  maxPrice,
  loading,
  bn,
}: {
  lotCount: number;
  districtCount: number;
  minPrice: number;
  maxPrice: number;
  loading: boolean;
  bn: boolean;
}) {
  const awningStripes = [0, 1, 2, 3, 4, 5, 6];
  const bulbs = [104, 148, 192, 236, 280, 324, 368, 412];

  const signLine1 = loading
    ? bn
      ? "লোড হচ্ছে..."
      : "Opening haat..."
    : lotCount > 0
      ? bn
        ? `${formatNum(lotCount, true)}টি ডালি · ${formatNum(districtCount, true)} জেলা`
        : `${formatNum(lotCount, false)} trays · ${formatNum(districtCount, false)} districts`
      : bn
        ? "আজকের হাট"
        : "Today’s haat";

  const signLine2 = loading
    ? "—"
    : minPrice > 0
      ? `৳${formatNum(minPrice, bn)}–${formatNum(maxPrice, bn)}/${bn ? "কেজি" : "kg"}`
      : bn
        ? "সরাসরি খামার"
        : "Direct farm lots";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 w-full max-w-[560px] lg:mr-10 xl:mr-14"
    >
      <AlponaSunrise />

      <svg
        viewBox="0 0 510 380"
        className="relative z-10 h-auto w-full select-none overflow-visible"
        role="img"
        aria-label="Cozy Bengal courtyard haat stall illustration"
      >
        <defs>
          <linearGradient id="bambooGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B8874F" />
            <stop offset="50%" stopColor="#DDB783" />
            <stop offset="100%" stopColor="#A97843" />
          </linearGradient>
          <linearGradient id="counterTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6C596" />
            <stop offset="100%" stopColor="#C89B63" />
          </linearGradient>
          <linearGradient id="signWood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="100%" stopColor="#FFF4DE" />
          </linearGradient>
        </defs>

        {/* Soft ground shadow */}
        <ellipse
          cx="255"
          cy="348"
          rx="192"
          ry="14"
          fill="#9A7243"
          fillOpacity="0.14"
        />

        {/* Back bamboo support posts */}
        <rect
          x="92"
          y="138"
          width="13"
          height="202"
          rx="4"
          fill="url(#bambooGrad)"
        />
        <rect
          x="405"
          y="138"
          width="13"
          height="202"
          rx="4"
          fill="url(#bambooGrad)"
        />
        {[190, 245, 300].map((y) => (
          <g key={y} stroke="#8B5F32" strokeOpacity="0.45" strokeWidth="1.2">
            <line x1="92" y1={y} x2="105" y2={y} />
            <line x1="405" y1={y} x2="418" y2={y} />
          </g>
        ))}

        {/* Soft cream back cloth curtain */}
        <path
          d="M 105 148 L 405 148 L 405 268 Q 330 278 255 268 Q 180 258 105 268 Z"
          fill="#FFFDF7"
          fillOpacity="0.78"
          stroke="#E5D5B9"
          strokeWidth="1"
        />

        {/* Hanging wooden live-data signboard */}
        <g>
          <line
            x1="196"
            y1="142"
            x2="196"
            y2="174"
            stroke="#9A713F"
            strokeWidth="1.4"
          />
          <line
            x1="314"
            y1="142"
            x2="314"
            y2="174"
            stroke="#9A713F"
            strokeWidth="1.4"
          />
          <circle cx="196" cy="176" r="2.6" fill="#C46018" />
          <circle cx="314" cy="176" r="2.6" fill="#C46018" />
          <rect
            x="166"
            y="172"
            width="178"
            height="58"
            rx="12"
            fill="url(#signWood)"
            stroke="#C9A06C"
            strokeWidth="1.8"
          />
          <rect
            x="172"
            y="178"
            width="166"
            height="46"
            rx="8"
            fill="none"
            stroke="#E07A2F"
            strokeOpacity="0.35"
            strokeDasharray="3 3"
          />
          <text
            x="255"
            y="198"
            textAnchor="middle"
            fill="#1A1A1A"
            fontSize="12.5"
            fontWeight="700"
          >
            {signLine1}
          </text>
          <text
            x="255"
            y="216"
            textAnchor="middle"
            fill="#C46018"
            fontSize="11.5"
            fontWeight="600"
          >
            {signLine2}
          </text>
        </g>

        {/* Left basket of golden mangoes */}
        <g transform="translate(132, 232)">
          <ellipse cx="26" cy="24" rx="22" ry="12" fill="#F2B34B" />
          <ellipse cx="14" cy="26" rx="11" ry="8" fill="#E99A2E" />
          <ellipse cx="36" cy="25" rx="11" ry="8" fill="#F7C968" />
          <ellipse cx="25" cy="18" rx="10" ry="7.5" fill="#F7C968" />
          <path d="M 22 11 C 28 3 38 6 33 13 Z" fill="#1B5E63" />
          <path
            d="M 2 28 L 50 28 L 44 46 L 8 46 Z"
            fill="#C69458"
            stroke="#9B6E3A"
            strokeWidth="1.2"
          />
          <line
            x1="4"
            y1="34"
            x2="48"
            y2="34"
            stroke="#9B6E3A"
            strokeWidth="0.9"
            opacity="0.55"
          />
          <line
            x1="6"
            y1="40"
            x2="46"
            y2="40"
            stroke="#9B6E3A"
            strokeWidth="0.9"
            opacity="0.55"
          />
        </g>

        {/* Center jute rice sack */}
        <g transform="translate(226, 239)">
          <path
            d="M 6 12 Q 28 2 50 12 L 54 40 L 2 40 Z"
            fill="#D8BC8E"
            stroke="#A58350"
            strokeWidth="1.2"
          />
          <path
            d="M 10 11 Q 28 16 46 11"
            fill="none"
            stroke="#A58350"
            strokeWidth="1"
          />
          <ellipse cx="28" cy="11" rx="15" ry="4" fill="#F7F1E3" />
          <text
            x="28"
            y="30"
            textAnchor="middle"
            fill="#7D5D31"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="0.06em"
          >
            {bn ? "চাল" : "CHAL"}
          </text>
        </g>

        {/* Right honey jars */}
        <g transform="translate(324, 236)">
          <rect
            x="2"
            y="16"
            width="24"
            height="26"
            rx="8"
            fill="#E07A2F"
            stroke="#A85318"
            strokeWidth="1.1"
          />
          <rect
            x="5"
            y="11"
            width="18"
            height="6"
            rx="2"
            fill="#FFFDF5"
            stroke="#A85318"
            strokeWidth="1"
          />
          <circle cx="14" cy="29" r="5" fill="#FBE6B7" />
          <rect
            x="33"
            y="18"
            width="20"
            height="24"
            rx="5"
            fill="#F4B942"
            stroke="#B78323"
            strokeWidth="1.1"
          />
          <rect x="35" y="13" width="16" height="5" rx="1.5" fill="#1B5E63" />
          <rect
            x="37"
            y="24"
            width="12"
            height="10"
            rx="2"
            fill="#FFFDF7"
            opacity="0.85"
          />
        </g>

        {/* Stall counter body */}
        <rect
          x="74"
          y="272"
          width="362"
          height="14"
          rx="4"
          fill="url(#counterTop)"
          stroke="#9B6E3A"
          strokeWidth="1.2"
        />
        <rect
          x="84"
          y="286"
          width="342"
          height="56"
          rx="3"
          fill="#FFFDF7"
          stroke="#DECBA9"
          strokeWidth="1.3"
        />
        <rect
          x="84"
          y="294"
          width="342"
          height="5"
          fill="#1B5E63"
          opacity="0.9"
        />
        <rect
          x="84"
          y="302"
          width="342"
          height="3"
          fill="#E07A2F"
          opacity="0.85"
        />
        <line
          x1="84"
          y1="322"
          x2="426"
          y2="322"
          stroke="#D7BE96"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Sloped striped cloth awning */}
        <g>
          <path
            d="M 88 76 L 422 76 L 456 138 L 54 138 Z"
            fill="#FFFDF7"
            stroke="#164B4F"
            strokeWidth="1.2"
          />
          {awningStripes.map((i) => {
            const topW = 334 / 7;
            const botW = 402 / 7;
            const tx1 = 88 + i * topW;
            const tx2 = tx1 + topW;
            const bx1 = 54 + i * botW;
            const bx2 = bx1 + botW;
            const isTeal = i % 2 === 0;
            return (
              <g key={i}>
                <polygon
                  points={`${tx1},76 ${tx2},76 ${bx2},138 ${bx1},138`}
                  fill={isTeal ? "#1B5E63" : "#FFFDF7"}
                />
                <path
                  d={`M ${bx1} 138 L ${bx2} 138 A ${botW / 2} 12 0 0 1 ${bx1} 138 Z`}
                  fill={isTeal ? "#164E52" : "#E07A2F"}
                />
              </g>
            );
          })}
          {/* Clean bamboo ridge pole */}
          <rect
            x="78"
            y="68"
            width="354"
            height="10"
            rx="5"
            fill="url(#bambooGrad)"
          />
          <circle cx="78" cy="73" r="6" fill="#C46018" />
          <circle cx="432" cy="73" r="6" fill="#C46018" />
        </g>

        {/* Warm glowing fairy bulbs under awning */}
        <g>
          <path
            d="M 96 150 Q 255 162 414 150"
            fill="none"
            stroke="#9B774D"
            strokeWidth="1"
            opacity="0.7"
          />
          {bulbs.map((bx, i) => (
            <g key={bx}>
              <circle
                cx={bx}
                cy={154 + (i % 2 === 0 ? 1 : 0)}
                r="7"
                fill="#FDE18E"
                opacity="0.5"
              />
              <circle
                cx={bx}
                cy={154 + (i % 2 === 0 ? 1 : 0)}
                r="3.4"
                fill="#FFF8D6"
                stroke="#D99B29"
                strokeWidth="0.8"
              />
            </g>
          ))}
        </g>
      </svg>
    </motion.div>
  );
}

function Bunting({
  flags,
  ratio,
  className,
}: {
  flags: { x: number; y: number }[];
  ratio: string;
  className: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 72"
      preserveAspectRatio={ratio}
      className={`pointer-events-none absolute inset-x-0 top-0 w-full ${className}`}
    >
      <path
        d="M 0 0 Q 360 66 720 0 Q 1080 66 1440 0"
        fill="none"
        stroke="#B38A5C"
        strokeWidth="1.25"
        opacity="0.6"
      />
      {flags.map((pt, i) => (
        <polygon
          key={`${pt.x}-${i}`}
          points={`${pt.x - 7},${pt.y - 0.5} ${pt.x + 7},${pt.y - 0.5} ${pt.x},${pt.y + 13}`}
          fill={i % 2 === 0 ? "#1B5E63" : "#E07A2F"}
        />
      ))}
    </svg>
  );
}

export default function HeroSection() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const bn = lang === "bn";

  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{ success: boolean; batches: Batch[] }>(
          "/api/batches?home=true",
        );
        if (!active) return;
        setBatches(Array.isArray(res.batches) ? res.batches : []);
      } catch {
        if (!active) return;
        setBatches([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const districts = new Set(batches.map((b) => b.district));
    const prices = batches
      .map((b) => b.pricePerKg)
      .filter((p) => typeof p === "number" && p > 0);
    const dated = batches
      .map((b) => ({ iso: b.harvestDate, ts: Date.parse(b.harvestDate) }))
      .filter((d) => !Number.isNaN(d.ts))
      .sort((a, b) => a.ts - b.ts);

    return {
      lotCount: batches.length,
      districtCount: districts.size,
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
      nextHarvestIso: dated[0]?.iso ?? null,
    };
  }, [batches]);

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "operator"
        ? "/dashboard/operator"
        : "/dashboard/user";

  // Both arches pin flush to the navbar edge (y = 0) at x = 0, 720, and 1440
  const leftFlags = [0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((t) => ({
    x: t * 720,
    y: quadBezierY(t, 0, 66, 0),
  }));
  const rightFlags = [0.16, 0.3, 0.44, 0.58, 0.72, 0.86].map((t) => ({
    x: 720 + t * 720,
    y: quadBezierY(t, 0, 66, 0),
  }));
  const allFlags = [...leftFlags, ...rightFlags];

  return (
    <section
      className="kh-hero relative flex items-center overflow-hidden py-16 sm:py-20 lg:py-24"
      style={{
        background:
          "linear-gradient(180deg, #FCFCFA 0%, #FFF9EC 48%, #FFFDF8 82%, #FCFCFA 100%)",
      }}
    >
      {/* Alignment and height rules live here, not in Tailwind classes, so they apply
          even when the dev server has not rebuilt its stylesheet for new class names. */}
      <style>{`
        @media (min-width: 640px) {
          .kh-copy { text-align: center; }
          .kh-copy h1, .kh-copy p { margin-left: auto; margin-right: auto; }
          .kh-cta { justify-content: center; }
        }
        @media (min-width: 1024px) {
          .kh-hero { min-height: calc(100svh - 72px); }
          .kh-copy { text-align: left; }
          .kh-copy h1, .kh-copy p { margin-left: 0; margin-right: 0; }
          .kh-cta { justify-content: flex-start; }
        }
      `}</style>

      {/* Overhead bunting pinned directly onto the bottom edge of the navbar.
          Stretched on wider screens; cropped from the centre on phones so the flags keep their shape. */}
      <Bunting flags={allFlags} ratio="none" className="hidden h-[64px] sm:block" />
      <Bunting flags={allFlags} ratio="xMidYMin slice" className="h-[54px] sm:hidden" />

      {/* Swaying courtyard lanterns (untouched) */}
      <SwayingLantern
        x="2.5%"
        top="0px"
        ropeHeight={36}
        color="#F4B942"
        glowColor="#FDE18E"
        delay={0}
        scale={0.95}
      />
      <SwayingLantern
        x="89%"
        top="0px"
        ropeHeight={48}
        color="#4AB3B8"
        glowColor="#8CE0E3"
        delay={0.9}
        scale={0.92}
      />
      <SwayingLantern
        x="94.5%"
        top="0px"
        ropeHeight={30}
        color="#E07A2F"
        glowColor="#F9B57C"
        delay={1.6}
        scale={1}
      />

      <div className={`${PAGE_CONTAINER} relative z-10`}>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-6">
          {/* Left column */}
          <div className="kh-copy relative z-20 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EBDCC3] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[var(--kh-muted)] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <span className="h-2 w-2 rounded-full bg-[var(--kh-orange)]" />
              <span>
                {bn
                  ? "সকালের হাট · সরাসরি প্রি-অর্ডার"
                  : "Morning haat · direct pre-orders"}
              </span>
            </div>

            <h1
              className="mt-5 font-bold leading-[1.06] tracking-[-0.03em] text-[var(--kh-ink)]"
              style={{ fontSize: "clamp(2.15rem, 7vw, 3.75rem)", maxWidth: "15ch" }}
            >
              {bn
                ? "এই মৌসুমের তাজা ফসল, সরাসরি গ্রামের হাট থেকে।"
                : "This season’s harvest, straight from the village haat."}
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[var(--kh-muted)] sm:text-base">
              {bn
                ? "মধ্যস্বত্বভোগী ছাড়াই যাচাইকৃত কৃষক সমবায়ের ডালি থেকে নির্দিষ্ট দর ও সংগ্রহের তারিখ দেখে ফসল প্রি-অর্ডার করুন।"
                : "Reserve hand-picked cooperative harvests directly before harvest day. Transparent rates per kg, zero middlemen."}
            </p>

            {/* Matching rounded pill buttons */}
            <div className="kh-cta mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <Link
                href="/batches"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--kh-orange)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--kh-orange-dark)] hover:shadow"
              >
                <span>{bn ? "চলমান ডালি দেখুন" : "Browse open trays"}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href={user ? dashboardHref : "/register"}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full border border-[var(--kh-teal)]/35 bg-white/95 px-5 py-3.5 text-sm font-semibold text-[var(--kh-teal-dark)] transition-colors hover:border-[var(--kh-teal)] hover:bg-[var(--kh-teal-soft)]/60"
              >
                <span>
                  {user
                    ? bn
                      ? "ড্যাশবোর্ডে যান"
                      : "Go to dashboard"
                    : bn
                      ? "কৃষক? ফসল যোগ করুন"
                      : "Grower? Add harvest"}
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Non-duplicate live harvest date line */}
            {!loading && stats.nextHarvestIso && (
              <div className="mt-7 inline-flex items-center gap-2 text-xs text-[var(--kh-muted)] tabular-nums">
                <span className="h-2 w-2 rounded-full bg-[var(--kh-teal)]" />
                <span>
                  {bn ? "পরবর্তী সংগ্রহ:" : "Next harvest dispatch:"}{" "}
                  <strong className="font-semibold text-[var(--kh-ink)]">
                    {formatHarvestDate(stats.nextHarvestIso, bn)}
                  </strong>
                </span>
              </div>
            )}
          </div>

          {/* Right column — stall dead-center inside larger Alpona, nudged left */}
          <div className="relative flex items-center justify-center lg:col-span-6 lg:justify-end">
            <HaatStallIllustration
              lotCount={stats.lotCount}
              districtCount={stats.districtCount}
              minPrice={stats.minPrice}
              maxPrice={stats.maxPrice}
              loading={loading}
              bn={bn}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
