"use client";

import { toWon } from "@/lib/money";
import { splitEvenly } from "@/lib/split";
import { loadQuick, type QuickDraft } from "@/lib/draft";
import { useStored } from "@/lib/useStored";
import { useLang } from "@/lib/i18n";
import { BudgetNote, CopySummary, MoneyInput, Receipt, safe, Section } from "./ui";

export function QuickSplit() {
  const { t } = useLang();
  // Saved on this phone, so switching tabs or refreshing keeps it.
  const [saved, setSaved] = useStored("fairbite.quick");
  const { total, people } = loadQuick(saved);
  const save = (change: Partial<QuickDraft>) => setSaved(JSON.stringify({ total, people, ...change }));
  const result = toWon(total) > 0 ? safe(() => splitEvenly(toWon(total), people)) : {};
  const rows = result.value?.map((amount, i) => ({ label: t.person(i + 1), amount }));

  return (
    <div className="space-y-4">
      <Section className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium">{t.billTotal}</span>
          <MoneyInput className="mt-1" placeholder="100,000" value={total} onChange={(v) => save({ total: v })} />
        </label>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{t.people}</span>
          <div className="flex items-center gap-1 rounded-full border border-line bg-paper p-1">
            <button
              className="h-9 w-9 rounded-full text-lg hover:bg-celadon disabled:opacity-30"
              onClick={() => save({ people: Math.max(1, people - 1) })}
              disabled={people <= 1}
              aria-label={t.fewer}
            >
              −
            </button>
            <span className="w-8 text-center font-mono text-lg tabular-nums" aria-live="polite">
              {people}
            </span>
            <button
              className="h-9 w-9 rounded-full text-lg hover:bg-celadon"
              onClick={() => save({ people: Math.min(50, people + 1) })}
              aria-label={t.more}
            >
              +
            </button>
          </div>
        </div>
      </Section>

      {result.error && <p className="text-sm text-seal">{result.error}</p>}
      {!rows && <p className="px-1 text-sm text-muted">{t.quickEmpty}</p>}
      {rows && (
        <>
          <BudgetNote share={Math.max(...rows.map((r) => r.amount))} />
          <Receipt title={t.eachPays} rows={rows} />
          <CopySummary rows={rows} />
        </>
      )}
    </div>
  );
}
