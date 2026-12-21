'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, Star } from 'lucide-react';
import type { Batch } from '@/types';
import { useLanguage } from '@/context/LanguageContext';

function formatNum(value: number, bn: boolean): string {
  return value.toLocaleString(bn ? 'bn-BD' : 'en-US');
}

export function BatchCard({ batch, index = 0 }: { batch: Batch; index?: number }) {
  const { lang, t } = useLanguage();
  const bn = lang === 'bn';
  const isSoldOut = batch.availableKg <= 0;

  const harvestDate = new Date(batch.harvestDate).toLocaleDateString(
    bn ? 'bn-BD' : 'en-GB',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    },
  );

  const ratio =
    batch.totalKg > 0
      ? Math.max(0, Math.min(1, batch.availableKg / batch.totalKg))
      : 0;
  const filledDots = isSoldOut ? 0 : Math.max(1, Math.round(ratio * 5));

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2) }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E3B877]/55 bg-[#FFFDF8] shadow-[0_10px_28px_-22px_rgba(150,90,30,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1B5E63]/50 hover:shadow-[0_16px_34px_-22px_rgba(27,94,99,0.35)]"
    >
      <div className="relative h-52 w-full overflow-hidden bg-[#F3EFE6]">
        <img
          src={batch.image}
          alt={batch.title}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
            isSoldOut ? 'grayscale-[35%] opacity-90' : ''
          }`}
        />
        <span className="absolute left-3 top-3 rounded-full border border-[#E3B877]/70 bg-[#FFFDF8]/95 px-3 py-1 text-xs font-semibold text-[#124246] shadow-sm backdrop-blur-sm">
          {batch.cropName}
        </span>
        {isSoldOut && (
          <span className="absolute right-3 top-3 rounded-full bg-[#B9382C] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
            {t.soldOut}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-[#525859]">
          <span className="inline-flex items-center gap-1 font-medium text-[#1B5E63]">
            <MapPin className="h-3.5 w-3.5 text-[#E07A2F]" />
            {batch.district}
          </span>
          {batch.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#1A1A1A] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {formatNum(batch.averageRating, bn)} ({formatNum(batch.reviewCount, bn)})
            </span>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug text-[#1A1A1A]">
          {batch.title}
        </h3>
        <p className="mt-1 text-xs font-medium text-[#525859]">{batch.farmName}</p>

        <div className="mt-3.5 flex items-center gap-1.5 text-xs text-[#525859]">
          <Calendar className="h-3.5 w-3.5 text-[#1B5E63]/80" />
          <span>
            {t.harvestOn}: {harvestDate}
          </span>
        </div>

        {/* 5-dot stock meter matching homepage trays */}
        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((dot) => (
              <span
                key={dot}
                className={`h-2 w-2 rounded-full transition-colors ${
                  dot <= filledDots ? 'bg-[#1B5E63]' : 'bg-[#E6DFD2]'
                }`}
              />
            ))}
          </div>
          <span className="font-medium text-[#525859] tabular-nums">
            {formatNum(batch.availableKg, bn)} {bn ? 'কেজি' : 'kg'} {t.available}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-3 border-t border-dashed border-[#E3B877]/65 pt-4">
            <div className="tabular-nums">
              <span className="text-xl font-bold text-[#124246]">
                ৳{formatNum(batch.pricePerKg, bn)}
              </span>
              <span className="ml-0.5 text-xs font-medium text-[#787F80]">
                {t.perKg}
              </span>
            </div>

            <Link
              href={`/batches/${batch._id}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                isSoldOut
                  ? 'bg-[#ECEAE4] text-[#787F80]'
                  : 'bg-[#E07A2F] text-white shadow-sm hover:bg-[#C46018]'
              }`}
            >
              <span>{isSoldOut ? t.soldOut : t.viewDetails}</span>
              {!isSoldOut && <ArrowRight className="h-3.5 w-3.5" />}
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}