// Helpers for typing money: the field shows "30,000" while the app keeps
// the plain digits "30000".

/** Keep only digits, drop leading zeros, cap at 12 digits (₩999,999,999,999). */
export function cleanMoney(typed: string): string {
  return typed.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
}

/** "30000" -> "30,000" (empty stays empty). */
export function formatMoney(digits: string): string {
  return digits === "" ? "" : Number(digits).toLocaleString("en-US");
}

/** "30000" -> 30000, "" -> 0 */
export const toWon = (digits: string) => (digits === "" ? 0 : Number(digits));

/** 30000 -> "₩30,000" */
export const won = (n: number) => `₩${n.toLocaleString("en-US")}`;
