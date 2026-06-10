const items = [
  { swatch: "border-emerald-300 bg-emerald-50", label: "occupied (next ≥ -1)" },
  { swatch: "border-amber-300 bg-amber-50", label: "free / hole (next ≤ -2)" },
  {
    swatch: "border-dashed border-slate-300 bg-slate-50",
    label: "untouched (index ≥ count)",
  },
];

export function Legend() {
  return (
    <section className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className={`inline-block h-4 w-4 rounded border ${item.swatch}`} />
          {item.label}
        </div>
      ))}
    </section>
  );
}
