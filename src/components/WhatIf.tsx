"use client";

import { useState } from "react";
import { checkBudget, shareIfAdded } from "@/lib/budget";
import { toWon } from "@/lib/money";
import type { SharedDish } from "@/lib/split";
import { useBudget } from "@/lib/useBudget";
import { useLang } from "@/lib/i18n";
import { LockIcon, MoneyInput, safe } from "./ui";

/**
 * "Thinking of ordering more?": check privately what my share would become
 * if someone adds another dish, before I agree to it. Nothing here changes
 * the bill.
 */
export function WhatIf({
  orders,
  shared,
  extra,
  me,
}: {
  orders: number[];
  shared: SharedDish[];
  extra: number;
  me: number;
}) {
  const { t } = useLang();
  const [budget] = useBudget();
  const [price, setPrice] = useState("");
  const [onlyMe, setOnlyMe] = useState(false);

  const dish = { price: toWon(price), eaters: onlyMe ? [me] : orders.map((_, i) => i) };
  const result = dish.price > 0 ? safe(() => shareIfAdded(orders, shared, extra, me, dish)) : {};
  const status = result.value !== undefined ? checkBudget(result.value, budget) : null;

  return (
    <section className="rounded-2xl border border-dashed border-jade/50 bg-jade-soft/40 p-4">
      <h2 className="flex items-center gap-2 font-semibold text-jade-deep">
        <LockIcon />
        {t.whatIfTitle}
      </h2>
      <p className="mt-1 text-xs text-muted">{t.whatIfHelp}</p>
      <div className="mt-3 space-y-3">
        <MoneyInput placeholder="15,000" aria-label={t.dishPrice} value={price} onChange={setPrice} />
        <div className="grid grid-cols-2 gap-1 rounded-full border border-line bg-paper p-1 text-sm" role="radiogroup">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              role="radio"
              aria-checked={onlyMe === v}
              className={`rounded-full py-1.5 ${onlyMe === v ? "bg-jade text-paper" : "text-muted"}`}
              onClick={() => setOnlyMe(v)}
            >
              {v ? t.justMe : t.everyone}
            </button>
          ))}
        </div>
        {result.value !== undefined && (
          <div role="status" className="space-y-1 text-sm">
            <p className="font-medium">{t.wouldBe(result.value)}</p>
            {status?.kind === "none" && <p className="text-muted">{t.setBudgetFirst}</p>}
            {status?.kind === "under" && <p className="text-jade-deep">{t.within(status.left)}</p>}
            {status?.kind === "over" && <p className="font-medium text-seal">{t.over(status.by)}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
