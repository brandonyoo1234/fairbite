"use client";

import { useState } from "react";
import { won } from "@/lib/money";
import { useBudget } from "@/lib/useBudget";
import { useLang } from "@/lib/i18n";
import { LockIcon, MoneyInput } from "./ui";

/** Set or clear my private budget. Saved only on this phone. */
export function BudgetPanel() {
  const [budget, setBudget] = useBudget();
  const { t } = useLang();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (budget ? String(budget) : "");
  const save = () => {
    if (draft !== null) setBudget(draft === "" || draft === "0" ? null : Number(draft));
    setDraft(null);
  };

  return (
    <details className="group rounded-2xl border border-line bg-paper/70 px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium">
          <LockIcon className="text-jade" />
          {t.budget}
        </span>
        <span className="font-mono tabular-nums text-muted">
          {budget ? won(budget) : t.notSet}
          <span className="ml-2 inline-block transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
        </span>
      </summary>
      <p className="mt-2 text-xs text-muted">{t.budgetPrivate}</p>
      <div className="mt-2 flex items-center gap-2">
        <MoneyInput
          className="flex-1"
          placeholder="50,000"
          aria-label={t.budgetAmount}
          value={shown}
          onChange={setDraft}
          onBlur={save}
          onKeyDown={(e) => e.key === "Enter" && save()}
        />
        {budget && (
          <button
            className="px-2 text-sm text-muted underline underline-offset-2"
            onClick={() => {
              setBudget(null);
              setDraft(null);
            }}
          >
            {t.clear}
          </button>
        )}
      </div>
    </details>
  );
}
