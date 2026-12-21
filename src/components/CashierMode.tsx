"use client";

import { useState } from "react";
import { toWon } from "@/lib/money";
import { splitWithShared, type SharedDish } from "@/lib/split";
import { useLang } from "@/lib/i18n";
import { BudgetNote, CopySummary, MoneyInput, Receipt, safe, Section } from "./ui";
import { WhatIf } from "./WhatIf";

type Dish = { price: string; eaters: number[] };

export function CashierMode() {
  const { t } = useLang();
  const [orders, setOrders] = useState(["", "", ""]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [extra, setExtra] = useState("");
  const [isDiscount, setIsDiscount] = useState(false);
  const [paid, setPaid] = useState<boolean[]>([]);
  const [me, setMe] = useState(0);

  const amounts = orders.map(toWon);
  const shared: SharedDish[] = dishes.map((d) => ({ price: toWon(d.price), eaters: d.eaters }));
  const extraWon = toWon(extra) * (isDiscount ? -1 : 1);
  const missingEaters = shared.findIndex((d) => d.price > 0 && d.eaters.length === 0);
  const hasInput = amounts.some((a) => a > 0) || shared.some((d) => d.price > 0);
  const result =
    hasInput && missingEaters === -1 ? safe(() => splitWithShared(amounts, shared, extraWon)) : {};

  // Any change to the bill means the cashier has to start over.
  const edit = () => setPaid([]);
  const label = (i: number) => (i === me ? t.me : t.person(i + 1));

  const removePerson = (i: number) => {
    setOrders(orders.filter((_, j) => j !== i));
    // keep shared-dish ticks pointing at the right people
    setDishes(
      dishes.map((d) => ({
        ...d,
        eaters: d.eaters.filter((e) => e !== i).map((e) => (e > i ? e - 1 : e)),
      })),
    );
    setMe(me === i ? 0 : me > i ? me - 1 : me);
    edit();
  };
  const updateDish = (d: number, change: Partial<Dish>) => {
    setDishes(dishes.map((x, j) => (j === d ? { ...x, ...change } : x)));
    edit();
  };

  const rows = result.value?.map((amount, i) => ({
    label: i === me ? `${t.card(i + 1)} · ${t.me}` : t.card(i + 1),
    amount,
    mine: i === me,
  }));

  return (
    <div className="space-y-4">
      <Section className="space-y-3">
        <p className="text-sm text-muted">{t.cashierHelp}</p>
        {orders.map((o, i) => (
          <div key={i} className="flex items-center gap-2">
            <label className="flex w-20 shrink-0 cursor-pointer items-center gap-1.5 text-sm">
              <input
                type="radio"
                name="me"
                className="accent-jade"
                checked={me === i}
                onChange={() => setMe(i)}
                aria-label={t.isMe(i + 1)}
              />
              <span className={me === i ? "font-semibold text-jade" : ""}>{label(i)}</span>
            </label>
            <MoneyInput
              className="flex-1"
              placeholder="30,000"
              aria-label={t.orderOf(i + 1)}
              value={o}
              onChange={(v) => {
                setOrders(orders.map((x, j) => (j === i ? v : x)));
                edit();
              }}
            />
            {orders.length > 1 && (
              <button className="h-9 w-7 text-muted" aria-label={t.removePerson(i + 1)} onClick={() => removePerson(i)}>
                ✕
              </button>
            )}
          </div>
        ))}
        <button
          className="text-sm font-medium text-jade"
          onClick={() => {
            setOrders([...orders, ""]);
            edit();
          }}
        >
          + {t.addPerson}
        </button>
      </Section>

      <Section className="space-y-3">
        {dishes.map((d, di) => (
          <div key={di} className="space-y-2 border-b border-dashed border-line pb-3">
            <p className="text-sm font-medium">{t.sharedDish(di + 1)}</p>
            <div className="flex items-center gap-2">
              <MoneyInput
                className="flex-1"
                placeholder="20,000"
                aria-label={t.sharedDish(di + 1)}
                value={d.price}
                onChange={(v) => updateDish(di, { price: v })}
              />
              <button
                className="h-9 w-7 text-muted"
                aria-label={t.removeDish(di + 1)}
                onClick={() => {
                  setDishes(dishes.filter((_, j) => j !== di));
                  edit();
                }}
              >
                ✕
              </button>
            </div>
            <fieldset className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
              <legend className="sr-only">{t.whoShared}</legend>
              <span className="mr-1 text-muted" aria-hidden="true">
                {t.whoShared}:
              </span>
              {orders.map((_, i) => {
                const on = d.eaters.includes(i);
                return (
                  <label
                    key={i}
                    className={`cursor-pointer rounded-full border px-3 py-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-jade ${on ? "border-jade bg-jade text-paper" : "border-line bg-paper text-muted"}`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      aria-label={t.sharedBy(i + 1, di + 1)}
                      checked={on}
                      onChange={(e) =>
                        updateDish(di, {
                          eaters: e.target.checked ? [...d.eaters, i] : d.eaters.filter((x) => x !== i),
                        })
                      }
                    />
                    {label(i)}
                  </label>
                );
              })}
            </fieldset>
          </div>
        ))}
        <button
          className="text-sm font-medium text-jade"
          onClick={() => {
            setDishes([...dishes, { price: "", eaters: orders.map((_, i) => i) }]);
            edit();
          }}
        >
          + {t.addShared}
        </button>
      </Section>

      <Section className="space-y-2">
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
      </Section>

      {missingEaters !== -1 && <p className="text-sm text-seal">{t.pickEaters(missingEaters + 1)}</p>}
      {result.error && <p className="text-sm text-seal">{result.error}</p>}
      {rows && (
        <>
          <BudgetNote share={rows[me]?.amount ?? 0} />
          <Receipt
            title={t.chargeEach}
            rows={rows}
            paid={paid}
            onTogglePaid={(i) => setPaid(rows.map((_, j) => (j === i ? !paid[j] : !!paid[j])))}
          />
          <p className="px-1 pt-2 text-xs text-muted">{t.tapToMark}</p>
          <CopySummary rows={rows} />
          <WhatIf orders={amounts} shared={shared} extra={extraWon} me={me} />
        </>
      )}
    </div>
  );
}
