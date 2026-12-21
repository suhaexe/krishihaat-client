export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
      <div className="h-12 w-12 rounded-full border-4 border-[var(--border)] border-t-[var(--leaf)] animate-spin" />
      <p className="text-sm font-medium tracking-wide text-[var(--soil-muted)] uppercase">
        Loading fresh harvest data...
      </p>
    </div>
  );
}