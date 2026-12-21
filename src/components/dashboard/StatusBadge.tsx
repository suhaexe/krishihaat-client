const styles: Record<string, string> = {
  open: 'bg-lime-100 text-lime-800',
  confirmed: 'bg-emerald-100 text-emerald-800',
  paid: 'bg-emerald-100 text-emerald-800',
  VALID: 'bg-emerald-100 text-emerald-800',
  dispatched: 'bg-amber-100 text-amber-900',
  delivered: 'bg-sky-100 text-sky-900',
  pending: 'bg-stone-200 text-stone-800',
  unpaid: 'bg-stone-200 text-stone-800',
  refund_pending: 'bg-orange-100 text-orange-900',
  failed: 'bg-rose-100 text-rose-800',
  FAILED: 'bg-rose-100 text-rose-800',
  cancelled: 'bg-rose-100 text-rose-800',
  CANCELLED: 'bg-stone-200 text-stone-700',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
        styles[status] || 'bg-stone-200 text-stone-800'
      }`}
    >
      {status.replaceAll('_', ' ')}
    </span>
  );
}