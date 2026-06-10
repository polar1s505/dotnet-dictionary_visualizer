import { CAPACITY, type Entry } from "../types/dictionary";
import { EntrySlot } from "./EntrySlot";

interface EntriesArrayProps {
  entries: Entry[];
  freeList: number;
}

export function EntriesArray({ entries, freeList }: EntriesArrayProps) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        entries
      </h2>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: CAPACITY }, (_, i) => (
          <EntrySlot
            key={i}
            index={i}
            entry={entries[i]}
            isFreeListHead={i === freeList}
          />
        ))}
      </div>
    </section>
  );
}
