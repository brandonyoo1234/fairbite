"use client";

import { useStored } from "./useStored";

// The phone owner's name, saved only on this phone next to their budget.
export function useMyName(): [string, (value: string) => void] {
  const [raw, setRaw] = useStored("fairbite.name");
  return [raw ?? "", (v) => setRaw(v.trim() === "" ? null : v.trim().slice(0, 20))];
}
