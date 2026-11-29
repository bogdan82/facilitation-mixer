"use client";
import { useState } from "react";
import { useLang } from "@/lib/i18n";

export function EmailCaptureModal({
  open,
  onClose,
  onSuccess,
  source,
  title,
  subtitle,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  source: "facilitation" | "manager";
  title?: string;
  subtitle?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gdpr, setGdpr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const { t } = useLang();

  if (!open) return null;

  const submit = async (skip = false) => {
    if (!skip) {
      if (!email || !email.includes("@")) {
        setMsg(t.invalidEmail);
        return;
      }
      if (!gdpr) {
        setMsg(t.gdprRequired);
        return;
      }
      setLoading(true);
      setMsg(null);
      try {
        const res = await fetch("/api/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, name, source, gdpr: true }),
        });
        const data = await res.json();
        if (!res.ok && !data.mocked && !data.ok) {
          setMsg(data.error || t.subscribeError);
          setLoading(false);
          return;
        }
        // success - even if mocked
      } catch (e) {
        // still allow PDF even if API fails
        console.error(e);
      }
      setLoading(false);
    }
    onSuccess();
    // reset
    setTimeout(() => {
      setName("");
      setEmail("");
      setGdpr(false);
      setMsg(null);
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-panel border border-line rounded-2xl max-w-[480px] w-full p-6 shadow-2xl">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-panel-2 border border-line flex items-center justify-center text-muted hover:text-white">✕</button>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center text-lg mb-3">{source === "manager" ? "📋" : "✨"}</div>
        <h3 className="text-[17px] font-black leading-tight pr-6">{title || (source === "manager" ? t.emailTitleMgr : t.emailTitleFac)}</h3>
        <p className="text-[13px] leading-relaxed text-muted mt-2">{subtitle || (source === "manager" ? t.emailSubMgr : t.emailSubFac)}</p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-[11px] font-bold tracking-wide text-muted">{t.nameLabel}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Bogdan" className="mt-1 w-full bg-canvas border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-accent placeholder:text-placeholder" />
          </div>
          <div>
            <label className="text-[11px] font-bold tracking-wide text-muted">{t.emailLabel}</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="bogdan@companie.ro" type="email" className="mt-1 w-full bg-canvas border border-line rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-accent placeholder:text-placeholder" />
          </div>
          <label className="flex gap-2.5 items-start bg-canvas border border-line-soft rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" checked={gdpr} onChange={(e) => setGdpr(e.target.checked)} className="mt-0.5 accent-accent" />
            <span className="text-[11px] leading-relaxed text-muted">{t.gdprText} <a href="https://facilitare.ro/politica-de-confidentialitate.html" target="_blank" rel="noopener noreferrer" className="underline text-fg-soft">{t.privacyPolicy}</a>. {t.unsubscribe}</span>
          </label>
          {msg && <div className="text-xs bg-bad/10 border border-bad/20 text-bad-soft rounded-lg px-3 py-2">{msg}</div>}
        </div>

        <div className="mt-5 space-y-2">
          <button onClick={() => submit(false)} disabled={loading} className="w-full py-3 rounded-lg bg-accent text-on-accent font-black text-sm hover:bg-accent-hover disabled:opacity-50 transition flex items-center justify-center gap-2">
            {loading ? t.sending : t.submitDownload}
          </button>
          <button onClick={() => submit(true)} disabled={loading} className="w-full py-2.5 rounded-lg bg-panel-2 border border-line text-fg-soft font-semibold text-sm hover:border-line-hover disabled:opacity-50">
            {t.skipDownload}
          </button>
          <div className="text-[10px] text-center text-faint">{t.emailFootnote}</div>
        </div>
      </div>
    </div>
  );
}
