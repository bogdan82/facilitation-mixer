"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "ro" | "en";
const STORAGE_KEY = "facilitation-mixer-lang";

const DICT = {
  ro: {
    tagline: "Consola de pregătire pentru facilitatori",
    facilitation: "Facilitare",
    meeting: "Ședință →",
    designName: "Nume design",
    presets: "Preseturi",
    presetsSelect: "Preseturi…",
    save: "Salvează",
    exportPdf: "Export PDF →",
    reset: "Reset",
    proHint: "💡 PRO = monitorizare live + hibrid + contract. Classic = focus pe design rapid.",
    monitorLive: "MONITOR — LIVE",
    monitorSub: "ce urmărești în timpul livrării",
    risks: "RISCURI",
    warnings: "AVERTISMENTE",
    coherent: "COERENT ✅",
    proChecks: "· verificări PRO active",
    hide: "Ascunde",
    checklistMethods: "Checklist & metode →",
    methodsNow: "METODE ACUM",
    fullDiagnostic: "DIAGNOSTIC COMPLET",
    roomChecklist: "CHECKLIST SALĂ",
    matchingMethods: "METODE POTRIVITE",
    proTeaserTitle: "Contract & Incluziune",
    proTeaserText: "Monitor live, hibrid, contract cu sponsorul și incluziune — în PRO 3.1.",
    proTeaserCta: "Activează PRO →",
    guide: "Ghid",
    guideTitle: "Ce înseamnă și cum alegi",
    guideLabel: "GHID",
    what: "Ce e:",
    why: "De ce contează:",
    how: "Cum alegi:",
    tip: "Tip:",
    gotIt: "Am înțeles",
    credits: "Credite & licență",
    newDesign: "Design nou",
    newMeeting: "Ședință nouă",
    // email modal
    emailTitleFac: "Primește playbook-ul personalizat",
    emailTitleMgr: "Primește playbook-ul pentru ședință",
    emailSubFac: "PDF-ul include diagnostic + checklist + 3 activități pas-cu-pas. Îl descarci imediat, iar pe email primești resurse de facilitare (1–2 pe lună, te poți dezabona oricând).",
    emailSubMgr: "PDF-ul include activități și sfaturi pentru ședința ta. Îl descarci imediat, iar pe email primești resurse pentru manageri (1–2 pe lună, te poți dezabona oricând).",
    nameLabel: "NUME (opțional)",
    emailLabel: "EMAIL *",
    gdprText: "Sunt de acord să primesc newsletter și cu",
    privacyPolicy: "politica de confidențialitate",
    unsubscribe: "Mă pot dezabona oricând. *",
    invalidEmail: "Te rog introdu un email valid.",
    gdprRequired: "Bifează acordul ca să te putem abona.",
    subscribeError: "Eroare la abonare, încearcă din nou.",
    sending: "Se trimite...",
    submitDownload: "Mă abonez și descarc PDF-ul →",
    skipDownload: "Descarcă fără abonare",
    emailFootnote: "Folosim Acumbamail (GDPR). Fără spam. Datele rămân în UE.",
  },
  en: {
    tagline: "The prep console for facilitators",
    facilitation: "Facilitation",
    meeting: "Meeting →",
    designName: "Design name",
    presets: "Presets",
    presetsSelect: "Presets…",
    save: "Save",
    exportPdf: "Export PDF →",
    reset: "Reset",
    proHint: "💡 PRO = live monitoring + hybrid + contract. Classic = fast design focus.",
    monitorLive: "MONITOR — LIVE",
    monitorSub: "what you track while delivering",
    risks: "RISKS",
    warnings: "WARNINGS",
    coherent: "COHERENT ✅",
    proChecks: "· PRO checks active",
    hide: "Hide",
    checklistMethods: "Checklist & methods →",
    methodsNow: "METHODS NOW",
    fullDiagnostic: "FULL DIAGNOSTIC",
    roomChecklist: "ROOM CHECKLIST",
    matchingMethods: "MATCHING METHODS",
    proTeaserTitle: "Contract & Inclusion",
    proTeaserText: "Live monitor, hybrid setup, sponsor contract and inclusion — in PRO 3.1.",
    proTeaserCta: "Turn on PRO →",
    guide: "Guide",
    guideTitle: "What it means and how to choose",
    guideLabel: "GUIDE",
    what: "What it is:",
    why: "Why it matters:",
    how: "How to choose:",
    tip: "Tip:",
    gotIt: "Got it",
    credits: "Credits & license",
    newDesign: "New design",
    newMeeting: "New meeting",
    emailTitleFac: "Get your personalised playbook",
    emailTitleMgr: "Get your meeting playbook",
    emailSubFac: "The PDF includes a diagnostic, a checklist and 3 step-by-step activities. You download it right away, and by email you get facilitation resources (1–2 a month, unsubscribe anytime).",
    emailSubMgr: "The PDF includes activities and tips for your meeting. You download it right away, and by email you get resources for managers (1–2 a month, unsubscribe anytime).",
    nameLabel: "NAME (optional)",
    emailLabel: "EMAIL *",
    gdprText: "I agree to receive the newsletter and accept the",
    privacyPolicy: "privacy policy",
    unsubscribe: "I can unsubscribe anytime. *",
    invalidEmail: "Please enter a valid email.",
    gdprRequired: "Please tick the consent box so we can subscribe you.",
    subscribeError: "Subscription failed, please try again.",
    sending: "Sending...",
    submitDownload: "Subscribe and download the PDF →",
    skipDownload: "Download without subscribing",
    emailFootnote: "We use Acumbamail (GDPR). No spam. Data stays in the EU.",
  },
} as const;

export type Dict = { [K in keyof (typeof DICT)["ro"]]: string };

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>({
  lang: "ro",
  setLang: () => {},
  t: DICT.ro,
});

// Romanian is the base. Saved choice wins; otherwise browser language decides.
function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ro" || saved === "en") return saved;
  } catch {}
  const langs = typeof navigator !== "undefined" ? navigator.languages || [navigator.language] : [];
  if (langs.length === 0 || langs.some((l) => l?.toLowerCase().startsWith("ro"))) return "ro";
  return "en";
}

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("ro");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only language after hydration
    setLangState(detectLang());
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch {}
  };

  return <LangContext.Provider value={{ lang, setLang, t: DICT[lang] }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex rounded-lg overflow-hidden border border-[#2e3440] bg-[#1a1d24] p-0.5" role="group" aria-label="Language">
      {(["ro", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className={`px-2.5 py-1.5 rounded-md text-xs font-bold uppercase transition ${lang === l ? "bg-white text-[#111]" : "text-[#8b92a8] hover:text-white"}`}>{l}</button>
      ))}
    </div>
  );
}

export function InfoButton({ onClick, size = "md" }: { onClick: () => void; size?: "sm" | "md" }) {
  const { t } = useLang();
  return (
    <button
      onClick={onClick}
      title={t.guideTitle}
      aria-label={t.guideTitle}
      className={`inline-flex items-center gap-1 rounded-full border border-[#ff8c2a]/40 bg-[#ff8c2a]/10 text-[#ffb36b] font-bold hover:bg-[#ff8c2a] hover:text-[#111] hover:border-[#ff8c2a] transition shrink-0 ${size === "sm" ? "px-1.5 py-0.5 text-[9px]" : "px-2 py-0.5 text-[10px]"}`}
    >
      <svg viewBox="0 0 16 16" className={size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3"} fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm0 3.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM9.25 12h-2.5v-1h.75V8H6.75V7h2v4h.5v1Z" /></svg>
      {t.guide}
    </button>
  );
}

// Inline translation helper: L("text RO", "text EN")
export type L = (ro: string, en: string) => string;
export function useL(): L {
  const { lang } = useLang();
  return (ro, en) => (lang === "en" ? en : ro);
}
