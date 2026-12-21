// FairBite calculation engine.
// All money is whole Korean won (KRW has no smaller unit), so every amount
// is an integer and every split must add back up to the exact total.

function assertWon(value: number, label: string) {
  if (!Number.isSafeInteger(value)) {
    throw new Error(`${label} must be a whole number of won`);
  }
}

/**
 * Divide `total` won in proportion to `weights`, using whole won only.
 * Each person first gets the rounded-down share; the leftover won (always
 * fewer than the number of people) go one at a time to whoever lost the
 * biggest fraction. Ties go to the earlier person, so results never change
 * between runs. Works for negative totals too (e.g. a discount).
 */
export function allocate(total: number, weights: number[]): number[] {
  assertWon(total, "Total");
  if (weights.length === 0) throw new Error("Need at least one person");
  if (weights.some((w) => !Number.isFinite(w) || w < 0)) {
    throw new Error("Weights must be zero or positive");
  }
  const weightSum = weights.reduce((a, b) => a + b, 0);
  if (weightSum === 0) throw new Error("At least one weight must be above zero");

  const sign = total < 0 ? -1 : 1;
  const abs = Math.abs(total);
  const exact = weights.map((w) => (abs * w) / weightSum);
  const shares = exact.map(Math.floor);
  let leftover = abs - shares.reduce((a, b) => a + b, 0);

  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const { i } of order) {
    if (leftover === 0) break;
    shares[i] += 1;
    leftover -= 1;
  }
  return shares.map((s) => s * sign || 0);
}

/** Quick Split: everyone pays the same, extra won go to the first people. */
export function splitEvenly(total: number, people: number): number[] {
  if (!Number.isSafeInteger(people) || people < 1) {
    throw new Error("Need at least one person");
  }
  return allocate(total, Array(people).fill(1));
}

/**
 * Each person pays for what they ordered, plus a fair share of any extra
 * (service charge, delivery fee) or minus a share of a discount. The extra
 * is shared in proportion to what each person ordered.
 */
export function splitByOrders(orders: number[], extra = 0): number[] {
  orders.forEach((o, i) => assertWon(o, `Order ${i + 1}`));
  if (orders.some((o) => o < 0)) throw new Error("Orders can't be negative");
  const extraShares = extra === 0 ? orders.map(() => 0) : allocate(extra, orders);
  return orders.map((o, i) => o + extraShares[i]);
}

export type SharedDish = { price: number; eaters: number[] };

/**
 * Cashier Mode with shared dishes: each person's own orders, plus an even
 * share of every dish they shared (only among the people who ate it), plus
 * their share of any service charge or discount.
 */
export function splitWithShared(
  orders: number[],
  shared: SharedDish[],
  extra = 0,
): number[] {
  const subtotals = [...orders];
  shared.forEach((dish, d) => {
    assertWon(dish.price, `Shared dish ${d + 1}`);
    if (dish.price < 0) throw new Error("Dish prices can't be negative");
    const eaters = [...new Set(dish.eaters)].filter((i) => i >= 0 && i < orders.length);
    if (dish.price === 0) return;
    if (eaters.length === 0) throw new Error(`Pick who shared dish ${d + 1}`);
    const weights = orders.map((_, i) => (eaters.includes(i) ? 1 : 0));
    allocate(dish.price, weights).forEach((s, i) => (subtotals[i] += s));
  });
  return splitByOrders(subtotals, extra);
}
