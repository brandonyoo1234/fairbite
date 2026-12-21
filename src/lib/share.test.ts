import { describe, expect, it } from "vitest";
import { billCodeFromHash, decodeBill, encodeBill, type Bill } from "./share";

const bill: Bill = {
  people: [
    { name: "Brandon", order: 30000 },
    { name: "민준", order: 51000 },
    { name: "서연", order: 51000 },
  ],
  dishes: [{ name: "피자", price: 20000, eaters: [0, 2] }],
  extra: 10000,
};

describe("share the bill", () => {
  it("round-trips a bill through a link, Korean names included", () => {
    expect(decodeBill(encodeBill(bill))).toEqual(bill);
  });

  it("keeps discounts (negative extra)", () => {
    expect(decodeBill(encodeBill({ ...bill, extra: -5000 }))?.extra).toBe(-5000);
  });

  it("only uses link-safe characters", () => {
    expect(encodeBill(bill)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("never contains a budget", () => {
    // A Bill has no budget field, and nothing extra sneaks into the link.
    const withBudget = { ...bill, budget: 50000 } as Bill;
    const decoded = JSON.stringify(decodeBill(encodeBill(withBudget)));
    expect(decoded).not.toContain("50000");
    expect(decoded).not.toContain("budget");
  });

  it("rejects broken or tampered links", () => {
    expect(decodeBill("not-a-bill")).toBeNull();
    expect(decodeBill("")).toBeNull();
    const tampered = encodeBill({ ...bill, dishes: [{ name: "x", price: 100, eaters: [7] }] });
    expect(decodeBill(tampered)).toBeNull(); // person 8 doesn't exist
    const negative = encodeBill({ ...bill, people: [{ name: "a", order: -1 }] });
    expect(decodeBill(negative)).toBeNull();
  });

  it("reads the code from the URL hash", () => {
    expect(billCodeFromHash("#bill=abc_-1")).toBe("abc_-1");
    expect(billCodeFromHash("#other")).toBeNull();
    expect(billCodeFromHash("")).toBeNull();
  });
});
