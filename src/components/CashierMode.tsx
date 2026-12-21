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

type Person = { name: string; order: string };
type Dish = { name: string; price: string; eaters: number[] };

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
 * Cashier Mode. `initial` is a bill opened from a shared link: then nobody is
 * "me" until you tap your name (or it matches the name saved in "Me").
 */
export function CashierMode({ initial, onNewBill }: { initial?: Bill | null; onNewBill?: () => void }) {
  const { t } = useLang();
  const [people, setPeople] = useState<Person[]>(
    initial
      ? initial.people.map((p) => ({ name: p.name, order: p.order ? String(p.order) : "" }))
      : [
          { name: "", order: "" },
          { name: "", order: "" },
          { name: "", order: "" },
        ],
  );
  const [dishes, setDishes] = useState<Dish[]>(
    initial ? initial.dishes.map((d) => ({ name: d.name, price: d.price ? String(d.price) : "", eaters: d.eaters })) : [],
  );
  const [extra, setExtra] = useState(initial?.extra ? String(Math.abs(initial.extra)) : "");
  const [isDiscount, setIsDiscount] = useState((initial?.extra ?? 0) < 0);
  const [paid, setPaid] = useState<boolean[]>([]);
  const [chosenMe, setMe] = useState<number | null>(initial ? null : 0);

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

  // Any change to the bill means the cashier has to start over.
  const edit = () => setPaid([]);

  const updatePerson = (i: number, change: Partial<Person>) => {
    setPeople(people.map((p, j) => (j === i ? { ...p, ...change } : p)));
    if (change.order !== undefined) edit();
  };
  const removePerson = (i: number) => {
    setPeople(people.filter((_, j) => j !== i));
    // keep shared-dish ticks pointing at the right people
    setDishes(
      dishes.map((d) => ({
        ...d,
        eaters: d.eaters.filter((e) => e !== i).map((e) => (e > i ? e - 1 : e)),
      })),
    );
    setMe(me === null ? null : me === i ? 0 : me > i ? me - 1 : me);
    edit();
  };
  const updateDish = (d: number, change: Partial<Dish>) => {
    setDishes(dishes.map((x, j) => (j === d ? { ...x, ...change } : x)));
    if (change.price !== undefined || change.eaters !== undefined) edit();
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
          <button className="shrink-0 underline underline-offset-2" onClick={onNewBill}>
            {t.newBill}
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
                <button className="h-9 w-6 shrink-0 text-muted" aria-label={t.removePerson(i + 1)} onClick={() => removePerson(i)}>
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            className="text-sm font-medium text-jade"
            onClick={() => {
              setPeople([...people, { name: "", order: "" }]);
              edit();
            }}
          >
            + {t.addPerson}
          </button>

          <fieldset className="space-y-2 border-t border-dashed border-line pt-3">
            <legend className="text-sm font-medium">{t.whoIsMe}</legend>
            <div className="flex flex-wrap gap-2">
              {people.map((_, i) => (
                <Chip key={i} type="radio" name="me" on={me === i} onChange={() => setMe(i)}>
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
                  onClick={() => {
                    setDishes(dishes.filter((_, j) => j !== di));
                    edit();
                  }}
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
            onClick={() => {
              setDishes([...dishes, { name: "", price: "", eaters: people.map((_, i) => i) }]);
              edit();
            }}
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
                onClick={() => {
                  setIsDiscount(v);
                  edit();
                }}
              >
                {v ? t.discount : t.extra}
              </button>
            ))}
          </div>
          <MoneyInput
            placeholder="0"
            aria-label={t.extraAmount}
            value={extra}
            onChange={(v) => {
              setExtra(v);
              edit();
            }}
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
            onTogglePaid={(i) => setPaid(rows.map((_, j) => (j === i ? !paid[j] : !!paid[j])))}
          />
          <ShareBill bill={bill} />
          <CopySummary rows={rows} />
          {me !== null && <WhatIf orders={amounts} shared={shared} extra={extraWon} me={me} />}
        </div>
      )}
    </div>
  );
}
