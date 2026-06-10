import { useDictionary } from "./hooks/useDictionary";
import { CAPACITY } from "./types/dictionary";
import { AddItemForm } from "./components/AddItemForm";
import { FreeListIndicator } from "./components/FreeListIndicator";
import { BucketsArray } from "./components/BucketsArray";
import { EntriesArray } from "./components/EntriesArray";
import { Legend } from "./components/Legend";
import { OperationLog } from "./components/OperationLog";

function App() {
  const { state, add, remove, reset } = useDictionary();

  return (
    <div className="min-h-screen bg-slate-100 py-8">
      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4">
        <header>
          <h1 className="text-2xl font-bold text-slate-900">
            {"Dictionary<TKey, TValue> visualizer"}
          </h1>
          <p className="text-sm text-slate-500">
            A simplified .NET dictionary — fixed capacity {CAPACITY}, no resize.
            Insertions go to the head of the collision chain; removals leave
            holes reused LIFO via the free list.
          </p>
        </header>

        <AddItemForm onAdd={add} onRemove={remove} onReset={reset} />
        <FreeListIndicator
          count={state.count}
          freeList={state.freeList}
          freeCount={state.freeCount}
        />
        <BucketsArray buckets={state.buckets} />
        <EntriesArray entries={state.entries} freeList={state.freeList} />
        <Legend />
        <OperationLog log={state.log} />
      </main>
    </div>
  );
}

export default App;
