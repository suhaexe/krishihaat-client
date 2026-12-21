export function StatsCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--clay-soft)] p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--soil-muted)]">
        {label}
      </p>
      <p className="mt-2 font-mono text-3xl font-extrabold text-[var(--soil)]">{value}</p>
      {sub && <p className="mt-1 text-xs text-[var(--soil-muted)]">{sub}</p>}
    </div>
  );
}