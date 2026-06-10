interface OperationLogProps {
  log: string[];
}

export function OperationLog({ log }: OperationLogProps) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        log
      </h2>
      <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-700 bg-slate-900 p-3 font-mono text-sm">
        {log.length === 0 ? (
          <span className="text-slate-500">no operations yet</span>
        ) : (
          log.map((line, i) => (
            <div
              key={i}
              className={
                i === log.length - 1 ? "text-emerald-300" : "text-slate-300"
              }
            >
              <span className="text-slate-600">{i}</span> {line}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
