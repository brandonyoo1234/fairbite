"use client";

import { useSyncExternalStore } from "react";
import { parseBudget } from "./budget";

// The budget lives only in this browser's localStorage. It is never sent
// to a server, so nobody else in the group can see it.
const KEY = "fairbite.budget";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // keeps other tabs in step
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useBudget(): [number | null, (value: number | null) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY),
    () => null, // the server never knows the budget
  );
  const set = (value: number | null) => {
    if (value === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, String(value));
    listeners.forEach((l) => l());
  };
  return [parseBudget(raw), set];
}
