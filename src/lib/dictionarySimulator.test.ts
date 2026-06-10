import { describe, it, expect } from "vitest";
import { createInitialState, dictionaryReducer } from "./dictionarySimulator";
import {
  ActionType,
  START_OF_FREELIST,
  CAPACITY,
  type DictionaryState,
} from "../types/dictionary";

// Small helpers so the scenarios read like operations, not dispatch boilerplate.
const add = (s: DictionaryState, key: string, value = "v"): DictionaryState =>
  dictionaryReducer(s, { type: ActionType.Add, key, value });

const remove = (s: DictionaryState, key: string): DictionaryState =>
  dictionaryReducer(s, { type: ActionType.Remove, key });

// Reference hashes (sum of char codes), bucket = hash % CAPACITY(5):
//   "ab" = 195 -> bucket 0      "ba" = 195 -> bucket 0 (collides with "ab")
//   "A"  =  65 -> bucket 0      "c"  =  99 -> bucket 4
//   "x"  = 120 -> bucket 0      "y"  = 121 -> bucket 1

describe("add", () => {
  it("inserts a key into an empty dictionary", () => {
    const next = add(createInitialState(), "ab");

    expect(next.count).toBe(1);
    expect(next.entries[0]).toMatchObject({ key: "ab", value: "v", next: -1 });
    expect(next.buckets[0]).toBe(1); // 1-based encoding: entry index 0 + 1
    expect(next.freeList).toBe(-1);
    expect(next.freeCount).toBe(0);
  });

  it("inserts a collision at the head of the chain", () => {
    const next = add(add(createInitialState(), "ab"), "ba");

    expect(next.count).toBe(2);
    // "ba" is the newest -> it becomes the head; bucket points at index 1 (+1).
    expect(next.buckets[0]).toBe(2);
    expect(next.entries[1]).toMatchObject({ key: "ba", next: 0 }); // -> "ab"
    expect(next.entries[0]).toMatchObject({ key: "ab", next: -1 }); // chain end
  });

  it("does not mutate the previous state", () => {
    const state = createInitialState();
    add(state, "ab");

    // Original untouched -> the reducer returned copies (mutation pitfall #1).
    expect(state.entries).toEqual([]);
    expect(state.count).toBe(0);
  });

  it("rejects a duplicate key without changing the table", () => {
    const state = add(createInitialState(), "ab", "v");
    const next = add(state, "ab", "w");

    expect(next.count).toBe(1);
    expect(next.entries).toHaveLength(1);
    expect(next.entries[0].value).toBe("v"); // not overwritten with "w"
    expect(next.log.at(-1)).toContain("duplication");
  });

  it("rejects insertion when the dictionary is full (no resize in v1)", () => {
    // Five distinct buckets: a=2, b=3, c=4, d=0, e=1 -> fills all CAPACITY slots.
    let s = createInitialState();
    for (const k of ["a", "b", "c", "d", "e"]) s = add(s, k);
    expect(s.count).toBe(CAPACITY);

    const next = add(s, "f");
    expect(next.count).toBe(CAPACITY); // unchanged
    expect(next.entries).toHaveLength(CAPACITY);
    expect(next.log.at(-1)).toContain("full");
  });
});

describe("remove", () => {
  it("removes the head of a 3-element chain and re-points the bucket", () => {
    // Chain in bucket 0: ba(2) -> ab(1) -> A(0)
    let s = createInitialState();
    s = add(s, "A");
    s = add(s, "ab");
    s = add(s, "ba");
    expect(s.buckets[0]).toBe(3); // head = index 2 ("ba")

    const next = remove(s, "ba"); // head victim
    expect(next.buckets[0]).toBe(2); // new head = index 1 ("ab")
    expect(next.entries[2]).toMatchObject({ key: "", next: -2 }); // freed slot
    expect(next.freeList).toBe(2);
    expect(next.freeCount).toBe(1);
  });

  it("removes a middle node by re-linking the predecessor", () => {
    // Chain: ba(2) -> ab(1) -> A(0); remove the middle "ab".
    let s = createInitialState();
    s = add(s, "A");
    s = add(s, "ab");
    s = add(s, "ba");

    const next = remove(s, "ab"); // middle victim, predecessor is "ba" (index 2)
    expect(next.buckets[0]).toBe(3); // head unchanged ("ba")
    expect(next.entries[2].next).toBe(0); // "ba" now links straight to "A"
    expect(next.entries[1]).toMatchObject({ key: "", next: -2 }); // slot freed
    expect(next.freeList).toBe(1);
    expect(next.freeCount).toBe(1);
  });

  it("empties the bucket when removing its only element (next -1 -> bucket 0)", () => {
    const s = add(createInitialState(), "c"); // bucket 4, lone element
    const next = remove(s, "c");

    expect(next.buckets[4]).toBe(0); // -1 + 1 = 0, the automatic empty
    expect(next.freeList).toBe(0);
    expect(next.freeCount).toBe(1);
  });

  it("encodes the freed slot's next as START_OF_FREELIST - oldFreeList", () => {
    const s0 = add(add(createInitialState(), "ab"), "c"); // freeList -1
    const s1 = remove(s0, "ab");
    // first hole: -3 - (-1) = -2 (free, no further holes)
    expect(s1.entries[0].next).toBe(START_OF_FREELIST - s0.freeList);

    const s2 = remove(s1, "c");
    // second hole points back at the first: -3 - 0 = -3
    expect(s2.entries[1].next).toBe(START_OF_FREELIST - s1.freeList);
  });

  it("leaves a missing key untouched and logs not found", () => {
    const s = add(createInitialState(), "ab");
    const next = remove(s, "zz");

    expect(next.count).toBe(1);
    expect(next.entries).toHaveLength(1);
    expect(next.log.at(-1)).toContain("not found");
  });

  it("does not mutate the previous state", () => {
    const s = add(createInitialState(), "ab");
    const before = structuredClone(s);
    remove(s, "ab");
    expect(s).toEqual(before);
  });
});

describe("readiness criterion: holes are reused LIFO", () => {
  it("fills the most recently freed slot first", () => {
    // Add 3 (two collide), remove two heads, add two -> reuse holes in LIFO order.
    let s = createInitialState();
    s = add(s, "ab"); // index 0, bucket 0
    s = add(s, "ba"); // index 1, bucket 0 (collision, head)
    s = add(s, "c"); // index 2, bucket 4
    expect(s.count).toBe(3);

    s = remove(s, "ba"); // frees index 1 -> freeList 1
    s = remove(s, "ab"); // frees index 0 -> freeList 0 (head)
    expect(s.freeList).toBe(0);
    expect(s.freeCount).toBe(2);
    expect(s.count).toBe(3); // high-water mark untouched by removals

    s = add(s, "x"); // must take index 0 (last freed)
    expect(s.entries[0].key).toBe("x");
    expect(s.freeList).toBe(1); // decoded from the hole chain
    expect(s.freeCount).toBe(1);

    s = add(s, "y"); // must take index 1
    expect(s.entries[1].key).toBe("y");
    expect(s.freeList).toBe(-1); // free list exhausted
    expect(s.freeCount).toBe(0);

    expect(s.count).toBe(3); // never grew: both inserts reused holes
  });
});

describe("reset", () => {
  it("returns a fresh empty state", () => {
    let s = add(createInitialState(), "ab");
    s = dictionaryReducer(s, { type: ActionType.Reset });

    expect(s.entries).toEqual([]);
    expect(s.count).toBe(0);
    expect(s.freeList).toBe(-1);
    expect(s.freeCount).toBe(0);
    expect(s.buckets).toEqual(Array(CAPACITY).fill(0));
  });
});
