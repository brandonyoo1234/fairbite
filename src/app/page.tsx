"use client";

import { useState } from "react";
import { splitByOrders, splitEvenly } from "@/lib/split";
import { checkBudget, parseBudget } from "@/lib/budget";
import { useBudget } from "@/lib/useBudget";

const won = (n: number) => `₩${n.toLocaleString("ko-KR")}`;
const toInt = (s: string) => (s.trim() === "" ? 0 : Number(s.replace(/[,\s]/g, "")));

function safe<T>(fn: () => T): { value?: T; error?: string } {
  try {
    return { value: fn() };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

function BudgetSetting() {
  const [budget, setBudget] = useBudget();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (budget ? String(budget) : "");
  return (
    <details className="mb-5 rounded-lg border px-3 py-2">
      <summary className="cursor-pointer text-sm">
        My budget: {budget ? won(budget) : "not set"}
      </summary>
      <p className="mt-2 text-xs text-neutral-500">
        Only saved on this device. It is never uploaded or shown to anyone else.
      </p>
      <div className="mt-2 flex gap-2">
        <input
          inputMode="numeric"
          className="flex-1 rounded-lg border px-3 py-2"
          placeholder="50000"
          aria-label="My budget in won"
          value={shown}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft !== null) setBudget(parseBudget(draft));
            setDraft(null);
          }}
        />
        {budget && (
          <button className="text-sm underline" onClick={() => { setBudget(null); setDraft(null); }}>
            Clear
          </button>
        )}
      </div>
    </details>
  );
}

function BudgetNote({ share }: { share: number }) {
  const [budget] = useBudget();
  const status = checkBudget(share, budget);
  if (status.kind === "none") return null;
  return status.kind === "under" ? (
    <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
      Your share is within budget. {won(status.left)} left.
    </p>
  ) : (
    <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
      Your share is {won(status.by)} over your budget.
    </p>
  );
}

function QuickSplit() {
  const [total, setTotal] = useState("");
  const [people, setPeople] = useState(3);
  const result = total ? safe(() => splitEvenly(toInt(total), people)) : {};

  return (
    <section className="space-y-4">
      <label className="block">
        <span className="text-sm text-neutral-600">Bill total (won)</span>
        <input
          inputMode="numeric"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-lg"
          placeholder="100000"
          value={total}
          onChange={(e) => setTotal(e.target.value)}
        />
      </label>
      <div className="flex items-center gap-3">
        <span className="text-sm text-neutral-600">People</span>
        <button className="h-9 w-9 rounded-lg border" onClick={() => setPeople(Math.max(1, people - 1))} aria-label="Fewer people">−</button>
        <span className="w-6 text-center text-lg tabular-nums">{people}</span>
        <button className="h-9 w-9 rounded-lg border" onClick={() => setPeople(people + 1)} aria-label="More people">+</button>
      </div>
      {result.error && <p className="text-red-600">{result.error}</p>}
      {result.value && <BudgetNote share={Math.max(...result.value)} />}
      {result.value && (
        <ul className="divide-y rounded-lg border">
          {result.value.map((amt, i) => (
            <li key={i} className="flex justify-between px-3 py-2 tabular-nums">
              <span>Person {i + 1}</span>
              <span className="font-medium">{won(amt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function CashierMode() {
  const [orders, setOrders] = useState(["", "", ""]);
  const [extra, setExtra] = useState("");
  const [paid, setPaid] = useState<boolean[]>([]);
  const [me, setMe] = useState(0);
  const filled = orders.map(toInt);
  const result = filled.some((o) => o > 0)
    ? safe(() => splitByOrders(filled, toInt(extra)))
    : {};

  const update = (i: number, v: string) => {
    setOrders(orders.map((o, j) => (j === i ? v : o)));
    setPaid([]);
  };

  return (
    <section className="space-y-4">
      <p className="text-sm text-neutral-600">
        Enter what each person ordered. Show this screen to the cashier and tap each row once that card is charged.
      </p>
      {orders.map((o, i) => (
        <div key={i} className="flex items-center gap-2">
          <label className="flex w-24 items-center gap-1 text-sm">
            <input type="radio" name="me" checked={me === i} onChange={() => setMe(i)} aria-label={`Person ${i + 1} is me`} />
            {me === i ? "Me" : `Person ${i + 1}`}
          </label>
          <input
            inputMode="numeric"
            className="flex-1 rounded-lg border px-3 py-2"
            placeholder="30000"
            value={o}
            onChange={(e) => update(i, e.target.value)}
          />
          {orders.length > 1 && (
            <button className="px-2 text-neutral-500" aria-label={`Remove person ${i + 1}`} onClick={() => { setOrders(orders.filter((_, j) => j !== i)); setPaid([]); setMe(0); }}>✕</button>
          )}
        </div>
      ))}
      <button className="text-sm underline" onClick={() => setOrders([...orders, ""])}>+ Add person</button>
      <label className="block">
        <span className="text-sm text-neutral-600">Service charge / delivery (use − for a discount)</span>
        <input
          inputMode="numeric"
          className="mt-1 w-full rounded-lg border px-3 py-2"
          placeholder="0"
          value={extra}
          onChange={(e) => { setExtra(e.target.value); setPaid([]); }}
        />
      </label>
      {result.error && <p className="text-red-600">{result.error}</p>}
      {result.value && result.value[me] !== undefined && <BudgetNote share={result.value[me]} />}
      {result.value && (
        <div className="rounded-xl bg-neutral-900 p-4 text-white">
          <p className="mb-2 text-sm text-neutral-300">
            Total {won(result.value.reduce((a, b) => a + b, 0))}: charge each card
          </p>
          <ul className="space-y-2">
            {result.value.map((amt, i) => (
              <li key={i}>
                <button
                  className={`flex w-full justify-between rounded-lg px-4 py-3 text-2xl tabular-nums ${paid[i] ? "bg-green-700 line-through opacity-70" : "bg-neutral-800"}`}
                  onClick={() => setPaid(result.value!.map((_, j) => (j === i ? !paid[j] : !!paid[j])))}
                >
                  <span>Card {i + 1}</span>
                  <span>{won(amt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const [tab, setTab] = useState<"quick" | "cashier">("quick");
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-5">
      <h1 className="text-2xl font-semibold">FairBite</h1>
      <p className="mb-5 text-neutral-600">Split the bill to the exact won.</p>
      <div className="mb-5 grid grid-cols-2 rounded-lg border p-1" role="tablist">
        {(["quick", "cashier"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`rounded-md py-2 text-sm ${tab === t ? "bg-neutral-900 text-white" : ""}`}
            onClick={() => setTab(t)}
          >
            {t === "quick" ? "Quick Split" : "Cashier Mode"}
          </button>
        ))}
      </div>
      <BudgetSetting />
      {tab === "quick" ? <QuickSplit /> : <CashierMode />}
    </main>
  );
}
