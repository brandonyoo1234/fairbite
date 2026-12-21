// Private budget check. The budget itself never leaves the device:
// it is stored in this browser's localStorage and only compared here.

export type BudgetStatus =
  | { kind: "none" }
  | { kind: "under"; left: number }
  | { kind: "over"; by: number };

/** Compare what you owe against your budget, in whole won. */
export function checkBudget(share: number, budget: number | null): BudgetStatus {
  if (budget === null || !Number.isSafeInteger(budget) || budget <= 0) {
    return { kind: "none" };
  }
  return share <= budget
    ? { kind: "under", left: budget - share }
    : { kind: "over", by: share - budget };
}

/** Turn whatever is stored or typed into a budget, or null if it isn't one. */
export function parseBudget(raw: string | null): number | null {
  if (raw === null) return null;
  const n = Number(raw.replace(/[,\s₩]/g, ""));
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}
