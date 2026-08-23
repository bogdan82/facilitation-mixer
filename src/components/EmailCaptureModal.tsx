"use client";
import { useState } from "react";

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

  if (!open) return null;

  const submit = async (skip = false) => {
    if (!skip) {
      if (!email || !email.includes("@")) {
        setMsg("Te rog introdu un email valid.");
        return;
      }
      if (!gdpr) {
        setMsg("Bifează acordul GDPR ca să te putem abona.");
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
          setMsg(data.error || "Eroare la abonare, încearcă din nou.");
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
      <div className="relative bg-[#1a1d24] border border-[#2e3440] rounded-2xl max-w-[480px] w-full p-6 shadow-2xl">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#232731] border border-[#2e3440] flex items-center justify-center text-[#8b92a8] hover:text-white">✕</button>
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff8c2a] to-[#ffd166] flex items-center justify-center text-lg mb-3">{source === "manager" ? "📋" : "✨"}</div>
        <h3 className="text-[17px] font-black leading-tight pr-6">{title || (source === "manager" ? "Primește playbook-ul pe email" : "Primește playbook-ul personalizat")}</h3>
        <p className="text-[13px] leading-relaxed text-[#8b92a8] mt-2">{subtitle || (source === "manager" ? "Îți generăm PDF-ul cu activități și sfaturi personalizate pentru ședința ta. Lasă-ne emailul și ți-l trimitem + te abonezi la newsletter cu resurse pentru manageri (1-2 pe lună, te poți dezabona oricând)." : "PDF-ul tău include diagnostic + checklist + 3 activități pas-cu-pas personalizate. Lasă emailul și ți-l trimitem + te abonezi la newsletter de facilitare (te poți dezabona oricând).")}</p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-[11px] font-bold tracking-wide text-[#8b92a8]">NUME (opțional)</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Bogdan" className="mt-1 w-full bg-[#0f1115] border border-[#2e3440] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#ff8c2a] placeholder:text-[#4b5563]" />
          </div>
          <div>
            <label className="text-[11px] font-bold tracking-wide text-[#8b92a8]">EMAIL *</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="bogdan@companie.ro" type="email" className="mt-1 w-full bg-[#0f1115] border border-[#2e3440] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#ff8c2a] placeholder:text-[#4b5563]" />
          </div>
          <label className="flex gap-2.5 items-start bg-[#0f1115] border border-[#1e222b] rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" checked={gdpr} onChange={(e) => setGdpr(e.target.checked)} className="mt-0.5 accent-[#ff8c2a]" />
            <span className="text-[11px] leading-relaxed text-[#8b92a8]">Sunt de acord să primesc newsletter cu resurse {source === "manager" ? "pentru ședințe & leadership" : "de facilitare"} și sunt de acord cu <a href="#" className="underline text-[#cbd5e1]">politica de confidențialitate</a>. Mă pot dezabona oricând. *</span>
          </label>
          {msg && <div className="text-xs bg-[#ef4444]/10 border border-[#ef4444]/20 text-[#fca5a5] rounded-lg px-3 py-2">{msg}</div>}
        </div>

        <div className="mt-5 space-y-2">
          <button onClick={() => submit(false)} disabled={loading} className="w-full py-3 rounded-lg bg-[#ff8c2a] text-[#111] font-black text-sm hover:bg-[#ff9a3d] disabled:opacity-50 transition flex items-center justify-center gap-2">
            {loading ? "Se trimite..." : "Trimite-mi PDF-ul pe email →"}
          </button>
          <button onClick={() => submit(true)} disabled={loading} className="w-full py-2.5 rounded-lg bg-[#232731] border border-[#2e3440] text-[#cbd5e1] font-semibold text-sm hover:border-[#3a4152] disabled:opacity-50">
            Descarcă direct fără abonare
          </button>
          <div className="text-[10px] text-center text-[#6b7280]">Folosim Acumbamail (GDPR). Nu facem spam. Datele rămân în UE.</div>
        </div>
      </div>
    </div>
  );
}
