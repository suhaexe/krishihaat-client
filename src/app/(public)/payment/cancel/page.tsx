import Link from 'next/link';
import { Ban } from 'lucide-react';

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-200 text-[var(--soil)]">
        <Ban className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-[var(--soil)]">Payment Cancelled</h1>
      <p className="mt-2 text-sm text-[var(--soil-muted)]">
        You cancelled the checkout. Nothing was charged—your kg were not reserved.
      </p>
      <Link
        href="/batches"
        className="mt-8 inline-block rounded-lg bg-[var(--soil)] px-6 py-3 text-sm font-semibold text-white"
      >
        Back to Batches
      </Link>
    </div>
  );
}