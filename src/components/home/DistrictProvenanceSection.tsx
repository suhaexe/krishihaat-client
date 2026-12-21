"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowUpRight, Calendar, Sprout } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import type { Batch } from "@/types";

// Keep identical across Navbar, Hero, OpenBatches, and all homepage sections
const PAGE_CONTAINER = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10";

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? "bn-BD" : "en-US");
}

interface DistrictInfo {
  id: string;
  name: string;
  nameBn: string;
  region: string;
  regionBn: string;
  crop: string;
  cropBn: string;
  season: string;
  seasonBn: string;
  story: string;
  storyBn: string;
  bgTint: string;
  emblem: "rajshahi" | "dinajpur" | "tangail" | "satkhira" | "sylhet";
}

const DISTRICTS: DistrictInfo[] = [
  {
    id: "Rajshahi",
    name: "Rajshahi",
    nameBn: "রাজশাহী",
    region: "Barind Tract",
    regionBn: "বরেন্দ্র অঞ্চল",
    crop: "Himsagar & Langra Mangoes",
    cropBn: "হিমসাগর ও ল্যাংড়া আম",
    season: "May – July",
    seasonBn: "মে – জুলাই",
    story:
      "Tree-ripened orchard lots packed in ventilated bamboo crates within hours of picking, straight from family groves.",
    storyBn:
      "গাছে পাকা বাগানের আম সংগ্রহের কয়েক ঘণ্টার মধ্যেই বাঁশের ঝুড়িতে সাজিয়ে সরাসরি আপনার ঠিকানায় পাঠানো হয়।",
    bgTint: "#FDF1DC",
    emblem: "rajshahi",
  },
  {
    id: "Dinajpur",
    name: "Dinajpur",
    nameBn: "দিনাজপুর",
    region: "North Bengal Plains",
    regionBn: "উত্তরবঙ্গের সমতল",
    crop: "Bombay Lychee & Chinigura Rice",
    cropBn: "বোম্বাই লিচু ও চিনিগুঁড়া চাল",
    season: "May – Jun · Nov – Jan",
    seasonBn: "মে – জুন · নভেম্বর – জানুয়ারি",
    story:
      "Cool northern mornings yield cluster-picked red lychees in summer and unpolished aromatic Chinigura rice in winter.",
    storyBn:
      "উত্তরের মিষ্টি সকালে গ্রীষ্মে গাছের থোকা লিচু আর শীতে সুগন্ধি অপ্রক্রিয়াজাত চিনিগুঁড়া চাল আসে এই জেলা থেকে।",
    bgTint: "#E9F2EE",
    emblem: "dinajpur",
  },
  {
    id: "Tangail",
    name: "Tangail",
    nameBn: "টাঙ্গাইল",
    region: "Madhupur Basin",
    regionBn: "মধুপুর অববাহিকা",
    crop: "Pineapples, Greens & Jaggery",
    cropBn: "আনারস, শাকসবজি ও গুড়",
    season: "Jun – Aug · Nov",
    seasonBn: "জুন – আগস্ট · নভেম্বর",
    story:
      "Red-soil highlands around Madhupur supply sweet summer fruit and crisp dawn-cut vegetables delivered fresh to Dhaka.",
    storyBn:
      "মধুপুরের লালমাটি থেকে গ্রীষ্মে রসালো ফল ও ভোরে কাটা টাটকা শাকসবজি দ্রুত পৌঁছে যায় ঢাকায়।",
    bgTint: "#EAF3F3",
    emblem: "tangail",
  },
  {
    id: "Satkhira",
    name: "Satkhira",
    nameBn: "সাতক্ষীরা",
    region: "Sundarbans Belt",
    regionBn: "সুন্দরবন অঞ্চল",
    crop: "Raw Khalisha Honey & Mangoes",
    cropBn: "খাঁটি খলিশা মধু ও আম",
    season: "April – June",
    seasonBn: "এপ্রিল – জুন",
    story:
      "Unfiltered wildflower honey harvested carefully by traditional mawalis along the Sundarbans mangrove edge.",
    storyBn:
      "সুন্দরবনের প্রান্তে ঐতিহ্যবাহী মৌয়ালদের সংগ্রহ করা খাঁটি খলিশা ফুলের মধু সরাসরি কাঁচের বয়ামে সিল করা হয়।",
    bgTint: "#FCEFD4",
    emblem: "satkhira",
  },
  {
    id: "Sylhet",
    name: "Sylhet",
    nameBn: "সিলেট",
    region: "Haor & Hill Foothills",
    regionBn: "হাওর ও পাহাড়ি ঢাল",
    crop: "Citrus, Tea & Haor Produce",
    cropBn: "সাতকরা, চা ও হাওরের ফসল",
    season: "Aug – Nov",
    seasonBn: "আগস্ট – নভেম্বর",
    story:
      "Misty rainfall across green slopes and freshwater haors produces fragrant citrus, spices, and small-lot harvests.",
    storyBn:
      "সবুজ পাহাড়ি ঢাল ও হাওরের মিষ্টি জলে গড়ে ওঠে সুগন্ধি লেবু, মসলা ও মৌসুমি ছোট লটের ফসল।",
    bgTint: "#E6F1ED",
    emblem: "sylhet",
  },
];

function EmblemIllustration({ type }: { type: DistrictInfo["emblem"] }) {
  return (
    <svg
      viewBox="0 0 88 88"
      className="h-16 w-16 sm:h-[72px] sm:w-[72px]"
      aria-hidden="true"
    >
      {type === "rajshahi" && (
        <g>
          <path
            d="M 42 24 C 48 14, 62 16, 56 28 C 50 30, 44 28, 42 24 Z"
            fill="#1B5E63"
          />
          <path
            d="M 40 24 C 34 17, 24 20, 28 29 C 32 31, 38 29, 40 24 Z"
            fill="#2B7A7F"
          />
          <ellipse
            cx="36"
            cy="48"
            rx="14"
            ry="18"
            transform="rotate(-14 36 48)"
            fill="#F2A93B"
            stroke="#B8701A"
            strokeWidth="1.4"
          />
          <ellipse
            cx="53"
            cy="50"
            rx="13"
            ry="17"
            transform="rotate(14 53 50)"
            fill="#E07A2F"
            stroke="#9F4E14"
            strokeWidth="1.4"
          />
          <ellipse
            cx="32"
            cy="42"
            rx="3.5"
            ry="6"
            transform="rotate(-14 32 42)"
            fill="#FFE5A8"
            opacity="0.7"
          />
        </g>
      )}

      {type === "dinajpur" && (
        <g>
          <path
            d="M 32 66 Q 28 42 36 22"
            fill="none"
            stroke="#B78323"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M 44 66 Q 44 40 44 18"
            fill="none"
            stroke="#B78323"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {[28, 36, 44].map((y) => (
            <g key={y}>
              <ellipse
                cx="31"
                cy={y}
                rx="3.5"
                ry="2"
                transform={`rotate(-30 31 ${y})`}
                fill="#E8B043"
              />
              <ellipse
                cx="48"
                cy={y - 2}
                rx="3.5"
                ry="2"
                transform={`rotate(30 48 ${y - 2})`}
                fill="#E8B043"
              />
            </g>
          ))}
          <circle
            cx="56"
            cy="54"
            r="9"
            fill="#D1493B"
            stroke="#8C281E"
            strokeWidth="1.2"
          />
          <circle
            cx="46"
            cy="58"
            r="8"
            fill="#E05C4B"
            stroke="#8C281E"
            strokeWidth="1.2"
          />
          <circle cx="54" cy="50" r="1.3" fill="#FFB3A8" />
          <path d="M 52 45 C 56 37, 66 38, 62 46 Z" fill="#1B5E63" />
        </g>
      )}

      {type === "tangail" && (
        <g>
          <path
            d="M 18 62 Q 44 46 70 62 L 70 68 L 18 68 Z"
            fill="#1B5E63"
            opacity="0.2"
          />
          <path d="M 44 16 L 39 29 L 44 25 L 49 29 Z" fill="#1B5E63" />
          <path d="M 34 22 L 40 31 L 33 30 Z" fill="#2A7A7F" />
          <path d="M 54 22 L 48 31 L 55 30 Z" fill="#2A7A7F" />
          <ellipse
            cx="44"
            cy="48"
            rx="14.5"
            ry="17.5"
            fill="#F2B34B"
            stroke="#A6711C"
            strokeWidth="1.4"
          />
          <path
            d="M 34 40 L 54 54 M 32 48 L 48 62 M 38 35 L 55 47"
            stroke="#C47D1D"
            strokeWidth="1"
            opacity="0.55"
          />
          <path
            d="M 54 40 L 34 54 M 56 48 L 40 62 M 50 35 L 33 47"
            stroke="#C47D1D"
            strokeWidth="1"
            opacity="0.55"
          />
        </g>
      )}

      {type === "satkhira" && (
        <g>
          <path
            d="M 24 52 C 18 34, 34 24, 36 42 Z"
            fill="#1B5E63"
            opacity="0.88"
          />
          <path
            d="M 30 34 L 58 34 C 66 44, 65 64, 44 65 C 23 64, 22 44, 30 34 Z"
            fill="#E07A2F"
            stroke="#994812"
            strokeWidth="1.4"
          />
          <rect
            x="33"
            y="28"
            width="22"
            height="7"
            rx="3"
            fill="#FFFDF5"
            stroke="#994812"
            strokeWidth="1.2"
          />
          <path
            d="M 36 35 Q 38 45 41 42 Q 44 39 46 48 Q 49 41 53 41 L 53 35 Z"
            fill="#F6BE42"
          />
          <polygon
            points="44,50 49,53 49,58 44,61 39,58 39,53"
            fill="#FBE6B7"
            opacity="0.92"
          />
        </g>
      )}

      {type === "sylhet" && (
        <g>
          <path
            d="M 16 54 Q 34 34 54 50 Q 64 42 72 52 L 72 66 L 16 66 Z"
            fill="#1B5E63"
            opacity="0.2"
          />
          <path
            d="M 38 27 Q 35 22 39 18"
            fill="none"
            stroke="#1B5E63"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 46 26 Q 43 21 47 17"
            fill="none"
            stroke="#1B5E63"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 30 36 L 56 36 C 56 54, 49 60, 43 60 C 37 60, 30 54, 30 36 Z"
            fill="#FFFFFF"
            stroke="#1B5E63"
            strokeWidth="1.5"
          />
          <path
            d="M 55 40 C 63 40, 63 50, 54 50"
            fill="none"
            stroke="#1B5E63"
            strokeWidth="1.5"
          />
          <ellipse
            cx="43"
            cy="36"
            rx="12"
            ry="2.8"
            fill="#E07A2F"
            opacity="0.82"
          />
          <path
            d="M 26 62 L 60 62"
            stroke="#C9A06C"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

export default function DistrictProvenanceSection() {
  const { lang } = useLanguage();
  const bn = lang === "bn";

  const [selectedId, setSelectedId] = useState<string>("Rajshahi");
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

  const liveCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of batches) {
      counts[b.district] = (counts[b.district] || 0) + 1;
    }
    return counts;
  }, [batches]);

  const activeDistrict =
    DISTRICTS.find((d) => d.id === selectedId) ?? DISTRICTS[0];
  const activeLiveCount = liveCounts[activeDistrict.id] ?? 0;

  return (
    <section
      className="relative overflow-hidden border-t border-dashed border-[#E3B877]/35 pt-12 pb-14 sm:pt-14 sm:pb-16"
      style={{
        background:
          "linear-gradient(180deg, #FFF8EA 0%, #FFFDF8 55%, #FCFCFA 100%)",
      }}
    >
      <div className={PAGE_CONTAINER}>
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--kh-orange-dark)]">
              <span className="h-2 w-2 rounded-full bg-[var(--kh-orange)]" />
              <span>
                {bn ? "প্রতিটি ফসলের ঠিকানা" : "Where every crate begins"}
              </span>
            </div>

            <h2 className="mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[var(--kh-ink)] sm:text-[2.4rem]">
              {bn ? "জেলার ফসল চিহ্ন" : "Harvests across five districts"}
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--kh-muted)] sm:text-[15px]">
              {bn
                ? "যেকোনো জেলার চিহ্নে ট্যাপ করে দেখে নিন মৌসুমি ফসল ও খোলা ডালির সংখ্যা।"
                : "Select any district emblem to see its signature crop, harvest season, and live trays."}
            </p>
          </div>

          <Link
            href="/batches"
            className="hidden w-fit shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--kh-teal)]/35 bg-white px-4 py-2 text-xs font-semibold text-[var(--kh-teal-dark)] transition-colors hover:border-[var(--kh-teal)] hover:bg-[var(--kh-teal-soft)]/55 lg:inline-flex"
          >
            <span>{bn ? "সব জেলা দেখুন" : "Browse all districts"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Full-width strip of 5 circular district medallions */}
        <div className="mt-12 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {DISTRICTS.map((d) => {
            const isActive = d.id === selectedId;
            const hasLive = (liveCounts[d.id] ?? 0) > 0;

            return (
              <motion.button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 360, damping: 24 }}
                className="group flex flex-col items-center text-center focus-visible:outline-none"
              >
                {/* Outer dashed halo ring */}
                <div
                  className={`relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed p-1.5 transition-all duration-300 sm:h-32 sm:w-32 ${
                    isActive
                      ? "border-[var(--kh-teal)] bg-[#EAF2F2]/60 shadow-[0_8px_22px_rgba(27,94,99,0.16)]"
                      : "border-[#DFCAA8] bg-transparent group-hover:border-[var(--kh-orange)]"
                  }`}
                >
                  {/* Inner warm medallion disc */}
                  <div
                    className="flex h-full w-full items-center justify-center rounded-full border border-white/80 shadow-inner"
                    style={{ backgroundColor: d.bgTint }}
                  >
                    <EmblemIllustration type={d.emblem} />
                  </div>

                  {/* Tiny live tray dot indicator */}
                  {hasLive && (
                    <span
                      title={bn ? "খোলা লট আছে" : "Live trays available"}
                      className={`absolute right-1.5 bottom-1.5 h-3.5 w-3.5 rounded-full border-2 border-white ${
                        isActive
                          ? "bg-[var(--kh-orange)]"
                          : "bg-[var(--kh-teal)]"
                      }`}
                    />
                  )}
                </div>

                {/* District label */}
                <span
                  className={`mt-3 text-sm font-bold transition-colors sm:text-[15px] ${
                    isActive
                      ? "text-[var(--kh-teal-dark)]"
                      : "text-[var(--kh-ink)] group-hover:text-[var(--kh-orange-dark)]"
                  }`}
                >
                  {bn ? d.nameBn : d.name}
                </span>

                <span className="mt-0.5 text-[11px] font-medium text-[var(--kh-subtle)]">
                  {bn ? d.seasonBn : d.season}
                </span>

                {/* Subtle active indicator pill */}
                <span
                  className={`mt-2 h-[3px] w-8 rounded-full transition-all duration-300 ${
                    isActive
                      ? "bg-[var(--kh-orange)] opacity-100"
                      : "bg-transparent opacity-0"
                  }`}
                />
              </motion.button>
            );
          })}

          {/* 6th slot on phone & tablet only — keeps desktop 5-column row untouched */}
          <Link
            href="/batches"
            className="group flex flex-col items-center text-center focus-visible:outline-none lg:hidden"
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-[var(--kh-teal)]/45 bg-white p-1.5 transition-all duration-300 group-hover:border-[var(--kh-teal)] group-hover:bg-[var(--kh-teal-soft)]/40 sm:h-32 sm:w-32">
              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-full bg-[var(--kh-teal-soft)]/55 px-2 transition-colors group-hover:bg-[var(--kh-teal-soft)]">
                <ArrowUpRight className="h-5 w-5 text-[var(--kh-teal-dark)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                <span className="whitespace-nowrap text-[11px] font-semibold text-[var(--kh-teal-dark)]">
                  {bn ? "সব জেলা দেখুন" : "Browse all"}
                </span>
              </div>
            </div>
            <span className="mt-3 whitespace-nowrap text-sm font-bold text-[var(--kh-teal-dark)] transition-colors group-hover:text-[var(--kh-orange-dark)] sm:text-[15px]">
              {bn ? "সব ব্যাচ" : "All districts"}
            </span>
            <span className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-[var(--kh-subtle)]">
              {bn ? "সম্পূর্ণ তালিকা" : "Full harvest list"}
            </span>
            <span className="mt-2 h-[3px] w-8 rounded-full bg-transparent" />
          </Link>
        </div>

        {/* Single smooth horizontal detail strip */}
        <div className="mt-6">
          <AnimatePresence mode="wait">
            <motion.article
              key={activeDistrict.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-start justify-between gap-6 rounded-[26px] border border-dashed border-[#DFCAA8] bg-[#FFFDF5] p-6 shadow-[0_4px_20px_rgba(166,126,68,0.06)] sm:p-7 lg:flex-row lg:items-center lg:gap-8"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-semibold text-[var(--kh-orange-dark)]">
                    {bn ? activeDistrict.regionBn : activeDistrict.region}
                  </span>
                  <span className="text-[#D7C2A0]">·</span>
                  <h3 className="text-xl font-bold tracking-[-0.02em] text-[var(--kh-ink)] sm:text-2xl">
                    {bn ? activeDistrict.nameBn : activeDistrict.name}
                  </h3>
                  {activeLiveCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4F1] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--kh-teal-dark)] tabular-nums">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--kh-teal)]" />
                      {bn
                        ? `${formatNum(activeLiveCount, true)}টি খোলা ডালি`
                        : `${formatNum(activeLiveCount, false)} live ${
                            activeLiveCount === 1 ? "tray" : "trays"
                          }`}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-[var(--kh-muted)]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--kh-ink)]">
                    <Sprout className="h-3.5 w-3.5 text-[var(--kh-teal)]" />
                    {bn ? activeDistrict.cropBn : activeDistrict.crop}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[var(--kh-orange)]" />
                    {bn ? activeDistrict.seasonBn : activeDistrict.season}
                  </span>
                </div>

                <p className="max-w-2xl text-sm leading-relaxed text-[var(--kh-muted)]">
                  {bn ? activeDistrict.storyBn : activeDistrict.story}
                </p>
              </div>

              <Link
                href={`/batches?district=${encodeURIComponent(activeDistrict.id)}`}
                className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--kh-orange)] px-5 py-3 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[var(--kh-orange-dark)] hover:shadow"
              >
                <span>
                  {bn
                    ? `${activeDistrict.nameBn}-এর ডালি দেখুন`
                    : `Explore ${activeDistrict.name} lots`}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
