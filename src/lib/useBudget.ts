"use client";

import { parseBudget } from "./budget";
import { useStored } from "./useStored";

// The private budget lives only on this phone, so nobody else in the group
// can see it.
export function useBudget(): [number | null, (value: number | null) => void] {
  const [raw, setRaw] = useStored("fairbite.budget");
  return [parseBudget(raw), (v) => setRaw(v === null ? null : String(v))];
}
