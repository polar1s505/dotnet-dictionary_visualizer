import { CAPACITY } from "../types/dictionary";

interface BucketsArrayProps {
  buckets: number[];
}

export function BucketsArray({ buckets }: BucketsArrayProps) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        buckets{" "}
        <span className="font-normal normal-case text-slate-400">
          (1-based: stored value − 1 = head index, 0 = empty)
        </span>
      </h2>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: CAPACITY }, (_, i) => {
          const value = buckets[i] ?? 0;
          const head = value - 1; // decoded; -1 means empty
          return (
            <div
              key={i}
              className="flex w-24 flex-col items-center rounded-lg border border-slate-200 bg-white p-2 shadow-sm"
            >
              <span className="text-xs text-slate-400">[{i}]</span>
              <span className="font-mono text-lg font-semibold text-slate-900">
                {value}
              </span>
              <span className="text-xs text-slate-500">
                {head < 0 ? "empty" : `→ entry ${head}`}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
