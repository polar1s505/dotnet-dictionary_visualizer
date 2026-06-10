export const START_OF_FREELIST = -3;
export const CAPACITY = 5; // fixed in v1 (no Resize); buckets.length === CAPACITY

export interface Entry {
  hash: number;
  key: string;
  value: string;
  /**0-based index of next entry in chain: -1 means end of chain
   * also encodes whether this entry itself is part of the free list by changing sign
   * and subtracting 3, so -2 means end of free list, -3 means index 0 but on free list,
   * -4 means index 1 but on free list, etc.
   */
  next: number;
}

export interface DictionaryState {
  buckets: number[];
  entries: Entry[];
  count: number; // number of used entries in the entries array (includes free entries)
  freeList: number;
  freeCount: number;
  log: string[];
}

export const ActionType = {
  Add: "Add",
  Remove: "Remove",
  Reset: "Reset",
} as const;

export type Action =
  | { type: typeof ActionType.Add; key: string; value: string }
  | { type: typeof ActionType.Remove; key: string }
  | { type: typeof ActionType.Reset };
