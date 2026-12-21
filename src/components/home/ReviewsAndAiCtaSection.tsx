"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import type { Batch } from "@/types";

// Keep identical across Navbar, Hero, OpenBatches, and all homepage sections
const PAGE_CONTAINER = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10";

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? "bn-BD" : "en-US");
}

function twineTopPercent(t: number): string {
  // Matches M 0 10 Q 720 68 1440 10 inside viewBox="0 0 1440 72"
  const y = 10 + 116 * t * (1 - t);
  return `${(y / 72) * 100}%`;
}

const PROMPTS = [
  {
    en: "Which mangoes are open right now?",
    bn: "এই মুহূর্তে কোন আমগুলো পাওয়া যাচ্ছে?",
  },
  {
    en: "Compare delivery charges under ৳500/kg",
    bn: "৳৫০০/কেজির নিচে ডেলিভারি চার্জ তুলনা করুন",
  },
  {
    en: "Best harvest batch for a family of 4",
    bn: "৪ জনের পরিবারের জন্য সেরা ব্যাচ কোনটি?",
  },
];

function CourtyardLantern({
  t,
  ropeHeight,
  color,
  glow,
  delay = 0,
  scale = 1,
}: {
  t: number;
  ropeHeight: number;
  color: string;
  glow: string;
  delay?: number;
  scale?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 hidden -translate-x-1/2 origin-top sm:block"
      style={{ left: `${t * 100}%`, top: twineTopPercent(t) }}
      initial={{ rotate: -3 }}
      animate={{ rotate: [3, -3, 3] }}
      transition={{
        duration: 5.2 + delay,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      <div className="mx-auto -mt-[3px] h-1.5 w-1.5 rounded-full bg-[#B59469]" />
      <div
        className="mx-auto w-[1px] bg-[#B59469]/70"
        style={{ height: `${ropeHeight}px` }}
      />
      <div
        className="relative -mt-0.5 flex flex-col items-center"
        style={{ transform: `scale(${scale})` }}
      >
        <div
          className="absolute top-1 h-8 w-8 rounded-full opacity-55 blur-md"
          style={{ backgroundColor: glow }}
        />
        <div className="h-1 w-3 rounded-t-sm bg-[#8E673B]" />
        <div
          className="relative h-8 w-5.5 rounded-[45%] border border-black/10 shadow-sm"
          style={{
            background: `radial-gradient(circle at 38% 35%, #FFFDF5 0%, ${color} 68%, rgba(0,0,0,0.12) 100%)`,
          }}
        >
          <span className="absolute inset-x-1 top-1/3 h-[0.5px] bg-black/10" />
          <span className="absolute inset-x-1 top-2/3 h-[0.5px] bg-black/10" />
        </div>
        <div className="h-1 w-2.5 rounded-b-sm bg-[#8E673B]" />
        <div className="h-2.5 w-[1.5px] bg-[#C46018]/75" />
      </div>
    </motion.div>
  );
}

export default function ReviewsAndAiCtaSection() {
  const router = useRouter();
  const { lang } = useLanguage();
  const bn = lang === "bn";

  const [question, setQuestion] = useState("");
  const [batches, setBatches] = useState<Batch[]>([]);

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
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const districts = new Set(batches.map((b) => b.district));
    return {
      lotCount: batches.length,
      districtCount: districts.size,
    };
  }, [batches]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      router.push("/ai-assistant");
      return;
    }
    router.push(`/ai-assistant?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <section
      className="relative overflow-hidden pt-20 pb-28 sm:pt-24 sm:pb-32 lg:pt-28 lg:pb-36"
      style={{
        background:
          "linear-gradient(180deg, #FCFCFA 0%, #FFFDF8 56%, #EAF2F2 100%)",
      }}
    >
      {/* Overhead twine + lanterns pinned directly to the curve */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[56px] sm:h-[68px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block h-full w-full opacity-60"
        >
          <path
            d="M 0 10 Q 720 68 1440 10"
            fill="none"
            stroke="#B59469"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </svg>

        <CourtyardLantern
          t={0.07}
          ropeHeight={34}
          color="#F4BE63"
          glow="#FDE18E"
          delay={0}
          scale={0.95}
        />
        <CourtyardLantern
          t={0.13}
          ropeHeight={22}
          color="#4AB3B8"
          glow="#8CE0E3"
          delay={1.2}
          scale={0.85}
        />
        <CourtyardLantern
          t={0.89}
          ropeHeight={30}
          color="#E07A2F"
          glow="#F9B57C"
          delay={0.6}
          scale={0.95}
        />
      </div>

      {/* Warm soft morning sun glow behind heading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(244,190,99,0.28) 0%, rgba(255,253,248,0) 72%)",
        }}
      />

      {/* Core centered interactive AI Help Desk */}
      <div className={`${PAGE_CONTAINER} relative z-10`}>
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E3B877]/75 bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-semibold text-[var(--kh-orange-dark)] shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--kh-orange)]" />
            <span>{bn ? "হাটের এআই সহকারী" : "Haat AI harvest desk"}</span>
          </div>

          <h2 className="mt-5 text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--kh-ink)] sm:text-5xl">
            {bn ? "কোন ফসলটি নেবেন ভাবছেন?" : "Not sure which tray to pick?"}
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[var(--kh-muted)] sm:text-base">
            {bn
              ? "বাজেট, জেলা বা পরিবারের সদস্য সংখ্যা লিখে প্রশ্ন করুন — আমাদের সহকারী লাইভ ব্যাচ দেখে এখনই উত্তর দেবে।"
              : "Ask about taste, delivery charges, or harvest dates — our assistant answers straight from today’s live open batches."}
          </p>

          {/* Real interactive ask bar */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border-2 border-[#E3B877]/80 bg-white p-1.5 pl-5 shadow-[0_14px_34px_-20px_rgba(150,90,30,0.4)] transition-colors focus-within:border-[var(--kh-teal)]"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              style={{ outline: "none", boxShadow: "none", border: "none" }}
              placeholder={
                bn
                  ? "যেমন: ৳১০০০ বাজেটে সেরা ব্যাচ কোনটি?"
                  : "e.g. Best mango batch for a family of 4?"
              }
              aria-label={
                bn ? "এআই সহায়ককে প্রশ্ন করুন" : "Ask the harvest assistant"
              }
              className="w-full border-0 bg-transparent text-sm text-[var(--kh-ink)] outline-none ring-0 placeholder:text-[var(--kh-subtle)] focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none"
            />
            <button
              type="submit"
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--kh-orange)] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[var(--kh-orange-dark)] sm:px-6 sm:text-sm"
            >
              <span>{bn ? "জানুন" : "Ask"}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </form>

          {/* Quick-tap prompt suggestions */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {PROMPTS.map((prompt) => {
              const text = bn ? prompt.bn : prompt.en;
              return (
                <Link
                  key={prompt.en}
                  href={`/ai-assistant?q=${encodeURIComponent(text)}`}
                  className="rounded-full border border-[#DFCAA8] bg-[#FFFDF8]/90 px-3.5 py-1.5 text-xs font-medium text-[var(--kh-muted)] transition-colors hover:border-[var(--kh-teal)] hover:bg-[var(--kh-teal-soft)] hover:text-[var(--kh-teal-dark)]"
                >
                  {text}
                </Link>
              );
            })}
          </div>

          {/* Quiet live grounding + verified co-op note */}
          <p className="mt-7 text-xs text-[var(--kh-subtle)] tabular-nums">
            {stats.lotCount > 0
              ? bn
                ? `${formatNum(stats.lotCount, true)}টি খোলা ডালি ও ${formatNum(stats.districtCount, true)}টি জেলার যাচাইকৃত সমবায় তথ্যের ওপর ভিত্তি করে।`
                : `Grounded in ${formatNum(stats.lotCount, false)} live open trays across ${formatNum(stats.districtCount, false)} districts from verified cooperatives.`
              : bn
                ? "রাজশাহী ও দিনাজপুরের যাচাইকৃত কৃষক সমবায়ের লাইভ তথ্যের ওপর ভিত্তি করে।"
                : "Grounded in live batches from verified Rajshahi & Dinajpur cooperatives."}
          </p>
        </div>
      </div>

      {/* Soft pastel Bengal village horizon blending into Footer (#E7F0F0) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 block h-[60px] w-full sm:h-[82px]"
      >
        {/* Distant soft mist hills */}
        <path
          d="M 0 68 Q 280 28 560 62 T 1120 54 T 1440 46 L 1440 96 L 0 96 Z"
          fill="#CFE2E2"
          opacity="0.7"
        />
        {/* Cozy soft-teal village cottages & mango trees */}
        <g>
          <ellipse cx="148" cy="60" rx="34" ry="22" fill="#9EC1C1" />
          <ellipse cx="182" cy="66" rx="22" ry="15" fill="#B2D1D1" />
          <rect
            x="144"
            y="68"
            width="8"
            height="24"
            fill="#9A7243"
            opacity="0.55"
          />

          <polygon points="216,64 246,45 276,64" fill="#5D8A8C" />
          <rect x="224" y="64" width="44" height="26" fill="#FFFDF8" />
          <rect
            x="234"
            y="70"
            width="9"
            height="9"
            rx="1.5"
            fill="#F4BE63"
            opacity="0.9"
          />
          <rect
            x="250"
            y="70"
            width="9"
            height="9"
            rx="1.5"
            fill="#F4BE63"
            opacity="0.6"
          />

          <ellipse cx="1272" cy="62" rx="30" ry="20" fill="#9EC1C1" />
          <rect
            x="1268"
            y="68"
            width="7"
            height="24"
            fill="#9A7243"
            opacity="0.55"
          />
          <polygon points="1164,62 1196,43 1228,62" fill="#5D8A8C" />
          <rect x="1172" y="62" width="48" height="28" fill="#FFFDF8" />
          <rect
            x="1192"
            y="69"
            width="10"
            height="10"
            rx="1.5"
            fill="#F4BE63"
            opacity="0.9"
          />
        </g>
        {/* Seamless edge into Footer */}
        <path d="M 0 86 Q 720 76 1440 86 L 1440 96 L 0 96 Z" fill="#E7F0F0" />
      </svg>
    </section>
  );
}