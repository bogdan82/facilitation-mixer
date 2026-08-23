"use client";
import { useState, useEffect, useMemo } from "react";
import { EmailCaptureModal } from "@/components/EmailCaptureModal";
import { getManagerPlaybook, getPersonalTips } from "@/lib/playbook";

// ─── TYPES ──────────────────────────────────────────────────
type Purpose = "informare" | "consultare" | "decizie" | "cocreare";
type Output = "claritate" | "optiuni" | "decizie" | "commitment";
type LeaderRole = "decident" | "facilitator" | "participant" | "observator";
type ListeningM = "solutie" | "inteleg" | "explorez";
type Format = "discutie" | "scris" | "mix";
type QType = "closed" | "open" | "kickass";
type GroupSizeM = "small" | "medium" | "large";
type EnergyM = "low" | "mid" | "high";

interface ManagerState {
  title: string;
  purpose: Purpose;
  output: Output;
  stakes: number;
  leaderRole: LeaderRole;
  listening: ListeningM;
  status: number; // 0 low ..100 high
  structure: number; // 0 liber ..100 strict
  format: Format;
  questionType: QType;
  groupSize: GroupSizeM;
  groupMix: number;
  energy: EnergyM;
  timeBox: number;
  safeSpace: number;
  fuel: number;
  liquidTime: number;
  anonymity: number;
}

const DEFAULT_M: ManagerState = {
  title: "Ședință echipă — 23.08.2026",
  purpose: "decizie",
  output: "decizie",
  stakes: 55,
  leaderRole: "facilitator",
  listening: "inteleg",
  status: 45,
  structure: 55,
  format: "mix",
  questionType: "open",
  groupSize: "medium",
  groupMix: 50,
  energy: "mid",
  timeBox: 60,
  safeSpace: 60,
  fuel: 65,
  liquidTime: 0,
  anonymity: 30,
};

const PRESETS_M: Record<string, { label: string; state: Partial<ManagerState> }> = {
  informare: { label: "Informare", state: { purpose: "informare", output: "claritate", structure: 80, questionType: "closed", timeBox: 70, leaderRole: "decident" } },
  consultare: { label: "Consultare", state: { purpose: "consultare", output: "optiuni", structure: 40, questionType: "open", groupMix: 65, listening: "explorez" } },
  decizie: { label: "Decizie", state: { purpose: "decizie", output: "decizie", structure: 70, questionType: "closed", stakes: 70, safeSpace: 70, leaderRole: "facilitator" } },
  cocreare: { label: "Co-creare", state: { purpose: "cocreare", output: "commitment", structure: 30, format: "mix", questionType: "kickass", groupMix: 75, energy: "mid", listening: "explorez" } },
  retro: { label: "Retro / Feedback", state: { purpose: "consultare", output: "claritate", stakes: 40, safeSpace: 80, anonymity: 65, questionType: "open", structure: 45, leaderRole: "facilitator" } },
};

// ─── INFO ───────────────────────────────────────────────────
const INFO_M: Record<string, { title: string; what: string; why: string; how: string; tip: string }> = {
  "Scopul ședinței": { title: "Scopul ședinței", what: "De ce te întâlnești: Informare (dai info), Consultare (ceri input), Decizie (alegi), Co-creare (creați împreună).", why: "Majoritatea ședințelor eșuează pentru că scopul nu e clar. Oameni vin să decidă, tu vrei doar să informezi → frustrare.", how: "Alege UNUL singur. Dacă ai 2 scopuri, fă 2 ședințe. Anunță scopul în invite.", tip: "Test: poți completa 'La finalul ședinței vom avea ___'? Dacă nu, scopul nu e clar." },
  "Output așteptat": { title: "Output așteptat", what: "Ce pleacă cu oamenii: Claritate, Opțiuni, Decizie sau Commitment (cine face ce până când).", why: "Fără output clar, ședința se termină cu 'a fost o discuție faină' și zero acțiune.", how: "Decizie → scrie decizia pe tablă înainte să închizi. Commitment → fiecare zice cu voce tare ce face.", tip: "Scrie output-ul pe tablă de la început. Ține grupul ancorat." },
  "Miza": { title: "Miza ședinței", what: "Cât de mare e miza: low = exercițiu, high = afectează oameni/buget/strategie.", why: "Miza mare + siguranță mică = tăcere. Oamenii nu riscă idei când pot fi pedepsiți.", how: "Miza mare? Crește Safe Space: anonimitate, reguli, check-in. Sau scade miza: 'azi doar explorăm, nu decidem'.", tip: "Întreabă: 'Ce se întâmplă dacă azi nu decidem?' — calibrezi miza reală." },
  "Rolul meu": { title: "Rolul tău ca lider", what: "Decident (eu decid după consultare), Facilitator (țin procesul, grupul decide), Participant (contribui ca egal), Observator (doar ascult).", why: "Confuzia de rol e cauza #1 de ședințe proaste. Grupul nu știe dacă să te convingă sau să decidă împreună.", how: "Anunță rolul la început: 'Azi sunt facilitator, nu decident — voi ține timpul, voi decideți'. Și respectă-l.", tip: "Cel mai des greșit: zici facilitator, dar decizi tu în ultimele 5 minute." },
  "Cum ascult": { title: "Cum asculți", what: "Soluționez (caut fix), Înțeleg (caut sens), Explorez (caut perspective noi).", why: "Dacă asculți ca să soluționezi când omul vrea să fie înțeles, îl închizi.", how: "Informare → Soluționez. Consultare → Înțeleg. Co-creare → Explorez.", tip: "Întreabă înainte să răspunzi: 'Vrei o soluție sau vrei să te înțeleg?'" },
  "Status": { title: "Status — cum te prezinți", what: "High = ferm, lent, puține cuvinte, ocupi spațiu. Low = cald, rapid, aproape, lași spațiu.", why: "Status-ul tău setează cine vorbește. High închide, Low deschide.", how: "Decizie cu conflict → High (ții sala). Co-creare → Low (inviti).", tip: "Nu rămâne blocat. Schimbă status-ul în timpul ședinței după nevoie." },
  "Structura": { title: "Structura conversației", what: "Liber (open, grupul conduce) → Ghidat (tu propui pași) → Strict (timebox pe fiecare punct).", why: "Grup mare + Liber = haos. Grup mic + Strict = sufocare.", how: "5 oameni + 30 min → Ghidat. 10 oameni + decizie → Strict (timebox). 4 oameni + explorare → Liber.", tip: "Începe mai structurat decât crezi. Poți relaxa. Invers e greu." },
  "Format": { title: "Format", what: "Discuție (vorbit), Scris (silent), Mix (scris → vorbit).", why: "Doar discuție = extrovertiții domină. Doar scris = lent.", how: "Heterogen sau introvertiți → Mix: 3 min scris individual, apoi discuție. Omogen + energie mare → Discuție.", tip: "Regula 1-2-4-All pentru manageri: 1 min singur, 2 min în perechi, 4 min în grup." },
  "Întrebări": { title: "Tipul întrebărilor", what: "Closed (claritate, da/nu), Open (explorare), Kick-ass (provocare care schimbă perspectiva).", why: "Decizie cu întrebări kick-ass = haos. Co-creare cu întrebări închise = idei puține.", how: "Informare/Decizie → Closed ('Sunteți de acord cu X?'). Consultare/Co-creare → Open/Kick-ass ('Ce am rata dacă alegem X?').", tip: "O întrebare kick-ass are tensiune: 'Ce ne-ar face să regretăm decizia asta în 6 luni?'" },
  "Cine e în cameră": { title: "Cine e în cameră", what: "Mărime (3-5 / 6-9 / 10+) + Mix (omogen ↔ heterogen).", why: "10 oameni eterogeni + timp scurt = nu poți face consens real.", how: "Heterogen + mulți → împarte în subgrupuri. Omogen + puțini → poți fi mai liber.", tip: "Heterogen nu e doar funcție — e și senioritate, stil, cultură." },
  "Energia": { title: "Energia grupului", what: "Low (obosit, luni dimineața) / Mid / High (după succes, entuziasm).", why: "Energia determină metoda. Low + discuție lungă = somn.", how: "Low → începe cu check-in scurt + întrebare personală. High → canalizează, nu ține în loc.", tip: "Energia se designează, nu se speră. Pui muzică, mișcare, pauză." },
  "Timp": { title: "Timp", what: "Generous (puține puncte, profund) ↔ Ambitious (multe puncte, rapid).", why: "Cel mai des fail: 7 puncte în 60 min. Nu e ședință, e maraton de status.", how: "Regula: 1 punct major / 30 min. 60 min = max 2 decizii + 1 informare.", tip: "Ambițios? Taie un punct ACUM, nu în timpul ședinței." },
  "Siguranță": { title: "Siguranță & Fuel", what: "Safe Space (cât de safe să vorbești) + Fuel (energia ta și a grupului) + Liquid Time.", why: "Fără siguranță, oamenii zic ce vrei să auzi. Fără energie, nu contează cât de bun e design-ul.", how: "Safe low + Miza high → adaugă anonimitate. Fuel low → pauză reală, nu 'pauză de 5 min la birou'.", tip: "Verifică Fuel la fiecare 30 min: 'Cum suntem cu energia, de la 1 la 5?'" },
};

// ─── DIAGNOSTIC MANAGER ─────────────────────────────────────
type Diag = { type: "risk" | "warn" | "tip" | "check"; title: string; detail: string; fix?: string };
function analyzeM(s: ManagerState): Diag[] {
  const d: Diag[] = [];
  if (s.purpose === "decizie" && s.groupSize === "large" && s.timeBox > 65) d.push({ type: "risk", title: "Decizie + 10 oameni + timp ambițios = decizie proastă", detail: "10+ oameni nu decid bine sub presiune. Vor ceda celui mai vocal.", fix: "Împarte: subgrupuri x 15 min → propuneri → decidentul alege. Sau mută pe Consultare azi, Decizie mâine." });
  if (s.purpose === "informare" && s.groupSize === "large" && s.format === "discutie") d.push({ type: "warn", title: "Informare + grup mare + doar discuție = timp pierdut", detail: "10 oameni ascultă pasiv 30 min. 70% nu au nevoie de toată informația.", fix: "Trimite info scris înainte, ședința doar pentru Q&A 15 min." });
  if (s.stakes > 70 && s.safeSpace < 50) d.push({ type: "risk", title: "Miză mare + siguranță mică = tăcere", detail: "Oamenii nu riscă opinii când pot fi penalizați.", fix: "Crește Safe Space: reguli, anonimitate, sau scade miza: 'azi explorăm, nu decidem'." });
  if (s.stakes > 70 && s.anonymity < 35) d.push({ type: "tip", title: "Miză mare? Adaugă anonimitate", detail: "Feedback sincer la miză mare are nevoie de anonimitate.", fix: "Anonymity →60: poll anonim, post-it anonim, silent writing." });
  if (s.leaderRole === "facilitator" && s.status > 70) d.push({ type: "warn", title: "Rol facilitator + Status high = mesaj mixt", detail: "Zici că facilitezi, dar stai ca decidentul. Grupul se blochează.", fix: "Coboară status: mai cald, mai aproape, întreabă mai mult." });
  if (s.leaderRole === "decident" && s.purpose === "cocreare") d.push({ type: "warn", title: "Decident + Co-creare = co-creare falsă", detail: "Grupul simte că oricum decizi tu. Nu se implică.", fix: "Alege: ori ești participant la co-creare, ori anunți clar că e consultare." });
  if (s.groupMix > 65 && s.structure < 35) d.push({ type: "risk", title: "Heterogen + Liber = haos", detail: "Eterogen + fără structură = 2-3 voci domină.", fix: "Mută Structura spre Ghidat/Strict sau folosește 1-2-4-All scris." });
  if (s.energy === "low" && s.format === "discutie" && s.structure > 70) d.push({ type: "warn", title: "Energie low + doar discuție + strict = somn", detail: "Combinație perfectă pentru telefoane.", fix: "Adaugă scris 3 min sau energizer. Sau pauză." });
  if (s.timeBox > 75) d.push({ type: "warn", title: "Timp ambițios — prea multe puncte", detail: "Risc să tai din închidere și să plece fără claritate.", fix: "Taie un punct acum. Păstrează 5 min final pentru 'cine face ce până când'." });
  if (s.liquidTime < -10) d.push({ type: "risk", title: `În urmă cu ${Math.abs(s.liquidTime)} min`, detail: "Vei sacrifica închiderea.", fix: "Taie un punct non-critic acum. Nu alerga." });
  if (s.groupSize === "large" && s.questionType === "kickass" && s.safeSpace < 60) d.push({ type: "warn", title: "Kick-ass + grup mare + siguranță medie = risc", detail: "Întrebarea provocatoare poate închide oameni în grup mare.", fix: "Fă kick-ass în subgrupuri mici sau crește Safe Space." });
  if (s.fuel < 35) d.push({ type: "risk", title: "Energie grup low", detail: "Calitatea deciziei scade indiferent de structură.", fix: "Pauză reală 10 min, nu 'continuați'." });
  if (s.purpose === "cocreare" && s.questionType === "closed") d.push({ type: "tip", title: "Co-creare cu întrebări închise = idei puține", detail: "Întrebările închise converg, nu diverg.", fix: "Mută pe Open/Kick-ass." });
  if (s.format === "discutie" && s.groupMix > 65) d.push({ type: "tip", title: "Heterogen + doar discuție = pierzi introvertiții", detail: "Eterogen + discuție liberă = extrovertiții domină.", fix: "Folosește Mix: scris 3 min → discuție." });
  if (d.filter(x => x.type === "risk").length === 0) d.push({ type: "tip", title: "Design coerent ✅", detail: "Nicio incoerență majoră. Verifică checklist-ul.", fix: "Rulează checklist-ul de 2 min înainte să inviți oamenii." });
  return d;
}
function checklistM(s: ManagerState): string[] {
  const c: string[] = [];
  c.push(`Scop & Output: ${s.purpose.toUpperCase()} → ${s.output} · Miza ${s.stakes > 65 ? "mare — asigură siguranță" : "medie"} · Scrie pe tablă de la început`);
  c.push(`Rolul tău: ${s.leaderRole.toUpperCase()} · Status ${s.status > 60 ? "high (ferm)" : s.status < 40 ? "low (cald)" : "mid"} · Anunță rolul în primele 30 sec`);
  c.push(`Format: ${s.format} · Întrebări ${s.questionType} · Structură ${s.structure < 35 ? "liber" : s.structure > 65 ? "strict (timebox)" : "ghidat"} · Pregătește întrebarea de deschidere`);
  c.push(`Grup: ${s.groupSize} (${s.groupSize === "small" ? "3-5" : s.groupSize === "medium" ? "6-9" : "10+"} pers) · Mix ${s.groupMix > 60 ? "heterogen" : "omogen"} · Energie ${s.energy} · Fuel ${s.fuel}%`);
  c.push(`Timp: ${s.timeBox > 65 ? "Ambițios — taie un punct" : "Generos"} · Liquid ${s.liquidTime >= 0 ? `+${s.liquidTime}` : s.liquidTime} min · Safe ${s.safeSpace} ${s.safeSpace < 50 && s.stakes > 60 ? "⚠️" : "✓"}`);
  if (s.anonymity > 55) c.push(`Anonimitate mare → pregătește poll anonim / post-it anonim`);
  c.push(`Închidere obligatorie (5 min): Cine face ce până când? Scrie și fotografiază tabla.`);
  return c;
}
function methodsM(s: ManagerState): { name: string; why: string; when: string }[] {
  const m: { name: string; why: string; when: string }[] = [];
  if (s.purpose === "consultare" || s.purpose === "cocreare") m.push({ name: "1-2-4-All", why: "Toți vorbesc, fără dominare", when: "Start co-creare" });
  if (s.purpose === "decizie") m.push({ name: "DACI / RAPID", why: "Clarifică cine decide", when: "Înainte de discuție" });
  if (s.purpose === "decizie" && s.groupSize !== "small") m.push({ name: "Dot Voting", why: "Prioritizezi rapid", when: "Înainte de decizie" });
  if (s.stakes > 60) m.push({ name: "Silent Brainstorm", why: "Scoate ierarhia", when: "Subiect sensibil" });
  if (s.energy === "low") m.push({ name: "Check-in 1 cuvânt", why: "Ridică energia", when: "Primele 3 min" });
  if (m.length === 0) m.push({ name: "Timebox + Round Robin", why: "Simplu și eficient", when: "Default" });
  return m.slice(0, 3);
}

// ─── ATOMS ──────────────────────────────────────────────────
function ButtonGroup({ value, options, onChange }: { value: string; options: { v: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)} className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold tracking-wide border transition-all ${value === o.v ? "bg-[#0ea5e9] text-white border-[#0ea5e9] shadow-[0_0_10px_rgba(14,165,233,0.35)]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440] hover:border-[#3a4152] hover:text-[#e8eaf0]"}`}>{o.label}</button>
      ))}
    </div>
  );
}
function HSlider({ label, low, high, value, onChange, accent }: { label?: string; low: string; high: string; value: number; onChange: (n: number) => void; accent?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <div className="text-[10px] tracking-[0.08em] font-bold text-[#8b92a8]">{label}</div>}
      <div className="relative h-1.5 bg-[#0f1115] rounded-full border border-[#1e222b]">
        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${value}%`, background: accent || "linear-gradient(90deg,#0ea5e9,#22d3ee)" }} />
        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white border-2 border-[#0ea5e9] rounded-full shadow-md" style={{ left: `calc(${value}% - 7px)` }} />
        <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0" />
      </div>
      <div className="flex justify-between text-[10px] tracking-wide">
        <span className={value < 35 ? "text-[#0ea5e9] font-bold" : "text-[#8b92a8]"}>{low}</span>
        <span className={value > 65 ? "text-[#0ea5e9] font-bold" : "text-[#8b92a8]"}>{high}</span>
      </div>
    </div>
  );
}
function Module({ title, children, pro, infoKey, onInfo }: { title: string; children: React.ReactNode; pro?: boolean; infoKey?: string; onInfo?: (k: string) => void }) {
  return (
    <div className={`rounded-xl border p-3 space-y-3 ${pro ? "bg-[#0f1a1e] border-[#0ea5e9]/30" : "bg-[#232731] border-[#2e3440]"}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold tracking-[0.08em] text-[#e8eaf0] flex items-center gap-1.5 flex-1 min-w-0">{title}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          {infoKey && INFO_M[infoKey] && <button onClick={() => onInfo?.(infoKey)} className="w-5 h-5 rounded-full bg-[#0f1115] border border-[#2e3440] flex items-center justify-center text-[10px] font-black text-[#8b92a8] hover:text-[#0ea5e9] hover:border-[#0ea5e9]/50 transition">?</button>}
          <div className={`w-1.5 h-1.5 rounded-full ${pro ? "bg-[#0ea5e9]" : "bg-[#2e3440]"}`} />
        </div>
      </div>
      {children}
    </div>
  );
}
function InfoModal({ infoKey, onClose }: { infoKey: string | null; onClose: () => void }) {
  if (!infoKey || !INFO_M[infoKey]) return null;
  const d = INFO_M[infoKey];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1a1d24] border border-[#2e3440] rounded-2xl max-w-[520px] w-full p-6 shadow-2xl max-h-[85vh] overflow-auto">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#232731] border border-[#2e3440] flex items-center justify-center text-[#8b92a8] hover:text-white">✕</button>
        <div className="text-[11px] font-black tracking-[0.12em] text-[#0ea5e9] mb-1">GHID MANAGER</div>
        <h3 className="text-lg font-black leading-tight pr-6">{d.title}</h3>
        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <div><span className="font-bold text-[#0ea5e9]">Ce e:</span> <span className="text-[#cbd5e1]">{d.what}</span></div>
          <div><span className="font-bold text-[#0ea5e9]">De ce contează:</span> <span className="text-[#cbd5e1]">{d.why}</span></div>
          <div><span className="font-bold text-[#0ea5e9]">Cum alegi:</span> <span className="text-[#cbd5e1]">{d.how}</span></div>
          <div className="bg-[#0ea5e9]/10 border border-[#0ea5e9]/20 rounded-lg p-2.5 text-xs"><span className="font-bold text-[#0ea5e9]">💡 Tip:</span> <span className="text-[#e8eaf0]">{d.tip}</span></div>
        </div>
        <button onClick={onClose} className="mt-4 w-full py-2.5 rounded-lg bg-[#0ea5e9] text-white font-black text-sm">Am înțeles</button>
      </div>
    </div>
  );
}

// ─── PAGE ───────────────────────────────────────────────────
export default function MeetingMixer() {
  const [state, setState] = useState<ManagerState>(DEFAULT_M);
  const [showCheck, setShowCheck] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [now, setNow] = useState("");
  const [infoKey, setInfoKey] = useState<string | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" })), 1000);
    setNow(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }));
    return () => clearInterval(t);
  }, []);
  const diagnostics = useMemo(() => analyzeM(state), [state]);
  const checks = useMemo(() => checklistM(state), [state]);
  const methods = useMemo(() => methodsM(state), [state]);
  const risks = diagnostics.filter((d) => d.type === "risk");
  const warns = diagnostics.filter((d) => d.type === "warn");

  useEffect(() => {
    const raw = localStorage.getItem("meeting-mixer-state");
    if (raw) try { setState({ ...DEFAULT_M, ...JSON.parse(raw) }); } catch {}
  }, []);
  const save = () => {
    localStorage.setItem("meeting-mixer-state", JSON.stringify(state));
    setSavedAt(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }));
    setTimeout(() => setSavedAt(null), 2000);
  };
  const upd = <K extends keyof ManagerState>(k: K, v: ManagerState[K]) => setState((s) => ({ ...s, [k]: v }));
  const applyPreset = (k: string) => { const p = PRESETS_M[k]; if (p) setState((s) => ({ ...s, ...p.state })); };

  const generatePdf = () => {
    const playbook = getManagerPlaybook(state);
    const personalTips = getPersonalTips(state, true);
    const w = window.open("", "_blank");
    if (!w) return;
    const html = `<html><head><title>${state.title}</title><style>
      body{font-family:system-ui,sans-serif;padding:28px;color:#111;max-width:850px;margin:auto;line-height:1.5}
      h1{font-size:22px;margin:0} h2{font-size:12px;letter-spacing:0.08em;color:#0ea5e9;margin-top:20px;border-bottom:1px solid #eee;padding-bottom:6px}
      h3{font-size:12px;margin:14px 0 6px;color:#333}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}
      .box{border:1px solid #e5e7eb;border-radius:10px;padding:12px;background:#f8fafc}
      .row{display:flex;justify-content:space-between;font-size:11px;padding:2px 0;border-bottom:1px dashed #eee}
      .risk{border-left:3px solid #ef4444;padding:8px 12px;background:#fef2f2;border-radius:6px;margin:8px 0;font-size:11px}
      .warn{border-left:3px solid #f59e0b;padding:8px 12px;background:#fffbeb;border-radius:6px;margin:8px 0;font-size:11px}
      .tip{border-left:3px solid #0ea5e9;padding:8px 12px;background:#f0f9ff;border-radius:6px;margin:8px 0;font-size:11px}
      .activity{border:1px solid #e5e7eb;border-radius:10px;padding:14px;background:#fff;margin:10px 0;page-break-inside:avoid}
      .activity h3{margin:0 0 4px;color:#0ea5e9;font-size:13px}
      .meta{font-size:10px;color:#666;margin-bottom:6px}
      .steps{margin:6px 0;padding-left:16px;font-size:11px}
      .steps li{margin:2px 0}
      .tipbox{background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:10px;margin:10px 0;font-size:11px}
      ul{font-size:11px;line-height:1.6}
      .footer{margin-top:20px;padding:12px;border:1px dashed #0ea5e9;border-radius:8px;background:#f0f9ff;font-size:10px;color:#0c4a6e}
    </style></head><body>
      <h1>MEETING MIXER — ${state.title}</h1>
      <div style="color:#666;font-size:11px">${new Date().toLocaleString("ro-RO")} · Pentru manageri & lideri · Playbook personalizat</div>
      <h2>SETĂRI</h2>
      <div class="grid">
        <div class="box"><h3>INTENȚIA</h3><div class="row"><span>Scop</span><b>${state.purpose}</b></div><div class="row"><span>Output</span><b>${state.output}</b></div><div class="row"><span>Miza</span><b>${state.stakes}</b></div></div>
        <div class="box"><h3>PREZENȚA TA</h3><div class="row"><span>Rol</span><b>${state.leaderRole}</b></div><div class="row"><span>Ascultare</span><b>${state.listening}</b></div><div class="row"><span>Status</span><b>${state.status}</b></div></div>
        <div class="box"><h3>DESIGN CONVERSAȚIE</h3><div class="row"><span>Structură</span><b>${state.structure}</b></div><div class="row"><span>Format</span><b>${state.format}</b></div><div class="row"><span>Întrebări</span><b>${state.questionType}</b></div></div>
        <div class="box"><h3>DINAMICA ECHIPEI</h3><div class="row"><span>Grup</span><b>${state.groupSize} · ${state.energy}</b></div><div class="row"><span>Mix</span><b>${state.groupMix}</b></div><div class="row"><span>Timp</span><b>${state.timeBox}</b></div><div class="row"><span>Safe/Fuel</span><b>${state.safeSpace}/${state.fuel}</b></div></div>
      </div>
      <h2>DIAGNOSTIC</h2>${diagnostics.map(d=>`<div class="${d.type}"><b>${d.title}</b><br>${d.detail}${d.fix?`<br><i>→ ${d.fix}</i>`:""}</div>`).join("")}
      <h2>PLAYBOOK — 3 activități pentru ședința ta</h2>
      <div style="font-size:11px;color:#666;margin-bottom:8px">Selectate pentru scop ${state.purpose}, grup ${state.groupSize}, energie ${state.energy}. Timp total ~${playbook.reduce((a,b)=>a+parseInt(b.time),0)} min.</div>
      ${playbook.map(a=>`
        <div class="activity">
          <h3>${a.name} <span style="font-size:10px;font-weight:normal;color:#666;border:1px solid #e5e7eb;border-radius:99px;padding:1px 6px;margin-left:6px">${a.tag}</span></h3>
          <div class="meta"><b>Când:</b> ${a.when} · <b>Timp:</b> ${a.time} · <b>Grup:</b> ${a.group} · <b>Materiale:</b> ${a.materials}</div>
          <ol class="steps">${a.steps.map(s=>`<li>${s}</li>`).join("")}</ol>
          <div style="background:#f0fdf4;border-left:3px solid #22c55e;padding:6px 10px;border-radius:6px;font-size:11px"><b>💡 Tip manager:</b> ${a.facilitationTip}</div>
        </div>
      `).join("")}
      ${personalTips.length?`<h3>Sfaturi personalizate</h3><div class="tipbox"><ul>${personalTips.map(t=>`<li>${t}</li>`).join("")}</ul></div>`:""}
      <h2>CHECKLIST 2 MIN ÎNAINTE DE ȘEDINȚĂ</h2><ul>${checks.map(c=>`<li>${c}</li>`).join("")}</ul>
      <div class="footer">
        <b>Cum folosești playbook-ul:</b> 1) Alege 1 activitate de deschidere + 1 de lucru + 1 de închidere. 2) Anunță scopul și output-ul pe tablă de la început. 3) Închide mereu cu "Cine face ce până când?" și fotografiază.<br><br>
        <b>Resurse lunare pentru manageri?</b> Abonează-te la newsletter — primești playbook-uri noi + template-uri. Dacă te-ai abonat deja, verifică emailul pentru PDF.
      </div>
    </body></html>`;
    w.document.write(html); w.document.close(); setTimeout(()=>w.print(),300);
  };
  const exportPDF = () => setShowEmailModal(true);

  return (
    <div className="flex-1 flex flex-col">
      <InfoModal infoKey={infoKey} onClose={() => setInfoKey(null)} />
      <EmailCaptureModal open={showEmailModal} onClose={() => setShowEmailModal(false)} onSuccess={() => { setShowEmailModal(false); generatePdf(); }} source="manager" />
      {/* HEADER */}
      <header className="sticky top-0 z-40 backdrop-blur bg-[#0f1115]/85 border-b border-[#1e222b]">
        <div className="max-w-[1480px] mx-auto px-4 py-3 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0ea5e9] to-[#22d3ee] flex items-center justify-center font-black text-white text-[13px] tracking-tighter">MM</div>
            <div>
              <div className="font-black tracking-[-0.02em] leading-none text-[16px]">MEETING MIXER <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0ea5e9] text-white font-black tracking-wider ml-1">PENTRU MANAGERI</span></div>
              <div className="text-[11px] text-[#8b92a8] tracking-wide">Pregătește ședințe care nu fură timpul — 4 cadrane, 5 minute</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <nav className="flex rounded-lg overflow-hidden border border-[#2e3440] bg-[#1a1d24] p-0.5 mr-2">
              <a href="/" className="px-3 py-1.5 rounded-md text-xs font-bold text-[#8b92a8] hover:text-white">Facilitation Mixer</a>
              <span className="px-3 py-1.5 rounded-md text-xs font-black bg-[#0ea5e9] text-white">Meeting Mixer</span>
            </nav>
            <select onChange={(e)=>{ if(e.target.value) applyPreset(e.target.value); e.target.value="";}} defaultValue="" className="bg-[#1a1d24] border border-[#2e3440] rounded-lg px-2.5 py-2 text-sm text-[#8b92a8]">
              <option value="" disabled>Preseturi…</option>
              {Object.entries(PRESETS_M).map(([k,p])=><option key={k} value={k}>{p.label}</option>)}
            </select>
            <button onClick={save} className="px-3.5 py-2 rounded-lg bg-[#1a1d24] border border-[#2e3440] text-sm font-semibold hover:border-[#3a4152]">Salvează {savedAt && <span className="text-[#22d3ee]">· {savedAt}</span>}</button>
            <button onClick={exportPDF} className="px-4 py-2 rounded-lg bg-[#0ea5e9] text-white text-sm font-black hover:bg-[#0284c7] shadow-[0_0_12px_rgba(14,165,233,0.35)]">Export PDF →</button>
          </div>
        </div>
        <div className="max-w-[1480px] mx-auto px-4 pb-2 flex gap-2 text-[11px] text-[#8b92a8] flex-wrap">
          <span className="hidden md:inline">Preseturi:</span>
          {Object.entries(PRESETS_M).map(([k,p])=><button key={k} onClick={()=>applyPreset(k)} className="px-2 py-1 rounded-full bg-[#1a1d24] border border-[#2e3440] hover:border-[#0ea5e9]/50 hover:text-white text-[11px]">{p.label}</button>)}
          <span className="ml-auto hidden lg:inline">💡 5 min de pregătire salvează 30 min de ședință.</span>
        </div>
      </header>

      {/* MONITOR SIMPLU */}
      <div className="max-w-[1480px] mx-auto w-full px-4 pt-3">
        <div className="rounded-xl border border-[#0ea5e9]/20 bg-gradient-to-r from-[#0c1a22] to-[#1a1d24] p-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] font-black tracking-[0.12em] text-[#0ea5e9]">MONITOR LIVE</span>
            <span className="text-[11px] text-[#8b92a8] hidden sm:inline">verifică în timpul ședinței</span>
            <span className="ml-auto text-[11px] font-mono bg-black/40 border border-white/10 rounded px-2 py-1">{now} · Liquid {state.liquidTime>0?`+${state.liquidTime}`:state.liquidTime} min</span>
            <div className="flex gap-1">
              <button onClick={()=>upd("liquidTime", Math.max(-60, state.liquidTime-5))} className="w-7 h-7 rounded bg-[#232731] border border-[#2e3440] text-[#0ea5e9] font-bold">−5</button>
              <button onClick={()=>upd("liquidTime",0)} className="px-2 h-7 rounded bg-[#232731] border border-[#2e3440] text-xs text-[#8b92a8]">reset</button>
              <button onClick={()=>upd("liquidTime", Math.min(60, state.liquidTime+5))} className="w-7 h-7 rounded bg-[#0ea5e9] text-white font-black">+5</button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">FUEL — energia grupului <button onClick={()=>setInfoKey("Siguranță")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#0ea5e9]">?</button></div>
              <HSlider low="low" high="high" value={state.fuel} onChange={(v)=>upd("fuel",v)} />
              <div className="text-[10px] text-[#8b92a8]">{state.fuel<35?"Risc — ia pauză":state.fuel>70?"Energie bună":"Mediu"}</div>
            </div>
            <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">SAFE SPACE <button onClick={()=>setInfoKey("Siguranță")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#0ea5e9]">?</button></div>
              <HSlider low="low" high="high" value={state.safeSpace} onChange={(v)=>upd("safeSpace",v)} />
              {state.safeSpace<40 && state.stakes>60 && <div className="text-[10px] font-bold text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/30 rounded px-1.5 py-1">⚠️ Tăcere</div>}
            </div>
            <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-[#8b92a8]">CLARITATE</div>
              <div className="font-mono text-lg font-black tracking-widest bg-black border border-[#0ea5e9]/30 text-[#0ea5e9] rounded px-3 py-1 text-center">{now}</div>
              <div className="text-[10px] text-[#8b92a8] text-center">Liquid {state.liquidTime>0?`+${state.liquidTime}`:state.liquidTime} min</div>
            </div>
            <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-[#8b92a8]">ANONIMITATE</div>
              <HSlider low="mică" high="mare" value={state.anonymity} onChange={(v)=>upd("anonymity",v)} />
              <div className="text-[10px] text-[#8b92a8]">{state.anonymity>60?"Pregătește poll anonim":"Opțional"}</div>
            </div>
          </div>
        </div>
      </div>

      {/* DIAGNOSTIC */}
      <div className="max-w-[1480px] mx-auto w-full px-4 pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className={`lg:col-span-8 rounded-xl border p-3 flex flex-wrap gap-2 items-center ${risks.length?"bg-[#1a1212] border-[#ef4444]/40": warns.length?"bg-[#1a160f] border-[#f59e0b]/40":"bg-[#0f1a14] border-[#22c55e]/30"}`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${risks.length?"bg-[#ef4444]":warns.length?"bg-[#f59e0b]":"bg-[#22c55e]"}`} />
            <span className="text-xs font-bold tracking-wide">{risks.length?`${risks.length} RISCURI`: warns.length?`${warns.length} AVERTISMENTE`:"COERENT ✅"} · {diagnostics.length} checks</span>
            <button onClick={()=>setShowCheck(!showCheck)} className="ml-auto text-xs font-bold px-3 py-1.5 rounded-lg bg-[#232731] border border-[#2e3440] hover:border-[#0ea5e9]/50">{showCheck?"Ascunde":"Checklist & metode →"}</button>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-[#232731] border border-[#2e3440] p-3 flex items-center gap-3">
            <div className="text-[11px] leading-tight"><div className="font-bold tracking-wide">METODE</div><div className="text-[#8b92a8]">{methods.map(m=>m.name).join(" · ")}</div></div>
            <div className="ml-auto text-[11px] px-2 py-1 rounded-full bg-[#0ea5e9] text-white font-black">{methods.length}</div>
          </div>
        </div>
        {showCheck && (
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 rounded-xl bg-[#1a1d24] border border-[#2e3440] p-4 space-y-2">
              <div className="text-xs font-black tracking-[0.08em] text-[#0ea5e9]">DIAGNOSTIC</div>
              {diagnostics.map((d,i)=><div key={i} className={`rounded-lg border p-3 text-sm ${d.type==="risk"?"bg-[#2a1212] border-[#ef4444]/30":d.type==="warn"?"bg-[#2a1f0f] border-[#f59e0b]/30":"bg-[#0f1a14] border-[#22c55e]/20"}`}><div className="font-bold text-xs flex gap-2 items-center"><span className={`w-1.5 h-1.5 rounded-full ${d.type==="risk"?"bg-[#ef4444]":d.type==="warn"?"bg-[#f59e0b]":"bg-[#22c55e]"}`} />{d.title}<span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-black/30 border border-white/10">{d.type.toUpperCase()}</span></div><div className="text-xs text-[#8b92a8] mt-1">{d.detail}</div>{d.fix&&<div className="text-xs mt-1.5 font-semibold text-[#0ea5e9]">→ {d.fix}</div>}</div>)}
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl bg-[#232731] border border-[#2e3440] p-4">
                <div className="text-xs font-black tracking-[0.08em]">CHECKLIST 2 MIN</div>
                <ul className="mt-3 space-y-2">{checks.map((c,i)=><li key={i} className="flex gap-2 text-xs leading-relaxed"><input type="checkbox" className="mt-0.5 accent-[#0ea5e9]" /><span className="text-[#cbd5e1]">{c}</span></li>)}</ul>
              </div>
              <div className="rounded-xl bg-[#1a1d24] border border-[#2e3440] p-4">
                <div className="text-xs font-black tracking-[0.08em]">METODE</div>
                <div className="mt-3 grid gap-2">{methods.map(m=><div key={m.name} className="rounded-lg bg-[#0f1115] border border-[#1e222b] p-2.5"><div className="text-xs font-bold">{m.name}</div><div className="text-[11px] text-[#8b92a8]">{m.why} · <span className="text-[#0ea5e9]">{m.when}</span></div></div>)}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* GRID 4 cadrane */}
      <main className="max-w-[1480px] mx-auto w-full px-4 py-4 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* 01 INTENȚIA */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#0ea5e9] border-b border-[#1e222b] pb-2">01 — INTENȚIA</div>
            <Module title="Scopul ședinței" infoKey="Scopul ședinței" onInfo={setInfoKey}>
              <ButtonGroup value={state.purpose} onChange={(v)=>upd("purpose", v as Purpose)} options={[{v:"informare",label:"INFORMARE"},{v:"consultare",label:"CONSULTARE"},{v:"decizie",label:"DECIZIE"},{v:"cocreare",label:"CO-CREARE"}]} />
              <div className="text-[11px] text-[#8b92a8] bg-[#0f1115] rounded-lg p-2 border border-[#1e222b]">{state.purpose==="informare"?"Dai info, ei ascultă":state.purpose==="consultare"?"Ceri input, tu decizi":state.purpose==="decizie"?"Grupul decide ACUM": "Creați împreună, commitment comun"}</div>
            </Module>
            <Module title="Output așteptat" infoKey="Output așteptat" onInfo={setInfoKey}>
              <ButtonGroup value={state.output} onChange={(v)=>upd("output", v as Output)} options={[{v:"claritate",label:"CLARITATE"},{v:"optiuni",label:"OPȚIUNI"},{v:"decizie",label:"DECIZIE"},{v:"commitment",label:"COMMITMENT"}]} />
            </Module>
            <Module title="Miza" infoKey="Miza" onInfo={setInfoKey}>
              <HSlider low="mică" high="mare" value={state.stakes} onChange={(v)=>upd("stakes",v)} />
              <div className="text-[11px] text-[#8b92a8]">{state.stakes>65?"Miză mare — crește siguranța":state.stakes<35?"Miză mică — poți fi mai liber":"Miză medie"}</div>
            </Module>
          </div>

          {/* 02 PREZENȚA */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#0ea5e9] border-b border-[#1e222b] pb-2">02 — PREZENȚA TA</div>
            <Module title="Rolul meu" infoKey="Rolul meu" onInfo={setInfoKey}>
              <ButtonGroup value={state.leaderRole} onChange={(v)=>upd("leaderRole", v as LeaderRole)} options={[{v:"decident",label:"DECIDENT"},{v:"facilitator",label:"FACILITATOR"},{v:"participant",label:"PARTICIPANT"},{v:"observator",label:"OBSERVATOR"}]} />
              <div className="text-[11px] text-[#8b92a8]">{state.leaderRole==="decident"?"Tu decizi după consultare":state.leaderRole==="facilitator"?"Ții procesul, ei decid":state.leaderRole==="participant"?"Contribui ca egal":"Doar asculți"}</div>
            </Module>
            <Module title="Cum ascult" infoKey="Cum ascult" onInfo={setInfoKey}>
              <ButtonGroup value={state.listening} onChange={(v)=>upd("listening", v as ListeningM)} options={[{v:"solutie",label:"SOLUȚIONEZ"},{v:"inteleg",label:"ÎNȚELEG"},{v:"explorez",label:"EXPLOREZ"}]} />
            </Module>
            <Module title="Status" infoKey="Status" onInfo={setInfoKey}>
              <HSlider low="LOW — cald, aproape" high="HIGH — ferm, spațiu" value={state.status} onChange={(v)=>upd("status",v)} />
            </Module>
          </div>

          {/* 03 DESIGN */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#0ea5e9] border-b border-[#1e222b] pb-2">03 — DESIGN CONVERSAȚIE</div>
            <Module title="Structura" infoKey="Structura" onInfo={setInfoKey}>
              <HSlider low="LIBER — grupul conduce" high="STRICT — timebox" value={state.structure} onChange={(v)=>upd("structure",v)} />
              <div className="text-[11px] text-center text-[#8b92a8]">{state.structure<35?"Liber — co-creare":state.structure>65?"Strict — decizie rapidă":"Ghidat — echilibrat"}</div>
            </Module>
            <Module title="Format" infoKey="Format" onInfo={setInfoKey}>
              <ButtonGroup value={state.format} onChange={(v)=>upd("format", v as Format)} options={[{v:"discutie",label:"DISCUȚIE"},{v:"scris",label:"SCRIS"},{v:"mix",label:"MIX"}]} />
              <div className="text-[11px] text-[#8b92a8]">{state.format==="discutie"?"Doar vorbit — rapid":state.format==="scris"?"Silent — introvert friendly":"Scris 3 min → discuție — ideal"}</div>
            </Module>
            <Module title="Întrebări" infoKey="Întrebări" onInfo={setInfoKey}>
              <ButtonGroup value={state.questionType} onChange={(v)=>upd("questionType", v as QType)} options={[{v:"closed",label:"CLOSED"},{v:"open",label:"OPEN"},{v:"kickass",label:"KICK-ASS"}]} />
              <div className="text-[11px] text-[#8b92a8]">{state.questionType==="closed"?"Claritate (da/nu)":state.questionType==="open"?"Explorare":"Provocare — schimbă perspectiva"}</div>
            </Module>
          </div>

          {/* 04 DINAMICA */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#0ea5e9] border-b border-[#1e222b] pb-2">04 — DINAMICA ECHIPEI</div>
            <Module title="Cine e în cameră" infoKey="Cine e în cameră" onInfo={setInfoKey}>
              <div className="text-[10px] font-bold text-[#8b92a8]">MĂRIME</div>
              <ButtonGroup value={state.groupSize} onChange={(v)=>upd("groupSize", v as GroupSizeM)} options={[{v:"small",label:"3-5"},{v:"medium",label:"6-9"},{v:"large",label:"10+"}]} />
              <div className="pt-2"><HSlider low="OMOGEN — safe" high="HETEROGEN — far" value={state.groupMix} onChange={(v)=>upd("groupMix",v)} /></div>
            </Module>
            <Module title="Energia" infoKey="Energia" onInfo={setInfoKey}>
              <ButtonGroup value={state.energy} onChange={(v)=>upd("energy", v as EnergyM)} options={[{v:"low",label:"LOW"},{v:"mid",label:"MID"},{v:"high",label:"HIGH"}]} />
            </Module>
            <Module title="Timp" infoKey="Timp" onInfo={setInfoKey}>
              <HSlider low="GENEROS — profund" high="AMBIȚIOS — multe puncte" value={state.timeBox} onChange={(v)=>upd("timeBox",v)} />
              <div className="text-[11px] text-[#8b92a8] text-center">{state.timeBox>65?"Taie un punct acum":state.timeBox<35?"Poți adăuga reflecție":"Echilibrat"}</div>
            </Module>
            <Module title="Siguranță" infoKey="Siguranță" onInfo={setInfoKey}>
              <HSlider low="low" high="high" value={state.safeSpace} onChange={(v)=>upd("safeSpace",v)} />
              <HSlider low="anonimitate mică" high="mare" value={state.anonymity} onChange={(v)=>upd("anonymity",v)} />
            </Module>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1e222b] mt-4 py-4">
        <div className="max-w-[1480px] mx-auto px-4 flex flex-wrap gap-3 items-center justify-between text-xs text-[#8b92a8]">
          <div>Meeting Mixer · Pentru manageri & lideri · <a href="/" className="text-[#0ea5e9] underline">← Facilitation Mixer PRO</a> · Bogdan</div>
          <div className="flex gap-2"><button onClick={exportPDF} className="px-3 py-1.5 rounded-lg bg-[#0ea5e9] text-white font-bold">Export PDF</button><button onClick={save} className="px-3 py-1.5 rounded-lg bg-[#232731] border border-[#2e3440] font-semibold">Salvează</button></div>
        </div>
      </footer>
    </div>
  );
}
