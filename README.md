# Dictionary&lt;TKey, TValue&gt; Visualizer

An interactive, educational visualization of how .NET's
`System.Collections.Generic.Dictionary<TKey, TValue>` works **under the hood** —
buckets, entries, collision chains, and the free list — faithfully modeled from
the real [`dotnet/runtime` source](https://github.com/dotnet/runtime/blob/main/src/libraries/System.Private.CoreLib/src/System/Collections/Generic/Dictionary.cs).

Add and remove keys and watch the two backing arrays, the 1-based bucket
encoding, the tri-state `next` field, and the LIFO free list update in real time.

---

## What it models

A simplified dictionary with **fixed capacity (no resize)**, using the real
encodings from the .NET implementation:

- **Two arrays.** `buckets` (the index) points into `entries` (the data). An item
  is stored in the first free `entries` slot — **not** by its hash. `hash % capacity`
  selects a bucket; the bucket holds the head of that bucket's collision chain.
- **1-based bucket encoding.** A bucket stores `index + 1`; `0` means empty. This
  is why a freshly zeroed array already reads as "all empty". The `±1` shift lives
  **only** at the bucket read/write boundary.
- **The `next` field carries three meanings:**

  | `next`        | meaning                                         |
  | ------------- | ----------------------------------------------- |
  | `>= 0`        | occupied — index of the next entry in the chain |
  | `== -1`       | occupied — end of the chain                     |
  | `<= -2`       | free slot (a hole), encoding the free list      |

- **Free list encoding.** A freed slot stores `START_OF_FREELIST - nextHole`
  (`START_OF_FREELIST = -3`). So `-2` = free with no further holes, `-3` = next
  hole is index 0, `-4` = index 1, … The formula is self-inverse.
- **Insertion at the head.** A new entry takes the old chain head as its `next`;
  the bucket is re-pointed to the new entry.
- **Removal by key** walks the chain with a `last`/`i` pointer pair, handling the
  head vs. middle cases, and pushes the freed slot onto the free list — so holes
  are reused **LIFO**.

### The four quantities

| field       | meaning                                              |
| ----------- | ---------------------------------------------------- |
| `count`     | high-water mark — slots ever used (includes holes)   |
| `freeCount` | number of holes                                      |
| `freeList`  | head hole index (`-1` = none)                        |
| _live_      | actual element count = `count - freeCount`           |

### Not modeled (yet)

Resize, fast-mod, custom comparers, hash randomization, `_version`. The hash is
intentionally simplified to **the sum of char codes** so collisions are easy to
craft by hand (e.g. `"ab"` and `"ba"` both hash to `195`).

---

## Tech stack

- **React 19** + **TypeScript** (with the React Compiler)
- **Vite** for dev/build
- **Tailwind CSS v4** for styling
- **Vitest** for the domain test suite

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the dev server
npm test         # run the test suite (watch mode)
npm run test:run # run the tests once
npm run build    # type-check and build for production
```

## Project structure

```
src/
├── types/dictionary.ts        # the contract: Entry, DictionaryState, Action, constants
├── lib/
│   ├── hash.ts                # hashOf, getBucketIndex — pure functions
│   └── dictionarySimulator.ts # createInitialState + reducer (add / remove / reset)
├── hooks/useDictionary.ts     # the single useReducer wiring
├── components/                # presentational components (props → render)
│   ├── AddItemForm.tsx        #   key/value inputs + live hash preview
│   ├── BucketsArray.tsx       #   the buckets[] index
│   ├── EntriesArray.tsx       #   the entries[] data, padded to capacity
│   ├── EntrySlot.tsx          #   one slot: occupied / free / empty
│   ├── FreeListIndicator.tsx  #   count / freeCount / freeList / live
│   ├── OperationLog.tsx       #   operation history
│   └── Legend.tsx             #   color legend
└── App.tsx                    # composition
```

**Design principle:** `lib/` knows nothing about React (pure, testable in
isolation); components are dumb (props in, markup out); the reducer is strictly
immutable (copies, never mutation).

## Roadmap

- **Step mode** — an operation emits a `Step[]`, with a player/cursor to scrub
  through each line of `TryInsert` / `Remove` (event sourcing).
- **Resize** — grow capacity and rehash, like the real dictionary.
- **Chain arrows** — an SVG overlay drawing the collision chains.

---

> A learning project: the domain logic is a hand-written, line-by-line port of
> the real .NET dictionary internals.
