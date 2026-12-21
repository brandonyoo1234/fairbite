import { describe, expect, it } from "vitest";
import { checkBudget, parseBudget } from "./budget";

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
