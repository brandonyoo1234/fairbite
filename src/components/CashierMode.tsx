"use client";

import { useState, type ReactNode } from "react";
import { toWon } from "@/lib/money";
import { splitWithShared, type SharedDish } from "@/lib/split";
import { useLang } from "@/lib/i18n";
import { useBudget } from "@/lib/useBudget";
import { useMyName } from "@/lib/useMyName";
import { BudgetNote, CopySummary, LockIcon, MoneyInput, Receipt, safe, Section } from "./ui";
import { WhatIf } from "./WhatIf";
import { ShareBill } from "./ShareBill";
import type { Bill } from "@/lib/share";
import { draftFromBill, emptyDraft, loadDraft, saveDraft, withoutPerson, type Draft } from "@/lib/draft";
import { useStored } from "@/lib/useStored";

/** A numbered step: Cashier Mode is filled in from 1 to 4, in order. */
function Step({ n, title, help, optional, children }: { n: number; title: string; help: string; optional?: string; children?: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-jade font-mono text-xs text-paper">
          {n}
        </span>
        <div>
          <h2 className="font-semibold">
            {title}
            {optional && <span className="ml-1.5 text-xs font-normal text-muted">({optional})</span>}
          </h2>
          <p className="mt-0.5 text-sm text-muted">{help}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

/** A tappable name chip, used for "who is me" and "who shared it". */
function Chip({ on, children, ...rest }: { on: boolean; children: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label
      className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-jade ${on ? "border-jade bg-jade text-paper" : "border-line bg-paper text-ink"}`}
    >
      <input className="sr-only" checked={on} {...rest} />
      {children}
    </label>
  );
}

/**
 * Cashier Mode. `initial` is a bill opened from a shared link (`code` is that
 * link's bill code): then nobody is "me" until you tap your name (or it matches the name saved in "Me").
 */
export function CashierMode({ initial, code, onMyBill }: { initial: Bill | null; code: string | null; onMyBill: () => void }) {
  const { t } = useLang();
  // Saved on this phone, so switching tabs or refreshing keeps the bill. A
  // friend's bill has its own slot, so opening a link never replaces yours.
  const [saved, setSaved] = useStored(code ? "fairbite.sharedBill" : "fairbite.bill");
  const draft = loadDraft(saved, code) ?? (initial ? draftFromBill(initial) : emptyDraft());
  const { people, dishes, extra, isDiscount, paid, me: chosenMe } = draft;
  const save = (change: Partial<Draft>) => setSaved(saveDraft({ ...draft, ...change }, code));
  // Any change to the bill means the cashier has to start over.
  const edit = (change: Partial<Draft>) => save({ ...change, paid: [] });
  const [confirmClear, setConfirmClear] = useState(false);

  const [myName] = useMyName();
  const [budget] = useBudget();
  // On a shared bill, pick you automatically if your saved name is on it.
  const autoMe =
    chosenMe === null && myName
      ? people.findIndex((p) => p.name.trim().toLowerCase() === myName.trim().toLowerCase())
      : -1;
  const me: number | null = chosenMe ?? (autoMe >= 0 ? autoMe : null);
  // Your row uses the name saved in "Me" unless you type a different one.
  const name = (i: number) => people[i].name.trim() || (i === me && myName) || t.person(i + 1);
  const amounts = people.map((p) => toWon(p.order));
  const shared: SharedDish[] = dishes.map((d) => ({ price: toWon(d.price), eaters: d.eaters }));
  const extraWon = toWon(extra) * (isDiscount ? -1 : 1);
  const missingEaters = shared.findIndex((d) => d.price > 0 && d.eaters.length === 0);
  const hasInput = amounts.some((a) => a > 0) || shared.some((d) => d.price > 0);
  const result =
    hasInput && missingEaters === -1 ? safe(() => splitWithShared(amounts, shared, extraWon)) : {};

  const updatePerson = (i: number, change: Partial<Draft["people"][number]>) => {
    const next = { people: people.map((p, j) => (j === i ? { ...p, ...change } : p)) };
    if (change.order !== undefined) edit(next);
    else save(next);
  };
  const updateDish = (d: number, change: Partial<Draft["dishes"][number]>) => {
    const next = { dishes: dishes.map((x, j) => (j === d ? { ...x, ...change } : x)) };
    if (change.price !== undefined || change.eaters !== undefined) edit(next);
    else save(next);
  };

  const rows = result.value?.map((amount, i) => ({
    label: i === me ? `${name(i)} · ${t.me}` : name(i),
    amount,
    mine: i === me,
  }));

  // What goes in a share link: the bill only, never the budget.
  const bill: Bill = {
    people: people.map((p, i) => ({ name: p.name.trim() || (i === me ? myName : ""), order: amounts[i] })),
    dishes: dishes.map((d, i) => ({ name: d.name.trim(), price: shared[i].price, eaters: d.eaters })),
    extra: extraWon,
  };

  return (
    <div className="space-y-4">
      {initial ? (
        <div className="flex items-start justify-between gap-3 rounded-2xl bg-jade px-4 py-3 text-sm text-paper">
          <p>{t.fromLink}</p>
          <button className="shrink-0 underline underline-offset-2" onClick={onMyBill}>
            {t.myBill}
          </button>
        </div>
      ) : (
        <p className="px-1 text-sm text-muted">{t.cashierIntro}</p>
      )}

      <Section className="space-y-4">
        <Step n={1} title={t.step1} help={t.step1Help}>
          {people.map((p, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                className="w-28 min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 placeholder:text-muted/70 focus:border-jade focus:outline-none"
                placeholder={(i === me && myName) || t.person(i + 1)}
                aria-label={t.nameOf(i + 1)}
                value={p.name}
                maxLength={20}
                onChange={(e) => updatePerson(i, { name: e.target.value })}
              />
              <MoneyInput
                className="min-w-0 flex-1"
                placeholder="30,000"
                aria-label={t.orderOf(i + 1)}
                value={p.order}
                onChange={(v) => updatePerson(i, { order: v })}
              />
              {people.length > 1 && (
                <button className="h-9 w-6 shrink-0 text-muted" aria-label={t.removePerson(i + 1)} onClick={() => save(withoutPerson(draft, i))}>
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            className="text-sm font-medium text-jade"
            onClick={() => edit({ people: [...people, { name: "", order: "" }] })}
          >
            + {t.addPerson}
          </button>

          <fieldset className="space-y-2 border-t border-dashed border-line pt-3">
            <legend className="text-sm font-medium">{t.whoIsMe}</legend>
            <div className="flex flex-wrap gap-2">
              {people.map((_, i) => (
                <Chip key={i} type="radio" name="me" on={me === i} onChange={() => save({ me: i })}>
                  {name(i)}
                </Chip>
              ))}
            </div>
            <p className="flex items-start gap-1.5 text-xs text-muted">
              <LockIcon className="mt-px shrink-0 text-jade" />
              {me === null ? t.pickYou : budget ? t.budgetLink(budget, name(me)) : t.budgetLinkNone}
            </p>
          </fieldset>
        </Step>
      </Section>

      <Section>
        <Step n={2} title={t.step2} help={t.step2Help} optional={t.optional}>
          {dishes.map((d, di) => (
            <div key={di} className="space-y-2 rounded-xl border border-line bg-paper p-3">
              <div className="flex items-center gap-2">
                <input
                  className="w-28 min-w-0 rounded-xl border border-line bg-paper px-3 py-2.5 placeholder:text-muted/70 focus:border-jade focus:outline-none"
                  placeholder={t.dishNamePlaceholder}
                  aria-label={t.dishNameOf(di + 1)}
                  value={d.name}
                  maxLength={20}
                  onChange={(e) => updateDish(di, { name: e.target.value })}
                />
                <MoneyInput
                  className="min-w-0 flex-1"
                  placeholder="20,000"
                  aria-label={t.sharedDish(di + 1)}
                  value={d.price}
                  onChange={(v) => updateDish(di, { price: v })}
                />
                <button
                  className="h-9 w-6 shrink-0 text-muted"
                  aria-label={t.removeDish(di + 1)}
                  onClick={() => edit({ dishes: dishes.filter((_, j) => j !== di) })}
                >
                  ✕
                </button>
              </div>
              <fieldset>
                <legend className="mb-2 text-xs text-muted">{t.whoShared}</legend>
                <div className="flex flex-wrap gap-2">
                  {people.map((_, i) => (
                    <Chip
                      key={i}
                      type="checkbox"
                      on={d.eaters.includes(i)}
                      aria-label={t.sharedBy(i + 1, di + 1)}
                      onChange={(e) =>
                        updateDish(di, {
                          eaters: e.target.checked ? [...d.eaters, i] : d.eaters.filter((x) => x !== i),
                        })
                      }
                    >
                      {name(i)}
                    </Chip>
                  ))}
                </div>
              </fieldset>
            </div>
          ))}
          <button
            className="text-sm font-medium text-jade"
            onClick={() => edit({ dishes: [...dishes, { name: "", price: "", eaters: people.map((_, i) => i) }] })}
          >
            + {t.addShared}
          </button>
        </Step>
      </Section>

      <Section>
        <Step n={3} title={t.step3} help={t.step3Help} optional={t.optional}>
          <div className="grid grid-cols-2 gap-1 rounded-full border border-line bg-paper p-1 text-sm" role="radiogroup">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                role="radio"
                aria-checked={isDiscount === v}
                className={`rounded-full py-1.5 ${isDiscount === v ? "bg-jade text-paper" : "text-muted"}`}
                onClick={() => edit({ isDiscount: v })}
              >
                {v ? t.discount : t.extra}
              </button>
            ))}
          </div>
          <MoneyInput
            placeholder="0"
            aria-label={t.extraAmount}
            value={extra}
            onChange={(v) => edit({ extra: v })}
          />
        </Step>
      </Section>

      {missingEaters !== -1 && <p className="text-sm text-seal">{t.pickEaters(missingEaters + 1)}</p>}
      {result.error && <p className="text-sm text-seal">{result.error}</p>}
      {rows && (
        <div className="space-y-4">
          <Step n={4} title={t.step4} help={t.tapToMark} />
          {me !== null && <BudgetNote share={rows[me]?.amount ?? 0} />}
          <Receipt
            title={t.chargeEach}
            rows={rows}
            paid={paid}
            onTogglePaid={(i) => save({ paid: rows.map((_, j) => (j === i ? !paid[j] : !!paid[j])) })}
          />
          <ShareBill bill={bill} />
          <CopySummary rows={rows} />
          {me !== null && <WhatIf orders={amounts} shared={shared} extra={extraWon} me={me} />}
        </div>
      )}

      {!initial && saved !== null && (
        // Two taps, so one slip of the finger can't erase the bill.
        <button
          className={`w-full py-2 text-sm underline underline-offset-2 ${confirmClear ? "text-seal" : "text-muted"}`}
          onClick={() => {
            if (confirmClear) setSaved(null);
            setConfirmClear(!confirmClear);
          }}
          onBlur={() => setConfirmClear(false)}
        >
          {confirmClear ? t.confirmNewBill : t.newBill}
        </button>
      )}
    </div>
  );
}
