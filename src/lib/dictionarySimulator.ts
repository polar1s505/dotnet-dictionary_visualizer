import {
  ActionType,
  CAPACITY,
  START_OF_FREELIST,
  type Action,
  type DictionaryState,
} from "../types/dictionary";
import { getBucketIndex, hashOf } from "./hash";

export function createInitialState(): DictionaryState {
  return {
    buckets: Array(CAPACITY).fill(0),
    entries: [],
    count: 0,
    freeList: -1,
    freeCount: 0,
    log: [],
  };
}

export function dictionaryReducer(
  state: DictionaryState,
  action: Action,
): DictionaryState {
  switch (action.type) {
    case ActionType.Add:
      return tryInsert(state, action.key, action.value);
    case ActionType.Remove:
      return remove(state, action.key);
    case ActionType.Reset:
      return createInitialState();
    default: {
      const _er: never = action;
      return _er;
    }
  }
}

function tryInsert(
  state: DictionaryState,
  key: string,
  value: string,
): DictionaryState {
  const hash = hashOf(key);
  const bucketIndex = getBucketIndex(hash, CAPACITY);

  let i = state.buckets[bucketIndex] - 1;
  while (i >= 0) {
    if (state.entries[i].hash === hash && state.entries[i].key === key) {
      return {
        ...state,
        log: [...state.log, "Key duplication!"],
      };
    }

    i = state.entries[i].next;
  }

  let index: number;
  let freeList = state.freeList;
  let freeCount = state.freeCount;
  let count = state.count;
  if (freeCount > 0) {
    index = freeList;
    freeList = START_OF_FREELIST - state.entries[index].next;
    freeCount--;
  } else {
    if (count === CAPACITY)
      return { ...state, log: [...state.log, "Dictionary is full"] }; // .NET dictionary resizes here but for simplicity fixed capacity is used

    index = count;
    count++;
  }

  const buckets = [...state.buckets];
  const entries = [...state.entries];

  entries[index] = { hash, key, value, next: state.buckets[bucketIndex] - 1 };
  buckets[bucketIndex] = index + 1;

  return {
    buckets,
    entries,
    count,
    freeList,
    freeCount,
    log: [...state.log, `Added '${key}'`],
  };
}

function remove(state: DictionaryState, key: string): DictionaryState {
  const hash = hashOf(key);
  const bucketIndex = getBucketIndex(hash, CAPACITY);
  let i = state.buckets[bucketIndex] - 1;
  let prevIndex = -1;

  const buckets = [...state.buckets];
  const entries = [...state.entries];
  let freeList = state.freeList;
  let freeCount = state.freeCount;
  while (i >= 0) {
    if (state.entries[i].hash === hash && state.entries[i].key === key) {
      if (prevIndex < 0) {
        buckets[bucketIndex] = state.entries[i].next + 1;
      } else {
        entries[prevIndex] = {
          ...entries[prevIndex],
          next: state.entries[i].next,
        };
      }

      entries[i] = {
        hash: 0,
        key: "",
        value: "",
        next: START_OF_FREELIST - freeList,
      };

      freeList = i;
      freeCount++;

      return {
        buckets,
        entries,
        count: state.count,
        freeList,
        freeCount,
        log: [...state.log, `Removed '${key}'`],
      };
    }

    prevIndex = i;
    i = state.entries[i].next;
  }

  return { ...state, log: [...state.log, `'${key}' not found!`] };
}
