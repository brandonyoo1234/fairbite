// The bill you're typing, saved in this browser so switching tabs or
// refreshing doesn't lose it. Like the budget, it is never sent to a server.
// The budget is not part of a draft: it has its own place in localStorage.

import type { Bill } from "./share";

export type Draft = {
  people: { name: string; order: string }[];
  dishes: { name: string; price: string; eaters: number[] }[];
  extra: string;
  isDiscount: boolean;
  paid: boolean[];
  me: number | null;
};

/** An empty bill for three people, where the first one is you. */
export const emptyDraft = (): Draft => ({
  people: [0, 1, 2].map(() => ({ name: "", order: "" })),
  dishes: [],
  extra: "",
  isDiscount: false,
  paid: [],
  me: 0,
});

/** A bill from a friend's link. Nobody is "me" until you tap your name. */
export const draftFromBill = (bill: Bill): Draft => {
  const digits = (n: number) => (n ? String(Math.abs(n)) : "");
  return {
    people: bill.people.map((p) => ({ name: p.name, order: digits(p.order) })),
    dishes: bill.dishes.map((d) => ({ name: d.name, price: digits(d.price), eaters: d.eaters })),
    extra: digits(bill.extra),
    isDiscount: bill.extra < 0,
    paid: [],
    me: null,
  };
};

/** `code` is the link the bill came from, or null for your own bill. */
export const saveDraft = (draft: Draft, code: string | null): string => JSON.stringify({ code, draft });

const isDigits = (s: unknown) => typeof s === "string" && /^\d{0,12}$/.test(s);

/** Saved text -> Draft, or null if it's missing, broken, or from another link. */
export function loadDraft(raw: string | null, code: string | null): Draft | null {
  if (raw === null) return null;
  try {
    const saved = JSON.parse(raw);
    if (saved.code !== code) return null;
    const { people, dishes, extra, isDiscount, paid, me } = saved.draft as Draft;
    const isPerson = (i: unknown) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < people.length;
    const ok =
      people.length > 0 &&
      people.every((p) => typeof p.name === "string" && isDigits(p.order)) &&
      dishes.every((d) => typeof d.name === "string" && isDigits(d.price) && d.eaters.every(isPerson)) &&
      isDigits(extra) &&
      typeof isDiscount === "boolean" &&
      paid.every((p) => typeof p === "boolean") &&
      (me === null || isPerson(me));
    return ok ? { people, dishes, extra, isDiscount, paid, me } : null;
  } catch {
    return null;
  }
}

/** Remove a person and keep "me" and the shared-dish ticks on the right people. */
export function withoutPerson(draft: Draft, i: number): Draft {
  const { me } = draft;
  return {
    ...draft,
    people: draft.people.filter((_, j) => j !== i),
    dishes: draft.dishes.map((d) => ({
      ...d,
      eaters: d.eaters.filter((e) => e !== i).map((e) => (e > i ? e - 1 : e)),
    })),
    me: me === null ? null : me === i ? 0 : me > i ? me - 1 : me,
    paid: [],
  };
}

export type QuickDraft = { total: string; people: number };

/** Saved Quick Split -> its total and people, or the defaults. */
export function loadQuick(raw: string | null): QuickDraft {
  try {
    const { total, people } = JSON.parse(raw ?? "");
    if (isDigits(total) && Number.isInteger(people) && people >= 1 && people <= 50) return { total, people };
  } catch {
    // nothing saved yet, or not readable
  }
  return { total: "", people: 3 };
}
