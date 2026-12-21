"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { checkBudget } from "@/lib/budget";
import { cleanMoney, formatMoney, won } from "@/lib/money";
import { useBudget } from "@/lib/useBudget";
import { useLang } from "@/lib/i18n";

/** Run a calculation and turn a thrown error into a message instead of a crash. */
export function safe<T>(fn: () => T): { value?: T; error?: string } {
  try {
    return { value: fn() };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/** Money field: shows "30,000" while keeping the plain digits "30000". */
export function MoneyInput({
  value,
  onChange,
  className = "",
  ...rest
}: { value: string; onChange: (digits: string) => void } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange"
>) {
  return (
    <div className={`relative ${className}`}>
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-muted">₩</span>
      <input
        inputMode="numeric"
        autoComplete="off"
        className="w-full rounded-xl border border-line bg-paper py-2.5 pl-8 pr-3 font-mono text-lg tabular-nums placeholder:text-line focus:border-jade focus:outline-none"
        value={formatMoney(value)}
        onChange={(e) => onChange(cleanMoney(e.target.value))}
        {...rest}
      />
    </div>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-paper/70 p-4 ${className}`}>{children}</section>;
}

export function LockIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`inline-block h-3.5 w-3.5 ${className}`}>
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
      <path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** Private, quiet message comparing a share with my budget. */
export function BudgetNote({ share }: { share: number }) {
  const [budget] = useBudget();
  const { t } = useLang();
  const status = checkBudget(share, budget);
  if (status.kind === "none") return null;
  const over = status.kind === "over";
  return (
    <p
      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${over ? "bg-seal-soft text-seal" : "bg-jade-soft text-jade-deep"}`}
      role="status"
    >
      <LockIcon />
      {over ? t.over(status.by) : t.within(status.left)}
    </p>
  );
}

export type SlipRow = { label: string; amount: number; mine?: boolean };

/**
 * The receipt: one slip per person. In Cashier Mode each slip is a button
 * that gets a red "paid" seal when that card has been charged.
 */
export function Receipt({
  title,
  rows,
  paid,
  onTogglePaid,
}: {
  title: string;
  rows: SlipRow[];
  paid?: boolean[];
  onTogglePaid?: (i: number) => void;
}) {
  const { t } = useLang();
  const total = rows.reduce((a, r) => a + r.amount, 0);
  return (
    <div className="receipt mb-5 rounded-t-xl px-5 pb-5 pt-4">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{title}</p>
      <ul className="mt-2 divide-y divide-dashed divide-line">
        {rows.map((r, i) => {
          const body = (
            <>
              <span className={`text-base ${r.mine ? "font-semibold text-jade" : ""}`}>{r.label}</span>
              <span className={`font-mono text-2xl tabular-nums ${paid?.[i] ? "text-muted line-through decoration-1" : ""}`}>
                {won(r.amount)}
              </span>
              {paid?.[i] && <span className="seal">{t.paid}</span>}
            </>
          );
          return (
            <li key={i}>
              {onTogglePaid ? (
                <button
                  className="relative flex w-full items-center justify-between py-3 text-left"
                  aria-pressed={!!paid?.[i]}
                  onClick={() => onTogglePaid(i)}
                >
                  {body}
                </button>
              ) : (
                <div className="relative flex items-center justify-between py-3">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-1 flex items-baseline justify-between border-t-2 border-ink pt-3">
        <span className="text-sm font-semibold">{t.total}</span>
        <span className="font-mono text-lg font-medium tabular-nums">{won(total)}</span>
      </div>
    </div>
  );
}

/** Copy everyone's amounts for KakaoTalk. The private budget is never included. */
export function CopySummary({ rows }: { rows: SlipRow[] }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const total = rows.reduce((a, r) => a + r.amount, 0);
  const text = [t.summary(total), ...rows.map((r) => `${r.label}: ${won(r.amount)}`)].join("\n");
  return (
    <button
      className="w-full rounded-xl border border-jade py-2.5 text-sm font-medium text-jade transition-colors hover:bg-jade hover:text-paper"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? `✓ ${t.copied}` : t.copy}
    </button>
  );
}
