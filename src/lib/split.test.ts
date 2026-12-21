import { describe, expect, it } from "vitest";
import { allocate, splitByOrders, splitEvenly, splitWithShared } from "./split";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("splitEvenly", () => {
  it("splits an exact total", () => {
    expect(splitEvenly(132000, 3)).toEqual([44000, 44000, 44000]);
  });

  it("gives leftover won to the first people", () => {
    expect(splitEvenly(100000, 3)).toEqual([33334, 33333, 33333]);
    expect(splitEvenly(10, 4)).toEqual([3, 3, 2, 2]);
  });

  it("rejects bad input", () => {
    expect(() => splitEvenly(1000, 0)).toThrow();
    expect(() => splitEvenly(1000.5, 2)).toThrow();
  });
});

describe("splitByOrders: the 30k / 51k / 51k case", () => {
  const orders = [30000, 51000, 51000];

  it("with no extra, everyone pays their own order", () => {
    expect(splitByOrders(orders)).toEqual(orders);
  });

  it("shares a 10,000 won service charge by order size and still adds up", () => {
    // Exact shares: 2272.7 / 3863.6 / 3863.6 -> 2 leftover won go to the biggest fractions (.727, then the first .636)
    const result = splitByOrders(orders, 10000);
    expect(result).toEqual([32273, 54864, 54863]);
    expect(sum(result)).toBe(142000);
  });

  it("shares a 5,000 won discount the same way", () => {
    const result = splitByOrders(orders, -5000);
    expect(sum(result)).toBe(127000);
    expect(result).toEqual([28864, 49068, 49068]);
  });
});

describe("allocate", () => {
  it("always adds up exactly, even with awkward numbers", () => {
    for (let total = -50; total <= 50; total += 7) {
      expect(sum(allocate(total, [1, 2, 3, 7]))).toBe(total);
    }
  });

  it("is deterministic for ties", () => {
    expect(allocate(2, [1, 1, 1])).toEqual([1, 1, 0]);
  });

  it("gives nothing to zero weights", () => {
    expect(allocate(1000, [0, 1])).toEqual([0, 1000]);
  });
});

describe("splitWithShared", () => {
  it("splits a shared dish only among the people who ate it", () => {
    // 20,000 pajeon shared by persons 1 and 3 only
    expect(splitWithShared([30000, 51000, 51000], [{ price: 20000, eaters: [0, 2] }]))
      .toEqual([40000, 51000, 61000]);
  });

  it("handles awkward shared prices and a service charge, still exact", () => {
    const result = splitWithShared(
      [30000, 51000, 51000],
      [{ price: 10000, eaters: [0, 1, 2] }],
      10000,
    );
    expect(sum(result)).toBe(152000);
  });

  it("refuses a shared dish nobody ate", () => {
    expect(() => splitWithShared([1000], [{ price: 500, eaters: [] }])).toThrow();
  });

  it("ignores empty dishes", () => {
    expect(splitWithShared([1000, 2000], [{ price: 0, eaters: [] }])).toEqual([1000, 2000]);
  });
});
