import { useState } from "react";
import { CAPACITY } from "../types/dictionary";
import { getBucketIndex, hashOf } from "../lib/hash";

interface AddItemFormProps {
  onAdd: (key: string, value: string) => void;
  onRemove: (key: string) => void;
  onReset: () => void;
}

export function AddItemForm({ onAdd, onRemove, onReset }: AddItemFormProps) {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");

  const hash = key ? hashOf(key) : null;
  const bucket = hash !== null ? getBucketIndex(hash, CAPACITY) : null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Key
          <input
            value={key}
            onChange={(e) => setKey(e.currentTarget.value)}
            placeholder="e.g. ab"
            className="mt-1 w-40 rounded-md border border-slate-300 px-3 py-2 font-mono text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-600">
          Value
          <input
            value={value}
            onChange={(e) => setValue(e.currentTarget.value)}
            placeholder="e.g. 42"
            className="mt-1 w-40 rounded-md border border-slate-300 px-3 py-2 font-mono text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <div className="flex gap-2">
          <button
            onClick={() => onAdd(key, value)}
            disabled={!key}
            className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Add
          </button>
          <button
            onClick={() => onRemove(key)}
            disabled={!key}
            className="rounded-md bg-rose-600 px-4 py-2 font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Remove
          </button>
          <button
            onClick={onReset}
            className="rounded-md border border-slate-300 bg-slate-100 px-4 py-2 font-medium text-slate-700 transition hover:bg-slate-200"
          >
            Reset
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-500">
        {hash === null ? (
          "Type a key to preview its hash and bucket"
        ) : (
          <>
            <span className="font-mono text-slate-700">hashOf("{key}")</span> ={" "}
            <span className="font-mono font-semibold text-slate-900">{hash}</span>{" "}
            → bucket{" "}
            <span className="font-mono font-semibold text-blue-600">
              {hash} % {CAPACITY} = {bucket}
            </span>
          </>
        )}
      </p>
    </section>
  );
}
