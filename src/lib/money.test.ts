import { describe, expect, it } from "vitest";
import { cleanMoney, formatMoney, toWon, won } from "./money";

describe("money input helpers", () => {
  it("adds commas as you type", () => {
    expect(formatMoney(cleanMoney("30000"))).toBe("30,000");
    expect(formatMoney(cleanMoney("1234567"))).toBe("1,234,567");
  });

  it("re-cleans an already formatted value", () => {
    expect(cleanMoney("30,0005")).toBe("300005");
  });

  it("ignores letters, signs and leading zeros", () => {
    expect(cleanMoney("₩0012a3")).toBe("123");
    expect(cleanMoney("-500")).toBe("500");
    expect(cleanMoney("000")).toBe("0");
  });

  it("converts to whole won", () => {
    expect(toWon("")).toBe(0);
    expect(toWon("51000")).toBe(51000);
    expect(won(54864)).toBe("₩54,864");
  });
});
