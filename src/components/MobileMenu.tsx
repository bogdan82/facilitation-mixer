"use client";
import { useEffect } from "react";
import { useLang } from "@/lib/i18n";

// Dropdown sheet under the 52px mobile header (rendered as a sibling of <header>, not inside it,
// because the header's backdrop-filter would otherwise trap `position: fixed`).
export function MobileMenu({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const { t } = useLang();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="md:hidden fixed inset-x-0 top-[53px] bottom-0 z-[39]" role="dialog" aria-label={t.moreOptions}>
      <div className="absolute inset-0 bg-black/55" onClick={onClose} />
      <div className="relative bg-panel border-b border-line shadow-2xl p-3 space-y-3 max-h-[calc(100dvh-53px-4.5rem)] overflow-auto">
        {children}
        <button onClick={onClose} className="w-full py-2 rounded-lg border border-line text-xs font-semibold text-muted">{t.closeMenu}</button>
      </div>
    </div>
  );
}

export function MenuLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-[10px] font-black tracking-[0.12em] text-muted uppercase mb-1.5">{children}</div>;
}

// Fixed bottom bar with the primary actions (phones only).
export function MobileActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 flex gap-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-panel-2 border-t border-line">
      {children}
    </div>
  );
}
