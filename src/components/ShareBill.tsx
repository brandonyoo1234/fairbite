"use client";

import { useState } from "react";
import { encodeBill, type Bill } from "@/lib/share";
import { useLang } from "@/lib/i18n";
import { LockIcon } from "./ui";

/**
 * "Share the bill": puts the bill (never the budget) into a link after "#",
 * then opens the phone's share sheet (e.g. KakaoTalk) or copies the link.
 */
export function ShareBill({ bill }: { bill: Bill }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${location.origin}${location.pathname}#bill=${encodeBill(bill)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "FairBite", text: t.shareText, url });
        return;
      } catch {
        // cancelled or not allowed: fall back to copying
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-1.5">
      <button
        className="w-full rounded-xl bg-jade py-3 text-sm font-semibold text-paper transition-colors hover:bg-jade-deep"
        onClick={share}
      >
        {copied ? `✓ ${t.linkCopied}` : t.shareBill}
      </button>
      <p className="flex items-start gap-1.5 px-1 text-xs text-muted">
        <LockIcon className="mt-px shrink-0 text-jade" />
        {t.shareHelp}
      </p>
    </div>
  );
}
