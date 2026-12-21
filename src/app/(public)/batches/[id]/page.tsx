'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { BANGLADESH_DISTRICTS } from '@/lib/districts';
import type { Batch, BatchReview } from '@/types';

const inputClass =
  'mt-1.5 w-full rounded-2xl border border-[#E3B877]/75 bg-white px-3.5 py-2 text-sm text-[#141717] placeholder:text-[#7E8989] transition focus:border-[#1B5E63] focus:outline-none focus:ring-2 focus:ring-[#1B5E63]/15';

const readonlyClass =
  'mt-1.5 w-full cursor-not-allowed rounded-2xl border border-dashed border-[#E3B877]/65 bg-[#EAF2F2]/60 px-3.5 py-2 text-sm text-[#4A5555]';

const CATEGORY_BN: Record<string, string> = {
  Fruit: 'ফল',
  Vegetable: 'সবজি',
  'Rice & Grain': 'চাল ও শস্য',
  Fish: 'মাছ',
  'Honey & Dairy': 'মধু ও দুগ্ধজাত',
  Spice: 'মসলা',
};

const STATUS_BN: Record<string, string> = {
  open: 'চলমান',
  closed: 'বন্ধ',
  sold_out: 'বিক্রি শেষ',
  harvested: 'সংগৃহীত',
  cancelled: 'বাতিল',
};

const DISTRICT_BN: Record<string, string> = {
  Bagerhat: 'বাগেরহাট',
  Bandarban: 'বান্দরবান',
  Barguna: 'বরগুনা',
  Barishal: 'বরিশাল',
  Barisal: 'বরিশাল',
  Bhola: 'ভোলা',
  Bogura: 'বগুড়া',
  Bogra: 'বগুড়া',
  Brahmanbaria: 'ব্রাহ্মণবাড়িয়া',
  Chandpur: 'চাঁদপুর',
  Chapainawabganj: 'চাঁপাইনবাবগঞ্জ',
  Chattogram: 'চট্টগ্রাম',
  Chittagong: 'চট্টগ্রাম',
  Chuadanga: 'চুয়াডাঙ্গা',
  Comilla: 'কুমিল্লা',
  Cumilla: 'কুমিল্লা',
  "Cox's Bazar": 'কক্সবাজার',
  Dhaka: 'ঢাকা',
  Dinajpur: 'দিনাজপুর',
  Faridpur: 'ফরিদপুর',
  Feni: 'ফেনী',
  Gaibandha: 'গাইবান্ধা',
  Gazipur: 'গাজীপুর',
  Gopalganj: 'গোপালগঞ্জ',
  Habiganj: 'হবিগঞ্জ',
  Jamalpur: 'জামালপুর',
  Jashore: 'যশোর',
  Jessore: 'যশোর',
  Jhalokati: 'ঝালকাঠি',
  Jhenaidah: 'ঝিনাইদহ',
  Joypurhat: 'জয়পুরহাট',
  Khagrachhari: 'খাগড়াছড়ি',
  Khulna: 'খুলনা',
  Kishoreganj: 'কিশোরগঞ্জ',
  Kurigram: 'কুড়িগ্রাম',
  Kushtia: 'কুষ্টিয়া',
  Lakshmipur: 'লক্ষ্মীপুর',
  Lalmonirhat: 'লালমনিরহাট',
  Madaripur: 'মাদারীপুর',
  Magura: 'মাগুরা',
  Manikganj: 'মানিকগঞ্জ',
  Meherpur: 'মেহেরপুর',
  Moulvibazar: 'মৌলভীবাজার',
  Munshiganj: 'মুন্সীগঞ্জ',
  Mymensingh: 'ময়মনসিংহ',
  Naogaon: 'নওগাঁ',
  Narail: 'নড়াইল',
  Narayanganj: 'নারায়ণগঞ্জ',
  Narsingdi: 'নরসিংদী',
  Natore: 'নাটোর',
  Netrokona: 'নেত্রকোণা',
  Nilphamari: 'নীলফামারী',
  Noakhali: 'নোয়াখালী',
  Pabna: 'পাবনা',
  Panchagarh: 'পঞ্চগড়',
  Patuakhali: 'পটুয়াখালী',
  Pirojpur: 'পিরোজপুর',
  Rajbari: 'রাজবাড়ী',
  Rajshahi: 'রাজশাহী',
  Rangamati: 'রাঙামাটি',
  Rangpur: 'রংপুর',
  Satkhira: 'সাতক্ষীরা',
  Shariatpur: 'শরীয়তপুর',
  Sherpur: 'শেরপুর',
  Sirajganj: 'সিরাজগঞ্জ',
  Sunamganj: 'সুনামগঞ্জ',
  Sylhet: 'সিলেট',
  Tangail: 'টাঙ্গাইল',
  Thakurgaon: 'ঠাকুরগাঁও',
};

export default function BatchDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const bn = lang === 'bn';

  const [batch, setBatch] = useState<Batch | null>(null);
  const [isOperatorVerified, setIsOperatorVerified] = useState(true);
  const [isHarvestDatePassed, setIsHarvestDatePassed] = useState(false);
  const [reviews, setReviews] = useState<BatchReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundErr, setNotFoundErr] = useState(false);

  const [quantityKg, setQuantityKg] = useState<number>(1);
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('Dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{
        success: boolean;
        batch: Batch;
        isOperatorVerified: boolean;
        isHarvestDatePassed: boolean;
      }>(`/api/batches/${id}`),
      apiFetch<{ success: boolean; reviews: BatchReview[] }>(`/api/batches/${id}/reviews`),
    ])
      .then(([batchRes, revRes]) => {
        if (!active) return;
        setBatch(batchRes.batch);
        setIsOperatorVerified(batchRes.isOperatorVerified);
        setIsHarvestDatePassed(batchRes.isHarvestDatePassed);
        setQuantityKg(batchRes.batch.minOrderKg);
        setReviews(revRes.reviews || []);
      })
      .catch(() => {
        if (active) setNotFoundErr(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="w-full overflow-x-clip bg-[#FCFCFA]">
        <div className="mx-auto w-full max-w-[1400px] px-5 pt-10 pb-14 sm:px-8 sm:pt-12 lg:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="h-[420px] min-w-0 animate-pulse rounded-3xl border border-dashed border-[#E3B877]/60 bg-[#FFF8EA]/70 lg:col-span-7" />
            <div className="h-[420px] min-w-0 animate-pulse rounded-3xl border border-dashed border-[#E3B877]/60 bg-[#FFF8EA]/70 lg:col-span-5" />
          </div>
        </div>
      </div>
    );
  }

  if (notFoundErr || !batch) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="rounded-3xl border border-dashed border-[#E3B877]/80 bg-[#FFFDF8] p-10 shadow-[0_8px_24px_-14px_rgba(27,94,99,0.12)]">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C46018]">
            <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
            {bn ? 'পাওয়া যায়নি' : 'Unavailable'}
          </div>
          <h1 className="mt-2 text-3xl font-extrabold text-[#141717]">
            {bn ? 'ব্যাচ পাওয়া যায়নি' : 'Batch Not Found'}
          </h1>
          <p className="mt-2 text-sm text-[#4A5555]">
            {bn
              ? 'এই ফসলের ব্যাচটি নেই অথবা মুছে ফেলা হয়েছে।'
              : 'This harvest batch does not exist or has been removed.'}
          </p>
          <Link
            href="/batches"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E07A2F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C46018]"
          >
            {bn ? 'ফসলের ব্যাচ দেখুন' : 'Browse Harvest Batches'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const fmtNum = (n: number) => n.toLocaleString(bn ? 'bn-BD' : 'en-US');
  const unitKg = bn ? 'কেজি' : 'kg';
  const categoryLabel = bn ? CATEGORY_BN[batch.category] || batch.category : batch.category;
  const statusLabel = bn
    ? STATUS_BN[batch.status] || batch.status
    : batch.status.replace('_', ' ');
  const districtLabel = (d: string) => (bn ? DISTRICT_BN[d] || d : d);

  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
  const progressPct = Math.min(100, Math.round((soldKg / batch.totalKg) * 100));
  const safeQty = Number.isInteger(quantityKg) && quantityKg > 0 ? quantityKg : 0;
  const subtotalAmount = safeQty * batch.pricePerKg;
  const totalAmount = subtotalAmount + batch.deliveryCharge;
  const harvestDateLabel = new Date(batch.harvestDate).toLocaleDateString(bn ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const aiQuestion = encodeURIComponent(
    `Tell me about ${batch.title} from ${batch.district} (${batch.cropName}, ৳${batch.pricePerKg}/kg, harvest ${harvestDateLabel}).`
  );

  let disabledReason = '';
  if (batch.status !== 'open') {
    disabledReason = bn
      ? `এই ব্যাচটি বর্তমানে ${statusLabel} অবস্থায় আছে।`
      : `This batch is currently ${statusLabel}.`;
  } else if (batch.availableKg <= 0) {
    disabledReason = bn ? 'এই ব্যাচটি বিক্রি হয়ে গেছে।' : 'This batch is sold out.';
  } else if (isHarvestDatePassed) {
    disabledReason = bn ? 'ফসল সংগ্রহের তারিখ পার হয়ে গেছে।' : 'Harvest date has already passed.';
  } else if (!isOperatorVerified) {
    disabledReason = bn
      ? 'এই ফার্ম/অপারেটরটি এখনো যাচাইয়ের অপেক্ষায় আছে।'
      : 'This operator is currently pending verification.';
  }

  const adjustQty = (delta: number) => {
    setQuantityKg((prev) => {
      const current = Number.isInteger(prev) ? prev : batch.minOrderKg;
      const next = current + delta;
      if (next < batch.minOrderKg) return batch.minOrderKg;
      if (next > batch.availableKg) return batch.availableKg;
      return next;
    });
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/login?redirect=/batches/${batch._id}`);
      return;
    }
    if (!Number.isInteger(quantityKg) || quantityKg < batch.minOrderKg || quantityKg > batch.availableKg) {
      toast.error(
        bn
          ? `পরিমাণ অবশ্যই ${fmtNum(batch.minOrderKg)} থেকে ${fmtNum(batch.availableKg)} কেজির মধ্যে পূর্ণসংখ্যা হতে হবে`
          : `Quantity must be a whole number between ${batch.minOrderKg} and ${batch.availableKg} kg`
      );
      return;
    }
    if (!buyerPhone.trim() || !deliveryAddress.trim()) {
      toast.error(
        bn
          ? 'অনুগ্রহ করে আপনার ফোন নম্বর ও ডেলিভারি ঠিকানা লিখুন'
          : 'Please enter your phone number and delivery address'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; gatewayUrl: string }>('/api/orders', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          batchId: batch._id,
          buyerPhone: buyerPhone.trim(),
          deliveryDistrict,
          deliveryAddress: deliveryAddress.trim(),
          quantityKg,
        }),
      });
      toast.success(bn ? 'SSLCommerz পেমেন্টে যাওয়া হচ্ছে...' : 'Redirecting to SSLCommerz...');
      window.location.href = res.gatewayUrl;
    } catch (err) {
      toast.error(
        (err as Error).message || (bn ? 'প্রি-অর্ডার করা যায়নি' : 'Failed to place pre-order')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderPriceBreakdown = (label: string) => (
    <div className="min-w-0 rounded-2xl border border-dashed border-[#E3B877]/75 bg-[#FFF8EA]/75 p-3.5 text-sm">
      <div className="flex justify-between gap-2 text-[#4A5555]">
        <span>
          {fmtNum(safeQty)} {unitKg} × ৳{fmtNum(batch.pricePerKg)}
        </span>
        <span className="shrink-0 font-mono">৳{fmtNum(subtotalAmount)}</span>
      </div>
      <div className="mt-1.5 flex justify-between gap-2 text-[#4A5555]">
        <span>{bn ? 'ডেলিভারি চার্জ' : 'Delivery Charge'}</span>
        <span className="shrink-0 font-mono">৳{fmtNum(batch.deliveryCharge)}</span>
      </div>
      <div className="mt-2 flex justify-between gap-2 border-t border-dashed border-[#E3B877]/70 pt-2 font-extrabold text-[#141717]">
        <span>{label}</span>
        <span className="shrink-0 font-mono text-[#1B5E63]">৳{fmtNum(totalAmount)}</span>
      </div>
    </div>
  );

  const renderQtyControl = () => (
    <div className="min-w-0">
      <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
        {bn ? 'পরিমাণ (কেজি)' : 'Quantity (kg)'}
      </label>
      <div className="mt-1.5 flex w-full items-center gap-2">
        <button
          type="button"
          onClick={() => adjustQty(-1)}
          disabled={quantityKg <= batch.minOrderKg}
          aria-label={bn ? 'পরিমাণ কমান' : 'Decrease quantity'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dashed border-[#E3B877]/85 bg-white text-[#1B5E63] transition hover:bg-[#EAF2F2] disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
        <input
          type="number"
          min={batch.minOrderKg}
          max={batch.availableKg}
          step={1}
          value={quantityKg}
          onChange={(e) => setQuantityKg(Number(e.target.value))}
          className="h-10 min-w-0 flex-1 rounded-2xl border border-[#E3B877]/75 bg-white px-3 text-center font-mono text-sm font-bold text-[#141717] focus:border-[#1B5E63] focus:outline-none focus:ring-2 focus:ring-[#1B5E63]/15"
        />
        <button
          type="button"
          onClick={() => adjustQty(1)}
          disabled={quantityKg >= batch.availableKg}
          aria-label={bn ? 'পরিমাণ বাড়ান' : 'Increase quantity'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dashed border-[#E3B877]/85 bg-white text-[#1B5E63] transition hover:bg-[#EAF2F2] disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1 text-[11px] text-[#6B7676]">
        {bn
          ? `সর্বনিম্ন ${fmtNum(batch.minOrderKg)} কেজি · ${fmtNum(batch.availableKg)} কেজি বাকি আছে`
          : `Min ${batch.minOrderKg} kg · ${batch.availableKg.toLocaleString('en-US')} kg available`}
      </p>
    </div>
  );

  return (
    <div className="w-full max-w-full overflow-x-clip bg-[#FCFCFA]">
      <div className="mx-auto w-full max-w-[1400px] px-5 pt-10 pb-14 sm:px-8 sm:pt-12 lg:px-10">
        <Link
          href="/batches"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E63] transition hover:text-[#C46018]"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          {bn ? 'ফসলের ব্যাচে ফিরে যান' : 'Back to Harvest Batches'}
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Image & details */}
          <div className="min-w-0 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFF8EA] p-1.5 shadow-[0_12px_32px_-20px_rgba(27,94,99,0.2)]">
              <img
                src={batch.image}
                alt={batch.title}
                className="block h-[260px] w-full max-w-full rounded-[20px] object-cover sm:h-[420px]"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-[#1B5E63] px-3 py-1 text-white">
                {batch.cropName}
              </span>
              <span className="rounded-full border border-dashed border-[#E3B877]/80 bg-[#FFFDF8] px-3 py-1 text-[#1B5E63]">
                {categoryLabel}
              </span>
              <span className="rounded-full border border-dashed border-[#E3B877]/80 bg-[#EAF2F2]/80 px-3 py-1 uppercase text-[#1B5E63]">
                {statusLabel}
              </span>
              {batch.reviewCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF8EA] px-3 py-1 text-[#C46018] ring-1 ring-[#E3B877]/70">
                  <Star className="h-3.5 w-3.5 fill-[#E07A2F] text-[#E07A2F]" />
                  {fmtNum(batch.averageRating)}{' '}
                  {bn ? `(${fmtNum(batch.reviewCount)}টি রিভিউ)` : `(${batch.reviewCount} reviews)`}
                </span>
              )}
            </div>

            <h1 className="mt-4 break-words text-3xl font-extrabold tracking-tight text-[#141717] sm:text-4xl">
              {batch.title}
            </h1>
            <p className="mt-3 break-words text-base leading-relaxed text-[#4A5555]">
              {batch.description}
            </p>

            {/* Capacity progress card */}
            <div className="mt-6 min-w-0 rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-5 shadow-[0_8px_24px_-14px_rgba(27,94,99,0.12)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
                <span className="text-[#141717]">
                  {bn ? 'বাকি আছে:' : 'Available:'} {fmtNum(batch.availableKg)} {unitKg} /{' '}
                  {fmtNum(batch.totalKg)} {unitKg}
                </span>
                <span className="text-[#1B5E63]">
                  {fmtNum(progressPct)}% {bn ? 'বুকড' : 'booked'}
                </span>
              </div>
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#EAF2F2]">
                <div
                  className="h-full rounded-full bg-[#1B5E63] transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 border-t border-dashed border-[#E3B877]/55 pt-4 text-xs font-medium text-[#4A5555] sm:grid-cols-3">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#E07A2F]" />{' '}
                  {districtLabel(batch.district)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 shrink-0 text-[#E07A2F]" />{' '}
                  {bn ? 'সংগ্রহ:' : 'Harvest:'} {harvestDateLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="h-4 w-4 shrink-0 text-[#E07A2F]" />{' '}
                  {bn ? 'ডেলিভারি:' : 'Delivery:'} ৳{fmtNum(batch.deliveryCharge)}
                </span>
              </div>
            </div>

            {/* Operator summary */}
            <div className="mt-5 flex min-w-0 items-center gap-3.5 rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-5 shadow-[0_8px_24px_-14px_rgba(27,94,99,0.12)]">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1B5E63] text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-[#141717]">{batch.farmName}</p>
                <p className="mt-0.5 truncate text-xs text-[#4A5555]">
                  {bn ? 'পরিচালনায়:' : 'Operated by'} {batch.operatorName} ·{' '}
                  {districtLabel(batch.district)}
                </p>
              </div>
            </div>

            {/* Reviews */}
            <div className="mt-10">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C46018]">
                <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
                {bn ? 'মতামত' : 'Feedback'}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-[#141717]">
                {bn
                  ? `ক্রেতাদের রিভিউ (${fmtNum(reviews.length)})`
                  : `Buyer Reviews (${reviews.length})`}
              </h2>
              {reviews.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-[#E3B877]/70 bg-[#FFFDF8] p-6 text-sm text-[#4A5555]">
                  {bn
                    ? 'এই ব্যাচের জন্য এখনো কোনো রিভিউ নেই। ডেলিভারির পর প্রথম ক্রেতা হিসেবে রিভিউ দিন।'
                    : 'No reviews yet for this batch. Be the first buyer to rate this harvest after delivery.'}
                </div>
              ) : (
                <div className="mt-4 flex flex-col gap-3">
                  {reviews.map((rev, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-4 shadow-[0_6px_20px_-14px_rgba(27,94,99,0.12)]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-bold text-[#141717]">{rev.buyerName}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF8EA] px-2.5 py-0.5 text-xs font-bold text-[#C46018] ring-1 ring-[#E3B877]/70">
                          <Star className="h-3.5 w-3.5 fill-[#E07A2F] text-[#E07A2F]" />
                          {fmtNum(rev.rating)}/{fmtNum(5)}
                        </span>
                      </div>
                      <p className="mt-1.5 break-words text-sm leading-relaxed text-[#4A5555]">
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Pre-Order Panel */}
          <div className="min-w-0 lg:col-span-5">
            <div className="sticky top-24 min-w-0 w-full rounded-3xl border border-dashed border-[#E3B877]/80 bg-[#FFFDF8] p-5 shadow-[0_14px_34px_-20px_rgba(27,94,99,0.2)] sm:p-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1B5E63]">
                <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
                {bn ? 'প্রি-অর্ডার মূল্য' : 'Pre-Order Pricing'}
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="text-4xl font-extrabold text-[#141717]">
                  ৳{fmtNum(batch.pricePerKg)}
                </span>
                <span className="text-sm font-medium text-[#4A5555]">
                  {bn
                    ? `প্রতি কেজি · সর্বনিম্ন ${fmtNum(batch.minOrderKg)} কেজি`
                    : `per kg · Min ${batch.minOrderKg} kg`}
                </span>
              </div>

              {disabledReason ? (
                <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
                  {disabledReason}
                </div>
              ) : !authLoading && !user ? (
                <div className="mt-5 flex flex-col gap-3.5">
                  {renderQtyControl()}
                  {renderPriceBreakdown(bn ? 'আনুমানিক মোট (টাকা)' : 'Estimated Total (BDT)')}

                  <button
                    type="button"
                    onClick={() => router.push(`/login?redirect=/batches/${batch._id}`)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E07A2F] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C46018]"
                  >
                    {bn ? 'প্রি-অর্ডার করতে লগইন করুন' : 'Login to Pre-order Now'}{' '}
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </button>

                  <p className="text-center text-xs text-[#4A5555]">
                    {bn ? 'কৃষিহাটে নতুন?' : 'New to KrishiHaat?'}{' '}
                    <Link
                      href={`/register?redirect=/batches/${batch._id}`}
                      className="font-semibold text-[#1B5E63] underline decoration-[#E3B877] underline-offset-4 hover:text-[#C46018]"
                    >
                      {bn ? 'ফ্রি ক্রেতা অ্যাকাউন্ট খুলুন' : 'Create a free buyer account'}
                    </Link>
                  </p>

                  <div className="flex flex-col gap-2.5 border-t border-dashed border-[#E3B877]/65 pt-4 text-xs text-[#4A5555]">
                    <div className="flex items-start gap-2.5">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E63]" />
                      <span className="min-w-0 break-words">
                        {bn ? 'নির্ধারিত সংগ্রহ:' : 'Scheduled harvest:'}{' '}
                        <strong className="text-[#141717]">{harvestDateLabel}</strong>
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E63]" />
                      <span className="min-w-0 break-words">
                        {bn ? 'সরাসরি খামার:' : 'Direct from'}{' '}
                        <strong className="text-[#141717]">{batch.farmName}</strong>
                      </span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E63]" />
                      <span className="min-w-0 break-words">
                        {bn
                          ? 'নিরাপদ SSLCommerz পেমেন্ট ও ডাউনলোডযোগ্য পিডিএফ ইনভয়েস'
                          : 'Secure SSLCommerz checkout with downloadable PDF invoice'}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/ai-assistant?q=${aiQuestion}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-dashed border-[#1B5E63]/35 bg-[#EAF2F2]/60 px-4 py-2.5 text-center text-xs font-semibold text-[#1B5E63] transition hover:bg-[#1B5E63] hover:text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    {bn
                      ? 'এই ব্যাচ সম্পর্কে কৃষিহাট AI-কে জিজ্ঞাসা করুন'
                      : 'Ask KrishiHaat AI about this batch'}
                  </Link>
                </div>
              ) : !authLoading && user && user.role !== 'user' ? (
                <div className="mt-5 flex flex-col gap-3.5">
                  <div className="rounded-2xl border border-dashed border-[#E3B877]/80 bg-[#FFF8EA] p-4 text-sm font-medium text-[#4A5555]">
                    {bn
                      ? 'শুধুমাত্র ক্রেতা অ্যাকাউন্ট থেকে প্রি-অর্ডার করা যাবে।'
                      : 'Only buyer accounts can place harvest pre-orders.'}
                  </div>
                  <Link
                    href="/dashboard"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B5E63] py-3 text-sm font-semibold text-white transition hover:bg-[#124246]"
                  >
                    {bn ? 'ড্যাশবোর্ডে যান' : 'Go to Dashboard'}{' '}
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="mt-5 flex flex-col gap-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
                        {bn ? 'নাম' : 'Name'}
                      </label>
                      <input type="text" readOnly value={user?.name || ''} className={readonlyClass} />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
                        {bn ? 'ইমেইল' : 'Email'}
                      </label>
                      <input
                        type="email"
                        readOnly
                        value={user?.email || ''}
                        className={readonlyClass}
                      />
                    </div>
                  </div>

                  {renderQtyControl()}

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
                      {bn ? 'ফোন নম্বর' : 'Phone Number'}
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="017XXXXXXXX"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
                      {bn ? 'ডেলিভারি জেলা' : 'Delivery District'}
                    </label>
                    <select
                      value={deliveryDistrict}
                      onChange={(e) => setDeliveryDistrict(e.target.value)}
                      className={inputClass}
                    >
                      {BANGLADESH_DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {districtLabel(d)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
                      {bn ? 'ডেলিভারি ঠিকানা' : 'Delivery Address'}
                    </label>
                    <textarea
                      rows={2}
                      required
                      placeholder={bn ? 'বাসা, রোড, এলাকা...' : 'House, road, area...'}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  {renderPriceBreakdown(bn ? 'মোট (টাকা)' : 'Total (BDT)')}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E07A2F] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C46018] disabled:opacity-60"
                  >
                    {submitting
                      ? bn
                        ? 'SSLCommerz চালু হচ্ছে...'
                        : 'Starting SSLCommerz...'
                      : bn
                        ? `প্রি-অর্ডার করুন · ৳${fmtNum(totalAmount)}`
                        : `Pre-order Now · ৳${totalAmount.toLocaleString('en-US')}`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
