import Link from 'next/link';
import { XCircle } from 'lucide-react';

export default function PaymentFailPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-[var(--crimson)]">
        <XCircle className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-[var(--soil)]">Payment Failed</h1>
      <p className="mt-2 text-sm text-[var(--soil-muted)]">
        Nothing was charged for this attempt. You can return to the harvest batches and try again.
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