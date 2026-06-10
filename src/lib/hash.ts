export function hashOf(key: string): number {
  let hash = 0;
  for (const ch of key) {
    hash += ch.charCodeAt(0);
  }

  return hash;
}

export function getBucketIndex(hash: number, capacity: number): number {
  return hash % capacity;
}
