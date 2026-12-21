"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Lock, RotateCcw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

const PAGE_CONTAINER = "mx-auto w-full max-w-[1400px] px-5 sm:px-8 lg:px-10";

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? "bn-BD" : "en-US");
}

function twineTopPercent(t: number): string {
  // Matches M 0 8 Q 720 60 1440 8 inside viewBox="0 0 1440 68"
  const y = 8 + 104 * t * (1 - t);
  return `${(y / 68) * 100}%`;
}

type LedgerEntry = {
  id: number;
  question: string;
  reply: string | null;
  matchedBatchesCount?: number;
  isError?: boolean;
};

const CHALAN_PROMPTS = [
  {
    num: "01",
    tagEn: "Budget basket",
    tagBn: "বাজেট ঝুড়ি",
    en: "I have ৳1,000 — what fresh harvest batch should I pre-order?",
    bn: "আমার বাজেট ৳১,০০০ — কোন তাজা ব্যাচটি প্রি-অর্ডার করব?",
  },
  {
    num: "02",
    tagEn: "Earliest pick",
    tagBn: "আসন্ন ফসল",
    en: "Which open batches have the soonest harvest dates?",
    bn: "সবচেয়ে কাছে ফসল কাটার তারিখ কোন খোলা ব্যাচগুলোর?",
  },
  {
    num: "03",
    tagEn: "Storage note",
    tagBn: "সংরক্ষণ টিপস",
    en: "How should I store Dinajpur Bombay lychees after delivery?",
    bn: "ডেলিভারির পর দিনাজপুরের বোম্বাই লিচু কীভাবে সংরক্ষণ করব?",
  },
];

function DeskLantern({
  t,
  ropeHeight,
  color,
  glow,
  delay = 0,
}: {
  t: number;
  ropeHeight: number;
  color: string;
  glow: string;
  delay?: number;
}) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute z-10 hidden -translate-x-1/2 origin-top md:block"
      style={{ left: `${t * 100}%`, top: twineTopPercent(t) }}
      initial={{ rotate: -2.5 }}
      animate={{ rotate: [2.5, -2.5, 2.5] }}
      transition={{
        duration: 5.5 + delay,
        repeat: Infinity,
        ease: "easeInOut",
        delay,
      }}
    >
      <div className="mx-auto -mt-[3px] h-1.5 w-1.5 rounded-full bg-[#B59469]" />
      <div
        className="mx-auto w-[1px] bg-[#B59469]/75"
        style={{ height: `${ropeHeight}px` }}
      />
      <div className="relative -mt-0.5 flex flex-col items-center">
        <div
          className="absolute top-1 h-8 w-8 rounded-full opacity-50 blur-md"
          style={{ backgroundColor: glow }}
        />
        <div className="h-1 w-3 rounded-t-sm bg-[#8E673B]" />
        <div
          className="relative h-7 w-5 rounded-[45%] border border-black/10 shadow-sm"
          style={{
            background: `radial-gradient(circle at 38% 35%, #FFFDF5 0%, ${color} 68%, rgba(0,0,0,0.12) 100%)`,
          }}
        >
          <span className="absolute inset-x-1 top-1/3 h-[0.5px] bg-black/10" />
          <span className="absolute inset-x-1 top-2/3 h-[0.5px] bg-black/10" />
        </div>
        <div className="h-1 w-2.5 rounded-b-sm bg-[#8E673B]" />
        <div className="h-2 w-[1.5px] bg-[#C46018]/75" />
      </div>
    </motion.div>
  );
}

/** Custom storybook SVG: open khata ledger, mango, brass pen & warm desk lantern */
function HaatLedgerIllustration() {
  return (
    <svg
      viewBox="0 0 180 120"
      fill="none"
      aria-hidden="true"
      className="h-24 w-auto shrink-0 sm:h-28"
    >
      <ellipse cx="90" cy="70" rx="74" ry="40" fill="#FDEAC6" opacity="0.55" />
      <ellipse cx="92" cy="104" rx="68" ry="8" fill="#1B5E63" opacity="0.09" />
      <path
        d="M28 52 C48 44, 72 45, 90 52 L90 96 C72 90, 48 89, 28 96 Z"
        fill="#FFFDF8"
        stroke="#C79E68"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M152 52 C132 44, 108 45, 90 52 L90 96 C108 90, 132 89, 152 96 Z"
        fill="#FFFDF8"
        stroke="#C79E68"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M90 52 L90 97"
        stroke="#9A7243"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M40 52 L40 91" stroke="#1B5E63" strokeWidth="1" opacity="0.45" />
      <path d="M46 62 L82 62" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M46 70 L80 70" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M46 78 L76 78" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M46 86 L70 86" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M98 62 L138 62" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M98 70 L132 70" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M98 78 L128 78" stroke="#D9C3A3" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="130" cy="84" r="6" fill="#FDF2E9" stroke="#E07A2F" strokeWidth="1.2" />
      <path
        d="M127.5 84 L129.4 85.9 L132.8 82.3"
        stroke="#C46018"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M112 72 L144 36" stroke="#1B5E63" strokeWidth="3.2" strokeLinecap="round" />
      <path
        d="M108 77 L112.5 71.5 L110 70 Z"
        fill="#C79E68"
        stroke="#8E673B"
        strokeWidth="0.8"
      />
      <path
        d="M36 44 C30 34, 42 28, 48 36 C44 40, 39 42, 36 44 Z"
        fill="#1B5E63"
        opacity="0.85"
      />
      <ellipse
        cx="38"
        cy="86"
        rx="14"
        ry="11"
        transform="rotate(-18 38 86)"
        fill="#F4BE63"
        stroke="#C46018"
        strokeWidth="1.3"
      />
      <ellipse
        cx="34"
        cy="83"
        rx="5"
        ry="3"
        transform="rotate(-18 34 83)"
        fill="#FFF5D6"
        opacity="0.7"
      />
      <circle cx="62" cy="30" r="14" fill="#FDE18E" opacity="0.4" />
      <path d="M58 21 L66 21" stroke="#8E673B" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse
        cx="62"
        cy="31"
        rx="8"
        ry="10"
        fill="#E07A2F"
        stroke="#9A4812"
        strokeWidth="1.2"
      />
      <ellipse cx="60" cy="29" rx="3" ry="5" fill="#FFF3C8" opacity="0.75" />
      <rect x="57" y="40" width="10" height="3.5" rx="1.5" fill="#8E673B" />
    </svg>
  );
}

function AiAssistantContent() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const bn = lang === "bn";

  const initialQuery = (searchParams.get("q") || "").trim();

  const [entries, setEntries] = useState<LedgerEntry[]>([]);
  const [input, setInput] = useState(initialQuery);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const msgIdRef = useRef(0);
  const endRef = useRef<HTMLDivElement | null>(null);
  const autoSentRef = useRef(false);

  const hasEntries = entries.length > 0;

  useEffect(() => {
    if (!hasEntries) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries, sending, hasEntries]);

  const ask = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || sending || !user || text.length > 600) return;

      const id = ++msgIdRef.current;
      setEntries((prev) => [...prev, { id, question: text, reply: null }]);
      setInput("");
      setSending(true);

      try {
        const res = await apiFetch<{
          success: boolean;
          reply: string;
          matchedBatchesCount?: number;
        }>("/api/ai/assistant", {
          method: "POST",
          auth: true,
          body: JSON.stringify({ message: text }),
        });

        setEntries((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  reply: res.reply,
                  matchedBatchesCount: res.matchedBatchesCount,
                }
              : item,
          ),
        );
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : bn
              ? "এই মুহূর্তে উত্তর আনা যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।"
              : "Could not reach the Haat Desk right now. Please try again shortly.";

        setEntries((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, reply: message, isError: true } : item,
          ),
        );
      } finally {
        setSending(false);
      }
    },
    [sending, user, bn],
  );

  // Defer auto-send from ?q= so React 19 ESLint stays clean
  useEffect(() => {
    if (autoSentRef.current) return;
    if (authLoading || !user || !initialQuery) return;
    autoSentRef.current = true;
    const timer = window.setTimeout(() => {
      void ask(initialQuery);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, user, initialQuery, ask]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void ask(input);
  };

  const handleCopy = async (id: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard blocked silently
    }
  };

  const handleClear = () => {
    setEntries([]);
    setInput("");
  };

  const renderComposer = (compact = false) => {
    if (!authLoading && !user) {
      return (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border-2 border-dashed border-[#E3B877]/80 bg-[#FFFDF8] px-5 py-4 text-left sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 text-sm text-[#1A1A1A]">
            <Lock className="h-4 w-4 shrink-0 text-[#C46018]" />
            <span>
              {bn
                ? "আজকের খোলা ব্যাচ নিয়ে প্রশ্ন করতে লগইন করুন।"
                : "Log in to write a question on today’s live harvest ledger."}
            </span>
          </div>
          <Link
            href="/login?next=/ai-assistant"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E07A2F] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018]"
          >
            <span>{bn ? "লগইন করুন" : "Log in"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      );
    }

    return (
      <div>
        <form
          onSubmit={handleSubmit}
          className={`flex items-center gap-2 rounded-full border-2 border-[#E3B877]/85 bg-white pl-5 pr-1.5 shadow-[0_14px_34px_-22px_rgba(150,90,30,0.45)] transition-colors focus-within:border-[#1B5E63] ${
            compact ? "py-1" : "py-1.5"
          }`}
        >
          <input
            type="text"
            maxLength={600}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending || authLoading}
            style={{ outline: "none", boxShadow: "none", border: "none" }}
            placeholder={
              bn
                ? "আম, লিচু, বাজেট বা সংরক্ষণ পদ্ধতি লিখুন..."
                : "Write a question about crops, prices, or storage..."
            }
            aria-label={bn ? "হাট ডেস্কে প্রশ্ন করুন" : "Ask the Haat Desk"}
            className="w-full min-w-0 border-0 bg-transparent text-sm text-[#1A1A1A] outline-none ring-0 placeholder:text-[#787F80] focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none sm:text-[15px]"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || authLoading}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#E07A2F] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018] disabled:cursor-not-allowed disabled:bg-[#E6DFD2] disabled:text-[#787F80] sm:px-6 sm:text-sm"
          >
            <span>{bn ? "জিজ্ঞেস করুন" : "Ask"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </form>
        {user && input.length >= 450 && (
          <p className="mt-1.5 pr-4 text-right text-[11px] text-[#C46018] tabular-nums">
            {formatNum(input.length, bn)} / {formatNum(600, bn)}
          </p>
        )}
      </div>
    );
  };

  return (
    <div
      className="relative flex min-h-[78vh] flex-col overflow-x-clip"
      style={{
        background:
          "linear-gradient(180deg, #FFF8EA 0%, #FFFDF8 24%, #FCFCFA 100%)",
      }}
    >
      {/* Overhead twine + 2 swaying lanterns kept wide and clear of content */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[52px] sm:h-[68px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 68"
          preserveAspectRatio="none"
          className="block h-full w-full opacity-60"
        >
          <path
            d="M 0 8 Q 720 60 1440 8"
            fill="none"
            stroke="#B59469"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
        </svg>
        <DeskLantern
          t={0.05}
          ropeHeight={20}
          color="#F4BE63"
          glow="#FDE18E"
          delay={0}
        />
        <DeskLantern
          t={0.95}
          ropeHeight={18}
          color="#4AB3B8"
          glow="#8CE0E3"
          delay={1.1}
        />
      </div>

      <div
        className={`${PAGE_CONTAINER} relative z-10 flex flex-1 flex-col pt-14 pb-12 sm:pt-20`}
      >
        {!hasEntries ? (
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center py-4">
            {/* Calm centered storybook header */}
            <header className="flex flex-col items-center text-center">
              <HaatLedgerIllustration />
              <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
                <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
                {bn
                  ? "হাটের খাতা · জেমিনি চালিত সহায়ক"
                  : "Haat ledger · Powered by Gemini"}
              </p>
              <h1 className="mt-2 text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-[#1A1A1A] sm:text-5xl">
                {bn ? "হাট ডেস্কে জিজ্ঞেস করুন" : "The Haat Desk"}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#525859] sm:text-base">
                {bn
                  ? "একটি প্রশ্ন লিখে দেখুন — আজকের খোলা ডালি, প্রতি কেজির দাম ও সংরক্ষণের পরামর্শ সরাসরি খাতা থেকে পাবেন।"
                  : "Pick a starter slip or write your own note — every answer is checked against today’s live open batches."}
              </p>
            </header>

            {/* Main ask bar front and center */}
            <div className="mt-8">{renderComposer(false)}</div>

            {/* 3 airy starter prompt slips */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {CHALAN_PROMPTS.map((slip) => {
                const promptText = bn ? slip.bn : slip.en;
                return (
                  <button
                    key={slip.num}
                    type="button"
                    disabled={!user || sending}
                    onClick={() => void ask(promptText)}
                    className="group flex flex-col justify-between rounded-2xl border border-dashed border-[#E3B877]/80 bg-[#FFFDF8] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#1B5E63] hover:bg-white hover:shadow-[0_12px_26px_-20px_rgba(27,94,99,0.45)] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-[#FDF2E9] px-2 py-0.5 text-[11px] font-bold text-[#C46018]">
                          {bn ? slip.tagBn : slip.tagEn}
                        </span>
                        <span className="text-[11px] font-semibold text-[#B59469] tabular-nums">
                          #{slip.num}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm font-medium leading-snug text-[#1A1A1A] group-hover:text-[#124246]">
                        {promptText}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1B5E63]">
                      <span>{bn ? "জিজ্ঞেস করুন" : "Ask this"}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 text-center">
              <Link
                href="/batches"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B5E63] transition-colors hover:text-[#C46018]"
              >
                <span>{bn ? "খোলা ফসলের ব্যাচ দেখুন" : "Browse open harvest batches"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          /* Clean single-column conversation thread */
          <div className="mx-auto w-full max-w-3xl flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#E3B877]/75 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#C46018]">
                  {bn ? "হাটের খাতা · জেমিনি" : "Haat ledger · Gemini"}
                </p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
                  {bn ? "হাট ডেস্ক" : "The Haat Desk"}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E3B877]/75 bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-semibold text-[#525859] transition-colors hover:border-[#1B5E63] hover:text-[#124246]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{bn ? "নতুন পাতা" : "Fresh page"}</span>
              </button>
            </div>

            <div className="divide-y divide-dashed divide-[#E3B877]/65">
              {entries.map((entry, idx) => (
                <article key={entry.id} className="py-7">
                  {/* Buyer parchment note tag */}
                  <div className="mb-4 inline-flex max-w-full flex-col rounded-2xl border border-[#E3B877]/80 bg-[#FFF4DE] px-4 py-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#C46018] tabular-nums">
                      {bn
                        ? `নোট #${formatNum(idx + 1, true)}`
                        : `Note #${String(idx + 1).padStart(2, "0")}`}
                    </span>
                    <p className="mt-0.5 break-words text-sm font-semibold text-[#1A1A1A] sm:text-base">
                      {entry.question}
                    </p>
                  </div>

                  {/* Ruled-margin Khata reply sheet */}
                  {entry.reply === null ? (
                    <div className="rounded-2xl border border-[#E3B877]/55 bg-[#FFFDF8] px-5 py-4 text-sm text-[#525859]">
                      {bn
                        ? "আজকের খোলা ব্যাচ দেখে উত্তর লেখা হচ্ছে..."
                        : "Checking today’s live open trays..."}
                    </div>
                  ) : (
                    <div
                      className={`relative overflow-hidden rounded-2xl border px-5 py-5 pl-7 sm:pl-9 ${
                        entry.isError
                          ? "border-[#B9382C]/30 bg-[#FDECE9]/80 text-[#7E231B]"
                          : "border-[#E3B877]/65 bg-[#FFFDF8] text-[#2A3233] shadow-[0_8px_24px_-20px_rgba(27,94,99,0.45)]"
                      }`}
                      style={
                        entry.isError
                          ? undefined
                          : {
                              backgroundImage:
                                "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, rgba(227,184,119,0.16) 28px)",
                            }
                      }
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-y-0 left-3.5 w-[2px] sm:left-5 ${
                          entry.isError ? "bg-[#B9382C]/45" : "bg-[#1B5E63]/35"
                        }`}
                      />

                      <p className="whitespace-pre-wrap break-words text-sm leading-7 sm:text-[15px]">
                        {entry.reply}
                      </p>

                      {!entry.isError && (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#E3B877]/55 pt-3">
                          <span className="text-[11px] font-medium text-[#787F80] tabular-nums">
                            {typeof entry.matchedBatchesCount === "number"
                              ? bn
                                ? `${formatNum(entry.matchedBatchesCount, true)}টি খোলা ব্যাচের তথ্য যাচাই করা হয়েছে`
                                : `Checked against ${formatNum(entry.matchedBatchesCount, false)} live open batches`
                              : ""}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(entry.id, entry.reply || "")
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-[#E3B877]/70 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#525859] transition-colors hover:border-[#1B5E63] hover:text-[#124246]"
                          >
                            {copiedId === entry.id ? (
                              <>
                                <Check className="h-3 w-3 text-[#1B5E63]" />
                                <span>{bn ? "কপি হয়েছে" : "Copied"}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>{bn ? "কপি" : "Copy"}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
              <div ref={endRef} />
            </div>
          </div>
        )}
      </div>

      {/* Sticky centered ask bar once conversation starts */}
      {hasEntries && (
        <div className="sticky bottom-0 z-20 border-t border-dashed border-[#E3B877]/65 bg-[#FCFCFA]/92 py-3.5 backdrop-blur-sm">
          <div className={PAGE_CONTAINER}>
            <div className="mx-auto w-full max-w-3xl">
              {renderComposer(true)}
              <div className="mt-2 text-center">
                <Link
                  href="/batches"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B5E63] transition-colors hover:text-[#C46018]"
                >
                  <span>{bn ? "সব খোলা ব্যাচ দেখুন" : "Browse open batches"}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AiAssistantPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-5 py-20 text-center text-sm text-[#525859]">
          Loading Haat Desk...
        </div>
      }
    >
      <AiAssistantContent />
    </Suspense>
  );
}
