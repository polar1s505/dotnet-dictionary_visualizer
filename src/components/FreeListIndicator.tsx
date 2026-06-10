interface FreeListIndicatorProps {
  count: number;
  freeList: number;
  freeCount: number;
}

interface StatProps {
  label: string;
  value: number;
  hint: string;
}

function Stat({ label, value, hint }: StatProps) {
  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm">
      <span className="text-xs uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className="font-mono text-xl font-semibold text-slate-900">
        {value}
      </span>
      <span className="text-xs text-slate-400">{hint}</span>
    </div>
  );
}

export function FreeListIndicator({
  count,
  freeList,
  freeCount,
}: FreeListIndicatorProps) {
  const live = count - freeCount;
  return (
    <section className="flex flex-wrap gap-3">
      <Stat label="count" value={count} hint="ever used entries" />
      <Stat label="freeCount" value={freeCount} hint="holes" />
      <Stat
        label="freeList"
        value={freeList}
        hint={freeList < 0 ? "no holes" : "head hole index"}
      />
      <Stat label="live" value={live} hint="count − freeCount" />
    </section>
  );
}
