"use client";

import { useState, useSyncExternalStore } from "react";
import { BudgetPanel } from "@/components/BudgetPanel";
import { CashierMode } from "@/components/CashierMode";
import { QuickSplit } from "@/components/QuickSplit";
import { useLang } from "@/lib/i18n";
import { billCodeFromHash, decodeBill } from "@/lib/share";
import { useStored } from "@/lib/useStored";

// The part of the URL after "#", kept in sync when it changes.
function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}

export default function Home() {
  const { t, lang, setLang } = useLang();
  const hash = useSyncExternalStore(subscribeHash, () => location.hash, () => "");
  const code = billCodeFromHash(hash);
  const sharedBill = code ? decodeBill(code) : null;
  const [chosenTab, setChosenTab] = useState<"quick" | "cashier" | null>(null);
  const [lastTab, setLastTab] = useStored("fairbite.tab");
  // A shared bill opens straight into Cashier Mode; otherwise the last tab used.
  const tab = chosenTab ?? (sharedBill || lastTab === "cashier" ? "cashier" : "quick");
  const setTab = (id: "quick" | "cashier") => {
    setChosenTab(id);
    setLastTab(id);
  };
  const goToMyBill = () => {
    setTab("cashier");
    history.replaceState(null, "", location.pathname);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 pb-12 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-display text-4xl leading-none text-jade">
            <svg viewBox="0 0 64 64" aria-hidden="true" className="h-8 w-8">
              <rect width="64" height="64" rx="14" fill="currentColor" />
              <circle cx="32" cy="32" r="19" fill="none" stroke="#e4ede8" strokeWidth="4" />
              <path d="M32 13v38M13 32h38" stroke="#e4ede8" strokeWidth="4" />
              <circle cx="45" cy="45" r="7" fill="#c4362b" />
            </svg>
            FairBite
          </h1>
          <p className="mt-2 text-sm text-muted">{t.tagline}</p>
        </div>
        <button
          className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm"
          lang={lang === "en" ? "ko" : "en"}
          onClick={() => setLang(lang === "en" ? "ko" : "en")}
        >
          {t.switchTo}
        </button>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-jade-deep p-1" role="tablist">
        {(["quick", "cashier"] as const).map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={`rounded-xl py-2.5 text-sm font-medium transition-colors ${tab === id ? "bg-paper text-jade-deep" : "text-celadon/80 hover:text-paper"}`}
            onClick={() => setTab(id)}
          >
            {id === "quick" ? t.quick : t.cashier}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        <BudgetPanel />
        {tab === "quick" ? (
          <QuickSplit />
        ) : (
          <CashierMode
            key={code ?? "mine"}
            initial={sharedBill}
            code={sharedBill ? code : null}
            onMyBill={goToMyBill}
          />
        )}
      </div>

      <footer className="mt-12 border-t border-line pt-4 text-xs text-muted">
        {t.footer}{" "}
        <a className="underline underline-offset-2" href="https://github.com/brandonyoo1234/fairbite">
          {t.source}
        </a>
      </footer>
    </main>
  );
}
