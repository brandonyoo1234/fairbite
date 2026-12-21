// "Share the bill": the whole bill travels inside the link, after the "#".
// Browsers never send the part after "#" to the server, so the bill stays
// between friends. The private budget is never part of a Bill, so it can't
// end up in a link.

export type Bill = {
  people: { name: string; order: number }[];
  dishes: { name: string; price: number; eaters: number[] }[];
  extra: number; // service charge (+) or discount (-)
};

const MAX_PEOPLE = 50;
const MAX_WON = 999_999_999_999;

const isWon = (n: unknown, allowNegative = false): n is number =>
  Number.isSafeInteger(n) && Math.abs(n as number) <= MAX_WON && (allowNegative || (n as number) >= 0);
const isName = (s: unknown): s is string => typeof s === "string" && s.length <= 20;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text); // keeps Korean names intact
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(code: string): string {
  const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** Bill -> short code for the link. Compact arrays keep the link short. */
export function encodeBill(bill: Bill): string {
  const compact = {
    p: bill.people.map((p) => [p.name, p.order]),
    d: bill.dishes.map((d) => [d.name, d.price, d.eaters]),
    x: bill.extra,
  };
  return toBase64Url(JSON.stringify(compact));
}

/** Code from a link -> Bill, or null if it's broken or doesn't look like a bill. */
export function decodeBill(code: string): Bill | null {
  try {
    const raw = JSON.parse(fromBase64Url(code));
    if (!Array.isArray(raw?.p) || !Array.isArray(raw?.d) || !isWon(raw.x, true)) return null;
    if (raw.p.length < 1 || raw.p.length > MAX_PEOPLE || raw.d.length > MAX_PEOPLE) return null;

    const people = raw.p.map((p: unknown) => {
      if (!Array.isArray(p) || !isName(p[0]) || !isWon(p[1])) throw new Error("bad person");
      return { name: p[0], order: p[1] };
    });
    const dishes = raw.d.map((d: unknown) => {
      if (!Array.isArray(d) || !isName(d[0]) || !isWon(d[1]) || !Array.isArray(d[2])) throw new Error("bad dish");
      const eaters = d[2];
      if (!eaters.every((e: unknown) => Number.isInteger(e) && (e as number) >= 0 && (e as number) < people.length)) {
        throw new Error("bad eaters");
      }
      return { name: d[0], price: d[1], eaters: [...new Set(eaters as number[])] };
    });
    return { people, dishes, extra: raw.x };
  } catch {
    return null;
  }
}

/** The bill code from a URL hash like "#bill=abc", or null. */
export function billCodeFromHash(hash: string): string | null {
  const m = /^#bill=([A-Za-z0-9_-]+)$/.exec(hash);
  return m ? m[1] : null;
}
