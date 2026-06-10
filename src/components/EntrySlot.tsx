import { START_OF_FREELIST, type Entry } from "../types/dictionary";

interface EntrySlotProps {
  index: number;
  entry: Entry | undefined;
  isFreeListHead: boolean;
}

type SlotKind = "occupied" | "free" | "empty";
function slotKind(entry: Entry | undefined): SlotKind {
  if (entry === undefined) return "empty"; // never touched (index >= count)
  return entry.next <= -2 ? "free" : "occupied";
}

const styles: Record<SlotKind, string> = {
  occupied: "border-emerald-300 bg-emerald-50",
  free: "border-amber-300 bg-amber-50",
  empty: "border-dashed border-slate-300 bg-slate-50",
};

export function EntrySlot({ index, entry, isFreeListHead }: EntrySlotProps) {
  const kind = slotKind(entry);

  return (
    <div
      className={`relative flex min-h-24 w-40 flex-col gap-1 rounded-lg border p-3 shadow-sm ${styles[kind]} ${
        isFreeListHead ? "ring-2 ring-amber-400 ring-offset-1" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">[{index}]</span>
        {isFreeListHead && (
          <span className="rounded bg-amber-400 px-1.5 text-[10px] font-bold text-white">
            freeListHead
          </span>
        )}
      </div>

      {kind === "occupied" && entry && (
        <>
          <div className="font-mono text-sm font-semibold text-slate-900">
            {entry.key} <span className="text-slate-400">=</span> {entry.value}
          </div>
          <div className="font-mono text-xs text-slate-500">
            hash {entry.hash}
          </div>
          <div className="font-mono text-xs text-slate-500">
            next {entry.next}{" "}
            <span className="text-slate-400">
              {entry.next === -1 ? "(end)" : `(→ entry ${entry.next})`}
            </span>
          </div>
        </>
      )}

      {kind === "free" && entry && (
        <>
          <div className="text-sm font-semibold text-amber-700">
            free (hole)
          </div>
          <div className="font-mono text-xs text-amber-600">
            next {entry.next}{" "}
            <span className="text-amber-400">
              {entry.next === -2
                ? "(end of free list)"
                : `(→ free ${START_OF_FREELIST - entry.next})`}
            </span>
          </div>
        </>
      )}

      {kind === "empty" && (
        <div className="text-sm text-slate-400">untouched</div>
      )}
    </div>
  );
}
