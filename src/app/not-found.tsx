import Link from 'next/link';
import { Sprout } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-[var(--clay)]">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--clay-soft)] text-[var(--leaf-dark)]">
        <Sprout className="h-10 w-10" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--crimson)]">
        Error 404
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-[var(--soil)] sm:text-5xl">
        This field is empty
      </h1>
      <p className="mt-3 max-w-md text-[var(--soil-muted)]">
        The harvest batch or page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-lg bg-[var(--soil)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--leaf-dark)]"
      >
        Back to Home
      </Link>
    </div>
  );
}