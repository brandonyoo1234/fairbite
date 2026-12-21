import { describe, expect, it } from "vitest";
import { checkBudget, parseBudget, shareIfAdded } from "./budget";

describe("checkBudget", () => {
  it("says how much is left when under budget", () => {
    expect(checkBudget(44000, 50000)).toEqual({ kind: "under", left: 6000 });
  });

  it("counts exactly hitting the budget as under", () => {
    expect(checkBudget(50000, 50000)).toEqual({ kind: "under", left: 0 });
  });

  it("says how much over when over budget", () => {
    expect(checkBudget(54864, 50000)).toEqual({ kind: "over", by: 4864 });
  });

  it("does nothing without a budget", () => {
    expect(checkBudget(1000, null)).toEqual({ kind: "none" });
    expect(checkBudget(1000, 0)).toEqual({ kind: "none" });
  });
});

describe("parseBudget", () => {
  it("accepts commas and the won sign", () => {
    expect(parseBudget("₩50,000")).toBe(50000);
  });

  it("rejects empty, negative, decimal and junk input", () => {
    for (const bad of [null, "", "-5", "12.5", "abc"]) {
      expect(parseBudget(bad)).toBeNull();
    }
  });
});

describe("shareIfAdded (before you order)", () => {
  const orders = [30000, 51000, 51000];

  it("shows my new share if a dish is shared by everyone", () => {
    expect(shareIfAdded(orders, [], 0, 0, { price: 15000, eaters: [0, 1, 2] })).toBe(35000);
  });

  it("shows my new share if only I order it", () => {
    expect(shareIfAdded(orders, [], 0, 0, { price: 8000, eaters: [0] })).toBe(38000);
  });

  it("includes existing shared dishes and the service charge", () => {
    const now = 40000; // 30,000 + half of a 20,000 pajeon
    const later = shareIfAdded(orders, [{ price: 20000, eaters: [0, 2] }], 0, 0, {
      price: 15000,
      eaters: [0, 1, 2],
    });
    expect(later).toBe(now + 5000);
  });

  it("works with the budget check", () => {
    const share = shareIfAdded(orders, [], 0, 0, { price: 15000, eaters: [0, 1, 2] });
    expect(checkBudget(share, 32000)).toEqual({ kind: "over", by: 3000 });
  });
});
