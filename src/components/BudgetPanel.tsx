"use client";

import { useState } from "react";
import { won } from "@/lib/money";
import { useBudget } from "@/lib/useBudget";
import { useMyName } from "@/lib/useMyName";
import { useLang } from "@/lib/i18n";
import { LockIcon, MoneyInput } from "./ui";

/**
 * "Me": the phone owner's name and private budget, saved only on this phone.
 * Cashier Mode uses the name to know which row is you.
 */
export function BudgetPanel() {
  const { t } = useLang();
  const [budget, setBudget] = useBudget();
  const [myName, setMyName] = useMyName();
  const [draft, setDraft] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const shown = draft ?? (budget ? String(budget) : "");
  const save = () => {
    if (draft !== null) setBudget(draft === "" || draft === "0" ? null : Number(draft));
    setDraft(null);
  };
  const saveName = () => {
    if (nameDraft !== null) setMyName(nameDraft);
    setNameDraft(null);
  };

  return (
    <details className="group rounded-2xl border border-line bg-paper/70 px-4 py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm">
        <span className="flex min-w-0 items-center gap-2 font-medium">
          <LockIcon className="shrink-0 text-jade" />
          <span className="truncate">{myName || t.mePanel}</span>
        </span>
        <span className="shrink-0 font-mono tabular-nums text-muted">
          {budget ? won(budget) : `${t.budget}: ${t.notSet}`}
          <span className="ml-2 inline-block transition-transform group-open:rotate-180" aria-hidden="true">
            ▾
          </span>
        </span>
      </summary>
      <p className="mt-2 text-xs text-muted">{t.mePanelHelp}</p>
      <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2">
        <label htmlFor="my-name" className="text-sm">
          {t.myName}
        </label>
        <input
          id="my-name"
          className="min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 placeholder:text-muted/70 focus:border-jade focus:outline-none"
          placeholder={t.myNamePlaceholder}
          maxLength={20}
          value={nameDraft ?? myName}
          onChange={(e) => setNameDraft(e.target.value)}
          onBlur={saveName}
          onKeyDown={(e) => e.key === "Enter" && saveName()}
        />
        <span className="text-sm">{t.budget}</span>
        <div className="flex min-w-0 items-center gap-2">
          <MoneyInput
            className="min-w-0 flex-1"
            placeholder="50,000"
            aria-label={t.budgetAmount}
            value={shown}
            onChange={setDraft}
            onBlur={save}
            onKeyDown={(e) => e.key === "Enter" && save()}
          />
          {budget && (
            <button
              className="text-sm text-muted underline underline-offset-2"
              onClick={() => {
                setBudget(null);
                setDraft(null);
              }}
            >
              {t.clear}
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
