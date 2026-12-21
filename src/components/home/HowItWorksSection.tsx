"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const PAGE_CONTAINER = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10";

/** Stops sit at these positions (percent) along the river */
const STOPS = [12.5, 37.5, 62.5, 87.5];
const FROM = 6;
const TO = 94;
const RIVER_H = 120;
const RAIL_W = 56;

const wave = (pct: number) => Math.sin((pct / 100) * Math.PI * 4);
const riverY = (pct: number) => 60 + 16 * wave(pct);
const railX = (pct: number) => RAIL_W / 2 + 10 * wave(pct);

function samples(): number[] {
  return Array.from({ length: 51 }, (_, i) => i * 2);
}
const H_PATH = samples()
  .map((p, i) => `${i === 0 ? "M" : "L"}${p * 10} ${riverY(p).toFixed(1)}`)
  .join(" ");
const V_PATH = samples()
  .map((p, i) => `${i === 0 ? "M" : "L"}${railX(p).toFixed(1)} ${p * 4}`)
  .join(" ");

/* ---------- Illustrations ---------- */
const OUT = "#8A521D";

function TrayArt() {
  return (
    <svg viewBox="0 0 120 100" className="h-full w-auto" aria-hidden="true">
      <ellipse cx="60" cy="90" rx="42" ry="5" fill="#000" opacity="0.07" />
      <path
        d="M18 62 Q60 106 102 62 Z"
        fill="#C99552"
        stroke={OUT}
        strokeWidth="2"
      />
      <circle
        cx="42"
        cy="52"
        r="13"
        fill="#F2A33A"
        stroke="#C46018"
        strokeWidth="2"
      />
      <path
        d="M42 39 q6 -8 14 -6"
        stroke="#4A5A1C"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M62 50 Q82 40 92 58"
        stroke="#E8B923"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M60 56 q12 -16 24 -8"
        stroke="#C0392B"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="60"
        cy="62"
        rx="42"
        ry="7"
        fill="#E3B877"
        stroke={OUT}
        strokeWidth="2"
      />
    </svg>
  );
}

function ScaleArt() {
  return (
    <svg viewBox="0 0 120 100" className="h-full w-auto" aria-hidden="true">
      <path d="M60 4 V22" stroke="#8D6843" strokeWidth="2" />
      <rect x="16" y="20" width="88" height="5" rx="2.5" fill="#5A3E1E" />
      <circle cx="60" cy="22" r="5" fill="#B9812F" />
      <g stroke="#8D6843" strokeWidth="1.4">
        <path d="M20 24 L6 62 M20 24 L34 62 M100 24 L86 62 M100 24 L114 62" />
      </g>
      <path
        d="M2 62 Q20 82 38 62 Z"
        fill="#C99552"
        stroke={OUT}
        strokeWidth="2"
      />
      <path
        d="M82 62 Q100 82 118 62 Z"
        fill="#C99552"
        stroke={OUT}
        strokeWidth="2"
      />
      <circle
        cx="14"
        cy="55"
        r="8"
        fill="#F2A33A"
        stroke="#C46018"
        strokeWidth="2"
      />
      <circle
        cx="28"
        cy="56"
        r="7"
        fill="#F2A33A"
        stroke="#C46018"
        strokeWidth="2"
      />
      <path
        d="M90 62 L92 48 H108 L110 62 Z"
        fill="#4A4A47"
        stroke="#2C2C2A"
        strokeWidth="1.6"
      />
      <circle
        cx="100"
        cy="45"
        r="3"
        fill="none"
        stroke="#2C2C2A"
        strokeWidth="1.6"
      />
      <text
        x="100"
        y="59"
        textAnchor="middle"
        fontSize="9"
        fontWeight="600"
        fill="#FFB36B"
      >
        5
      </text>
    </svg>
  );
}

function PotArt() {
  return (
    <svg viewBox="0 0 120 100" className="h-full w-auto" aria-hidden="true">
      <ellipse cx="60" cy="92" rx="32" ry="5" fill="#000" opacity="0.07" />
      <path
        d="M32 52 Q26 90 60 91 Q94 90 88 52 Z"
        fill="#D2824A"
        stroke="#8A3F14"
        strokeWidth="2"
      />
      <ellipse
        cx="60"
        cy="52"
        rx="28"
        ry="7"
        fill="#E39A62"
        stroke="#8A3F14"
        strokeWidth="2"
      />
      <rect x="51" y="49" width="18" height="5" rx="2.5" fill="#5A2A0C" />
      <path
        d="M38 70 Q60 80 82 70"
        stroke="#FFF1D8"
        strokeWidth="3"
        strokeDasharray="4 4"
        fill="none"
      />
      <circle
        cx="60"
        cy="30"
        r="11"
        fill="#F2C230"
        stroke="#B8860B"
        strokeWidth="2"
      />
      <text
        x="60"
        y="35"
        textAnchor="middle"
        fontSize="14"
        fontWeight="700"
        fill="#7A4B1E"
      >
        ৳
      </text>
      <path
        d="M79 66 v-6 a6 6 0 0 1 12 0 v6"
        stroke="#1B5E63"
        strokeWidth="3.5"
        fill="none"
      />
      <rect
        x="75"
        y="65"
        width="20"
        height="16"
        rx="3.5"
        fill="#1B5E63"
        stroke="#124246"
        strokeWidth="1.5"
      />
      <circle cx="85" cy="73" r="2.4" fill="#FCF8EE" />
    </svg>
  );
}

function HomeArt() {
  return (
    <svg viewBox="0 0 120 100" className="h-full w-auto" aria-hidden="true">
      <ellipse cx="60" cy="92" rx="44" ry="5" fill="#000" opacity="0.07" />
      <rect
        x="28"
        y="48"
        width="64"
        height="42"
        fill="#F3E2BE"
        stroke={OUT}
        strokeWidth="2"
      />
      <path
        d="M18 51 L60 20 L102 51 Z"
        fill="#1B5E63"
        stroke="#124246"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="52"
        y="62"
        width="16"
        height="28"
        rx="2"
        fill="#B9812F"
        stroke="#7A4B1E"
        strokeWidth="2"
      />
      <rect
        x="34"
        y="58"
        width="12"
        height="12"
        fill="#FDEBD6"
        stroke="#7A4B1E"
        strokeWidth="2"
      />
      <line
        x1="80"
        y1="48"
        x2="80"
        y2="58"
        stroke="#8D6843"
        strokeWidth="1.6"
      />
      <ellipse
        cx="80"
        cy="64"
        rx="5"
        ry="6.5"
        fill="#E07A2F"
        stroke="#C46018"
        strokeWidth="1.5"
      />
      <path
        d="M94 82 Q102 96 110 82 Z"
        fill="#C99552"
        stroke={OUT}
        strokeWidth="1.8"
      />
      <circle
        cx="98"
        cy="79"
        r="5"
        fill="#F2A33A"
        stroke="#C46018"
        strokeWidth="1.5"
      />
      <circle
        cx="107"
        cy="79"
        r="5"
        fill="#E8B923"
        stroke="#B8860B"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function BoatArt() {
  return (
    <svg
      width="38"
      height="31"
      viewBox="0 0 34 28"
      fill="none"
      aria-hidden="true"
    >
      <path d="M17 1 L31 15 H17 Z" fill="#1B5E63" />
      <path d="M15 5 L4 15 H15 Z" fill="#124246" />
      <path d="M2 16 H32 L27 25 H7 Z" fill="#E07A2F" />
    </svg>
  );
}

/* ---------- Content ---------- */
const STEPS = [
  {
    Art: TrayArt,
    en: {
      title: "Choose a Harvest",
      desc: "Browse open batches from verified farmer groups. Filter by crop, district or price per kg.",
    },
    bn: {
      title: "ফসল বেছে নিন",
      desc: "যাচাই করা কৃষক দলের খোলা ব্যাচ দেখুন। ফসল, জেলা বা কেজিপ্রতি দাম দিয়ে খুঁজুন।",
    },
  },
  {
    Art: ScaleArt,
    en: {
      title: "Pre-order in kg",
      desc: "Pick how many kilos you want, at or above the farmer’s minimum. The total is worked out on the server, delivery included.",
    },
    bn: {
      title: "কেজিতে প্রি-অর্ডার করুন",
      desc: "কৃষকের ন্যূনতম সীমা মেনে কত কেজি চান বেছে নিন। ডেলিভারিসহ মোট দাম সার্ভারে হিসাব হয়।",
    },
  },
  {
    Art: PotArt,
    en: {
      title: "Pay Securely",
      desc: "Pay online with SSLCommerz. Your kilos are reserved only after the payment is verified.",
    },
    bn: {
      title: "নিরাপদে পেমেন্ট করুন",
      desc: "SSLCommerz-এ অনলাইনে পেমেন্ট করুন। পেমেন্ট যাচাই হলেই আপনার কেজি সংরক্ষিত হয়।",
    },
  },
  {
    Art: HomeArt,
    en: {
      title: "Get It Delivered After Harvest",
      desc: "The farmer picks, dispatches and delivers. Follow the status in your dashboard. If a harvest fails, your payment is marked for refund.",
    },
    bn: {
      title: "ফসল কাটার পর ডেলিভারি পান",
      desc: "কৃষক ফসল তুলে পাঠান ও পৌঁছে দেন। ড্যাশবোর্ডে অবস্থা দেখুন। ফসল নষ্ট হলে পেমেন্ট ফেরতের জন্য চিহ্নিত হয়।",
    },
  },
];

/* ---------- Helpers ---------- */
function useStopActive(progress: MotionValue<number>, pct: number) {
  const t = (pct - FROM) / (TO - FROM);
  return useTransform(progress, [Math.max(0, t - 0.1), t], [0, 1]);
}

function Marker({
  progress,
  pct,
  n,
  style,
}: {
  progress: MotionValue<number>;
  pct: number;
  n: number;
  style: React.CSSProperties;
}) {
  const active = useStopActive(progress, pct);
  const bg = useTransform(active, [0, 1], ["#E4D3B3", "#E07A2F"]);
  const scale = useTransform(active, [0, 1], [0.9, 1.12]);
  return (
    <motion.span
      className="absolute z-10 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[#FFFDF8] text-sm font-bold text-white shadow-[0_6px_14px_-6px_rgba(120,70,20,0.55)]"
      style={{ ...style, backgroundColor: bg, scale }}
    >
      {n}
    </motion.span>
  );
}

function Lit({
  progress,
  pct,
  children,
  className = "",
}: {
  progress: MotionValue<number>;
  pct: number;
  children: ReactNode;
  className?: string;
}) {
  const active = useStopActive(progress, pct);
  const opacity = useTransform(active, [0, 1], [0.42, 1]);
  const y = useTransform(active, [0, 1], [12, 0]);
  return (
    <motion.div className={className} style={{ opacity, y }}>
      {children}
    </motion.div>
  );
}

function StepCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="h-full rounded-[22px] border border-[#EADFC9] bg-[#FFFDF8] p-5 shadow-[0_14px_30px_-22px_rgba(150,90,30,0.5)]">
      <h3 className="text-[19px] font-semibold leading-snug text-[#1F2A24]">
        {title}
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-[#5C5A4E]">{desc}</p>
    </div>
  );
}

/* ---------- Section ---------- */
export default function HowItWorksSection() {
  const { lang } = useLanguage();
  const bn = lang === "bn";
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 60%"],
  });
  const still = useMotionValue(1);
  const progress = reduce ? still : scrollYProgress;

  const pos = useTransform(progress, (p) => FROM + (TO - FROM) * p);
  const boatLeft = useTransform(pos, (x) => `${x}%`);
  const boatTop = useTransform(pos, (x) => riverY(x) - 22);
  const boatTilt = useTransform(pos, (x) => {
    const slope =
      (16 * Math.cos((x / 100) * Math.PI * 4) * ((4 * Math.PI) / 100)) / 13;
    return (Math.atan(slope) * 180) / Math.PI;
  });
  const railTop = useTransform(pos, (x) => `${x}%`);
  const railLeft = useTransform(pos, (x) => railX(x) - 19);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden border-t border-dashed border-[#E3B877]/35 py-12 md:py-14"
      style={{
        background:
          "linear-gradient(180deg, #FCFCFA 0%, #FFF8EA 50%, #FCFCFA 100%)",
      }}
    >
      <div className={PAGE_CONTAINER}>
        <header className="max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-semibold text-[#B8560F]">
            <span className="h-2 w-2 rounded-full bg-[var(--kh-orange)]" />
            {bn ? "মাঠ থেকে আপনার দরজায়" : "From the field to your door"}
          </p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--kh-ink)] sm:text-5xl">
            {bn ? "কৃষিহাট যেভাবে কাজ করে" : "How KrishiHaat Works"}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-[var(--kh-muted)]">
            {bn
              ? "ফসল বেছে নেওয়া থেকে বাড়িতে পৌঁছানো, চারটি ধাপ। স্ক্রল করে নৌকার সাথে চলুন।"
              : "Four stops, from picking a harvest to having it at your door. Scroll and follow the boat."}
          </p>
        </header>

        {/* Desktop: river runs left to right */}
        <div className="mt-14 hidden md:block">
          <div className="grid grid-cols-4">
            {STEPS.map((s, i) => (
              <Lit
                key={i}
                progress={progress}
                pct={STOPS[i]}
                className="flex h-[120px] items-end justify-center px-3"
              >
                <div className="h-[104px]">
                  <s.Art />
                </div>
              </Lit>
            ))}
          </div>

          <div className="relative" style={{ height: RIVER_H }}>
            <svg
              viewBox={`0 0 1000 ${RIVER_H}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              aria-hidden="true"
            >
              <path
                d={H_PATH}
                fill="none"
                stroke="#CFE3E2"
                strokeWidth="30"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={H_PATH}
                fill="none"
                stroke="#1B5E63"
                strokeOpacity="0.45"
                strokeWidth="2"
                strokeDasharray="2 9"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {STEPS.map((_, i) => (
              <Marker
                key={i}
                progress={progress}
                pct={STOPS[i]}
                n={i + 1}
                style={{
                  left: `${STOPS[i]}%`,
                  top: riverY(STOPS[i]) - 20,
                  marginLeft: -20,
                }}
              />
            ))}
            <motion.div
              className="pointer-events-none absolute z-20"
              style={{
                left: boatLeft,
                top: boatTop,
                rotate: boatTilt,
                marginLeft: -19,
              }}
              aria-hidden="true"
            >
              <BoatArt />
            </motion.div>
          </div>

          <div className="grid grid-cols-4">
            {STEPS.map((s, i) => (
              <Lit key={i} progress={progress} pct={STOPS[i]} className="px-3">
                <StepCard
                  title={bn ? s.bn.title : s.en.title}
                  desc={bn ? s.bn.desc : s.en.desc}
                />
              </Lit>
            ))}
          </div>
        </div>

        {/* Phone: river runs top to bottom */}
        <ol className="relative mt-12 grid auto-rows-fr md:hidden">
          <div
            className="absolute inset-y-0 left-0"
            style={{ width: RAIL_W }}
            aria-hidden="true"
          >
            <svg
              viewBox={`0 0 ${RAIL_W} 400`}
              preserveAspectRatio="none"
              className="h-full w-full overflow-visible"
            >
              <path
                d={V_PATH}
                fill="none"
                stroke="#CFE3E2"
                strokeWidth="26"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={V_PATH}
                fill="none"
                stroke="#1B5E63"
                strokeOpacity="0.45"
                strokeWidth="2"
                strokeDasharray="2 9"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {STEPS.map((_, i) => (
              <Marker
                key={i}
                progress={progress}
                pct={STOPS[i]}
                n={i + 1}
                style={{
                  top: `${STOPS[i]}%`,
                  left: railX(STOPS[i]) - 20,
                  marginTop: -20,
                }}
              />
            ))}
            <motion.div
              className="absolute z-20"
              style={{ top: railTop, left: railLeft, marginTop: -15 }}
            >
              <BoatArt />
            </motion.div>
          </div>
          {STEPS.map((s, i) => (
            <li key={i} className="pb-6 pl-[76px]">
              <Lit progress={progress} pct={STOPS[i]} className="h-full">
                <div className="mb-2 h-[84px]">
                  <s.Art />
                </div>
                <StepCard
                  title={bn ? s.bn.title : s.en.title}
                  desc={bn ? s.bn.desc : s.en.desc}
                />
              </Lit>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
