"use client";

import { useSyncExternalStore } from "react";

// A tiny wrapper around this browser's localStorage. Values saved here never
// leave the device: nothing is sent to a server.
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // keeps other tabs in step
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useStored(key: string): [string | null, (value: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null, // the server never knows what's stored on the phone
  );
  const set = (next: string | null) => {
    if (next === null) localStorage.removeItem(key);
    else localStorage.setItem(key, next);
    listeners.forEach((l) => l());
  };
  return [value, set];
}
