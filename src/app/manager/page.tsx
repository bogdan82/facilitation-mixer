"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { EmailCaptureModal } from "@/components/EmailCaptureModal";
import { getManagerPlaybook, getPersonalTips } from "@/lib/playbook";
import { useLang, useL, useTr, useVal, LangSwitch, InfoButton, type L as Tr } from "@/lib/i18n";
import { INFO_M_EN } from "@/lib/content-en";
import { buildPdfHtml, printPdfWindow } from "@/lib/pdf";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MobileMenu, MenuLabel, MobileActionBar } from "@/components/MobileMenu";
import { SchoolFooter } from "@/components/SchoolFooter";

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
  title: "",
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

const PRESETS_M: Record<string, { label: string; labelEn: string; state: Partial<ManagerState> }> = {
  informare: { label: "Informare", labelEn: "Inform", state: { purpose: "informare", output: "claritate", structure: 80, questionType: "closed", timeBox: 70, leaderRole: "decident" } },
  consultare: { label: "Consultare", labelEn: "Consult", state: { purpose: "consultare", output: "optiuni", structure: 40, questionType: "open", groupMix: 65, listening: "explorez" } },
  decizie: { label: "Decizie", labelEn: "Decide", state: { purpose: "decizie", output: "decizie", structure: 70, questionType: "closed", stakes: 70, safeSpace: 70, leaderRole: "facilitator" } },
  cocreare: { label: "Co-creare", labelEn: "Co-create", state: { purpose: "cocreare", output: "commitment", structure: 30, format: "mix", questionType: "kickass", groupMix: 75, energy: "mid", listening: "explorez" } },
  retro: { label: "Retro / Feedback", labelEn: "Retro / Feedback", state: { purpose: "consultare", output: "claritate", stakes: 40, safeSpace: 80, anonymity: 65, questionType: "open", structure: 45, leaderRole: "facilitator" } },
};

// ─── INFO ───────────────────────────────────────────────────
const INFO_M: Record<string, { title: string; what: string; why: string; how: string; tip: string }> = {
  "Scopul ședinței": { title: "Scopul ședinței", what: "De ce te întâlnești: Informare (dai info), Consultare (ceri input), Decizie (alegi), Co-creare (creați împreună).", why: "Majoritatea ședințelor eșuează pentru că scopul nu e clar. Oameni vin să decidă, tu vrei doar să informezi → frustrare.", how: "Alege UNUL singur. Dacă ai 2 scopuri, fă 2 ședințe. Anunță scopul în invitație.", tip: "Test: poți completa 'La finalul ședinței vom avea ___'? Dacă nu, scopul nu e clar." },
  "Rezultat așteptat": { title: "Rezultat așteptat", what: "Ce pleacă cu oamenii: claritate, opțiuni, decizie sau angajament (cine face ce până când).", why: "Fără rezultat clar, ședința se termină cu 'a fost o discuție faină' și zero acțiune.", how: "Decizie → scrie decizia pe tablă înainte să închizi. Angajament → fiecare zice cu voce tare ce face.", tip: "Scrie rezultatul pe tablă de la început. Ține grupul ancorat." },
  "Miza": { title: "Miza ședinței", what: "Cât de mare e miza: mică = exercițiu, mare = afectează oameni/buget/strategie.", why: "Miza mare + siguranță mică = tăcere. Oamenii nu riscă idei când pot fi pedepsiți.", how: "Miza e mare? Fă spațiul mai sigur: anonimitate, reguli, check-in. Sau scade miza: 'azi doar explorăm, nu decidem'.", tip: "Întreabă: 'Ce se întâmplă dacă azi nu decidem?' — calibrezi miza reală." },
  "Rolul meu": { title: "Rolul tău ca lider", what: "Decident (eu decid după consultare), Facilitator (țin procesul, grupul decide), Participant (contribui ca egal), Observator (doar ascult).", why: "Confuzia de rol e cauza #1 de ședințe proaste. Grupul nu știe dacă să te convingă sau să decidă împreună.", how: "Anunță rolul la început: 'Azi sunt facilitator, nu decident — voi ține timpul, voi decideți'. Și respectă-l.", tip: "Cel mai des greșit: zici facilitator, dar decizi tu în ultimele 5 minute." },
  "Cum ascult": { title: "Cum asculți", what: "Soluționez (caut fix), Înțeleg (caut sens), Explorez (caut perspective noi).", why: "Dacă asculți ca să soluționezi când omul vrea să fie înțeles, îl închizi.", how: "Informare → Soluționez. Consultare → Înțeleg. Co-creare → Explorez.", tip: "Întreabă înainte să răspunzi: 'Vrei o soluție sau vrei să te înțeleg?'" },
  "Status": { title: "Status — cum te prezinți", what: "Ridicat = ferm, lent, puține cuvinte, ocupi spațiu. Scăzut = cald, rapid, aproape, lași spațiu.", why: "Statusul tău stabilește cine vorbește. Cel ridicat închide, cel scăzut deschide.", how: "Decizie cu conflict → ridicat (ții sala). Co-creare → scăzut (inviți).", tip: "Nu rămâne blocat. Schimbă statusul în timpul ședinței după nevoie." },
  "Structura": { title: "Structura conversației", what: "Liber (grupul conduce) → Ghidat (tu propui pași) → Strict (limită de timp pe fiecare punct).", why: "Grup mare + Liber = haos. Grup mic + Strict = sufocare.", how: "5 oameni + 30 min → Ghidat. 10 oameni + decizie → Strict (cu limită de timp). 4 oameni + explorare → Liber.", tip: "Începe mai structurat decât crezi. Poți relaxa. Invers e greu." },
  "Format": { title: "Format", what: "Discuție (vorbit), Scris (în liniște), Mix (scris → vorbit).", why: "Doar discuție = extrovertiții domină. Doar scris = lent.", how: "Eterogen sau introvertiți → Mix: 3 min scris individual, apoi discuție. Omogen + energie mare → Discuție.", tip: "Regula 1-2-4-All pentru manageri: 1 min singur, 2 min în perechi, 4 min în grup." },
  "Întrebări": { title: "Tipul întrebărilor", what: "Închise (claritate, da/nu), deschise (explorare), provocatoare (schimbă perspectiva).", why: "Decizie cu întrebări provocatoare = haos. Co-creare cu întrebări închise = idei puține.", how: "Informare/Decizie → închise ('Sunteți de acord cu X?'). Consultare/Co-creare → deschise sau provocatoare ('Ce am rata dacă alegem X?').", tip: "O întrebare provocatoare are tensiune: 'Ce ne-ar face să regretăm decizia asta în 6 luni?'" },
  "Cine e în cameră": { title: "Cine e în cameră", what: "Mărime (3-5 / 6-9 / 10+) + Mix (omogen ↔ eterogen).", why: "10 oameni eterogeni + timp scurt = nu poți face consens real.", how: "Eterogen + mulți → împarte în subgrupuri. Omogen + puțini → poți fi mai liber.", tip: "Eterogen nu înseamnă doar funcție — e și senioritate, stil, cultură." },
  "Energia": { title: "Energia grupului", what: "Scăzută (oboseală, luni dimineața) / medie / ridicată (după un succes, entuziasm).", why: "Energia determină metoda. Energie scăzută + discuție lungă = somn.", how: "Scăzută → începe cu un check-in scurt + o întrebare personală. Ridicată → canalizează, nu ține în loc.", tip: "Energia se proiectează, nu se speră. Pui muzică, mișcare, pauză." },
  "Timp": { title: "Timp", what: "Generos (puține puncte, profund) ↔ ambițios (multe puncte, rapid).", why: "Cea mai deasă greșeală: 7 puncte în 60 min. Nu e ședință, e maraton de status.", how: "Regula: 1 punct major / 30 min. 60 min = max 2 decizii + 1 informare.", tip: "Ambițios? Taie un punct ACUM, nu în timpul ședinței." },
  "Siguranță": { title: "Siguranță și energie", what: "Spațiul sigur (cât de sigur e să vorbești) + energia (a ta și a grupului) + marja de timp.", why: "Fără siguranță, oamenii zic ce vrei să auzi. Fără energie, nu contează cât de bun e design-ul.", how: "Spațiu puțin sigur + miză mare → adaugă anonimitate. Energie scăzută → pauză reală, nu 'pauză de 5 min la birou'.", tip: "Verifică energia la fiecare 30 min: 'Cum suntem cu energia, de la 1 la 5?'" },
};

// ─── DIAGNOSTIC MANAGER ─────────────────────────────────────
type Diag = { type: "risk" | "warn" | "tip" | "check"; title: string; detail: string; fix?: string };
function analyzeM(s: ManagerState, L: Tr): Diag[] {
  const d: Diag[] = [];
  if (s.purpose === "decizie" && s.groupSize === "large" && s.timeBox > 65) d.push({ type: "risk", title: L("Decizie + 10 oameni + timp ambițios = decizie proastă", "Decision + 10 people + ambitious time = bad decision"), detail: L("10+ oameni nu decid bine sub presiune. Vor ceda celui mai vocal.", "10+ people don't decide well under pressure. They'll give in to the loudest voice."), fix: L("Împarte: subgrupuri x 15 min → propuneri → decidentul alege. Sau mută pe Consultare azi, Decizie mâine.", "Split: subgroups x 15 min → proposals → the decider chooses. Or consult today, decide tomorrow.") });
  if (s.purpose === "informare" && s.groupSize === "large" && s.format === "discutie") d.push({ type: "warn", title: L("Informare + grup mare + doar discuție = timp pierdut", "Inform + large group + discussion only = wasted time"), detail: L("10 oameni ascultă pasiv 30 min. 70% nu au nevoie de toată informația.", "10 people listen passively for 30 min. 70% don't need all the information."), fix: L("Trimite info scris înainte, ședința doar pentru Q&A 15 min.", "Send the info in writing beforehand; use the meeting only for a 15-min Q&A.") });
  if (s.stakes > 70 && s.safeSpace < 50) d.push({ type: "risk", title: L("Miză mare + siguranță mică = tăcere", "High stakes + low safety = silence"), detail: L("Oamenii nu riscă opinii când pot fi penalizați.", "People don't risk opinions when they can be penalised."), fix: L("Fă spațiul mai sigur: reguli, anonimitate, sau scade miza: 'azi explorăm, nu decidem'.", "Raise Safe Space: rules, anonymity — or lower the stakes: 'today we explore, we don't decide'.") });
  if (s.stakes > 70 && s.anonymity < 35) d.push({ type: "tip", title: L("Miză mare? Adaugă anonimitate", "High stakes? Add anonymity"), detail: L("Feedback sincer la miză mare are nevoie de anonimitate.", "Honest feedback at high stakes needs anonymity."), fix: L("Anonimitate → 60: sondaj anonim, post-it anonim, scris în liniște.", "Anonymity →60: anonymous poll, anonymous post-its, silent writing.") });
  if (s.leaderRole === "facilitator" && s.status > 70) d.push({ type: "warn", title: L("Rol facilitator + Status high = mesaj mixt", "Facilitator role + High status = mixed message"), detail: L("Zici că facilitezi, dar stai ca decidentul. Grupul se blochează.", "You say you're facilitating, but you act like the decider. The group freezes."), fix: L("Coboară status: mai cald, mai aproape, întreabă mai mult.", "Lower your status: warmer, closer, ask more.") });
  if (s.leaderRole === "decident" && s.purpose === "cocreare") d.push({ type: "warn", title: L("Decident + Co-creare = co-creare falsă", "Decider + Co-creation = fake co-creation"), detail: L("Grupul simte că oricum decizi tu. Nu se implică.", "The group feels you'll decide anyway. They don't engage."), fix: L("Alege: ori ești participant la co-creare, ori anunți clar că e consultare.", "Choose: either you're a participant in the co-creation, or you say clearly it's a consultation.") });
  if (s.groupMix > 65 && s.structure < 35) d.push({ type: "risk", title: L("Eterogen + liber = haos", "Heterogeneous + Free = chaos"), detail: L("Eterogen + fără structură = 2-3 voci domină.", "Mixed group + no structure = 2-3 voices dominate."), fix: L("Mută structura spre Ghidat/Strict sau folosește 1-2-4-All în scris.", "Move Structure toward Guided/Strict or use a written 1-2-4-All.") });
  if (s.energy === "low" && s.format === "discutie" && s.structure > 70) d.push({ type: "warn", title: L("Energie scăzută + doar discuție + strict = somn", "Low energy + discussion only + strict = sleep"), detail: L("Combinație perfectă pentru telefoane.", "The perfect recipe for phones."), fix: L("Adaugă scris 3 min sau energizer. Sau pauză.", "Add 3 min of writing or an energizer. Or a break.") });
  if (s.timeBox > 75) d.push({ type: "warn", title: L("Timp ambițios — prea multe puncte", "Ambitious time — too many items"), detail: L("Risc să tai din închidere și să plece fără claritate.", "Risk of cutting the closing and people leaving without clarity."), fix: L("Taie un punct acum. Păstrează 5 min final pentru 'cine face ce până când'.", "Cut an item now. Keep the last 5 min for 'who does what by when'.") });
  if (s.liquidTime < -10) d.push({ type: "risk", title: L(`În urmă cu ${Math.abs(s.liquidTime)} min`, `${Math.abs(s.liquidTime)} min behind`), detail: L("Vei sacrifica închiderea.", "You'll sacrifice the closing."), fix: L("Taie un punct non-critic acum. Nu alerga.", "Cut a non-critical item now. Don't rush.") });
  if (s.groupSize === "large" && s.questionType === "kickass" && s.safeSpace < 60) d.push({ type: "warn", title: L("Întrebări provocatoare + grup mare + siguranță medie = risc", "Kick-ass + large group + medium safety = risk"), detail: L("Întrebarea provocatoare poate închide oameni în grup mare.", "A provocative question can shut people down in a large group."), fix: L("Pune întrebările provocatoare în subgrupuri mici sau fă spațiul mai sigur.", "Ask kick-ass questions in small subgroups or raise Safe Space.") });
  if (s.fuel < 35) d.push({ type: "risk", title: L("Energia grupului e scăzută", "Low group energy"), detail: L("Calitatea deciziei scade indiferent de structură.", "Decision quality drops whatever the structure."), fix: L("Pauză reală 10 min, nu 'continuați'.", "A real 10-min break, not 'keep going'.") });
  if (s.purpose === "cocreare" && s.questionType === "closed") d.push({ type: "tip", title: L("Co-creare cu întrebări închise = idei puține", "Co-creation with closed questions = few ideas"), detail: L("Întrebările închise converg, nu diverg.", "Closed questions converge, they don't diverge."), fix: L("Treci pe întrebări deschise sau provocatoare.", "Switch to Open/Kick-ass.") });
  if (s.format === "discutie" && s.groupMix > 65) d.push({ type: "tip", title: L("Eterogen + doar discuție = pierzi introvertiții", "Heterogeneous + discussion only = you lose the introverts"), detail: L("Eterogen + discuție liberă = extrovertiții domină.", "Mixed group + free discussion = extroverts dominate."), fix: L("Folosește Mix: scris 3 min → discuție.", "Use Mix: 3 min writing → discussion.") });
  if (d.filter(x => x.type === "risk").length === 0) d.push({ type: "tip", title: L("Design coerent ✅", "Coherent design ✅"), detail: L("Nicio incoerență majoră. Parcurge lista de verificare.", "No major inconsistencies. Check the checklist."), fix: L("Fă verificarea de 2 minute înainte să inviți oamenii.", "Run the 2-min checklist before you invite people.") });
  return d;
}
function checklistM(s: ManagerState, L: Tr, val: (v: string) => string): string[] {
  const c: string[] = [];
  const size = s.groupSize === "small" ? "3-5" : s.groupSize === "medium" ? "6-9" : "10+";
  const structure = s.structure < 35 ? L("liber", "free") : s.structure > 65 ? L("strict (limită de timp)", "strict (limită de timp)") : L("ghidat", "guided");
  c.push(L(`Scop și rezultat: ${val(s.purpose).toUpperCase()} → ${val(s.output)} · Miza ${s.stakes > 65 ? "mare — asigură siguranță" : "medie"} · Scrie pe tablă de la început`, `Purpose & Output: ${s.purpose.toUpperCase()} → ${s.output} · Stakes ${s.stakes > 65 ? "high — ensure safety" : "medium"} · Write it on the board from the start`));
  c.push(L(`Rolul tău: ${val(s.leaderRole).toUpperCase()} · Status ${s.status > 60 ? "ridicat (ferm)" : s.status < 40 ? "scăzut (cald)" : "mediu"} · Anunță rolul în primele 30 sec`, `Your role: ${s.leaderRole.toUpperCase()} · Status ${s.status > 60 ? "high (firm)" : s.status < 40 ? "low (warm)" : "mid"} · State your role in the first 30 sec`));
  c.push(L(`Format: ${val(s.format)} · Întrebări ${val(s.questionType)} · Structură ${structure} · Pregătește întrebarea de deschidere`, `Format: ${s.format} · Questions ${s.questionType} · Structure ${structure} · Prepare the opening question`));
  c.push(L(`Grup: ${size} pers. · Mix ${s.groupMix > 60 ? "eterogen" : "omogen"} · Energie ${s.energy === "low" ? "scăzută" : s.energy === "high" ? "ridicată" : "medie"} · Nivel energie ${s.fuel}%`, `Group: ${size} people · Mix ${s.groupMix > 60 ? "heterogeneous" : "homogeneous"} · Energy ${s.energy} · Fuel ${s.fuel}%`));
  c.push(L(`Timp: ${s.timeBox > 65 ? "Ambițios — taie un punct" : "Generos"} · Marjă ${s.liquidTime >= 0 ? `+${s.liquidTime}` : s.liquidTime} min · Spațiu sigur ${s.safeSpace} ${s.safeSpace < 50 && s.stakes > 60 ? "⚠️" : "✓"}`, `Time: ${s.timeBox > 65 ? "Ambitious — cut an item" : "Generous"} · Liquid ${s.liquidTime >= 0 ? `+${s.liquidTime}` : s.liquidTime} min · Safe ${s.safeSpace} ${s.safeSpace < 50 && s.stakes > 60 ? "⚠️" : "✓"}`));
  if (s.anonymity > 55) c.push(L("Anonimitate mare → pregătește un sondaj anonim / post-it anonim", "High anonymity → prepare an anonymous poll / anonymous post-its"));
  c.push(L("Închidere obligatorie (5 min): Cine face ce până când? Scrie și fotografiază tabla.", "Mandatory closing (5 min): Who does what by when? Write it down and photograph the board."));
  return c;
}
function methodsM(s: ManagerState, L: Tr): { name: string; why: string; when: string }[] {
  const m: { name: string; why: string; when: string }[] = [];
  if (s.purpose === "consultare" || s.purpose === "cocreare") m.push({ name: "1-2-4-All", why: L("Toți vorbesc, fără dominare", "Everyone speaks, no domination"), when: L("Start co-creare", "Co-creation kick-off") });
  if (s.purpose === "decizie") m.push({ name: "DACI / RAPID", why: L("Clarifică cine decide", "Clarifies who decides"), when: L("Înainte de discuție", "Before the discussion") });
  if (s.purpose === "decizie" && s.groupSize !== "small") m.push({ name: "Dot Voting", why: L("Prioritizezi rapid", "Prioritise fast"), when: L("Înainte de decizie", "Before the decision") });
  if (s.stakes > 60) m.push({ name: "Silent Brainstorm", why: L("Scoate ierarhia", "Removes hierarchy"), when: L("Subiect sensibil", "Sensitive topic") });
  if (s.energy === "low") m.push({ name: L("Check-in 1 cuvânt", "One-word check-in"), why: L("Ridică energia", "Lifts the energy"), when: L("Primele 3 min", "First 3 min") });
  if (m.length === 0) m.push({ name: "Timebox + Round Robin", why: L("Simplu și eficient", "Simple and effective"), when: L("Standard", "Default") });
  return m.slice(0, 3);
}

// ─── ATOMS ──────────────────────────────────────────────────
function ButtonGroup({ value, options, onChange }: { value: string; options: { v: string; label: string }[]; onChange: (v: string) => void }) {
  const tr = useTr();
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)} className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold tracking-wide border transition-all ${value === o.v ? "bg-mm text-mm-ink border-mm shadow-[0_0_10px_var(--glow-mm)]" : "bg-canvas text-muted border-line hover:border-line-hover hover:text-fg"}`}>{tr(o.label)}</button>
      ))}
    </div>
  );
}
function HSlider({ label, low, high, value, onChange, accent }: { label?: string; low: string; high: string; value: number; onChange: (n: number) => void; accent?: string }) {
  const tr = useTr();
  return (
    <div className="space-y-1.5">
      {label && <div className="text-[10px] tracking-[0.08em] font-bold text-muted">{label}</div>}
      <div className="relative h-1.5 bg-canvas rounded-full border border-line-soft">
        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${value}%`, background: accent || "linear-gradient(90deg,var(--mm),var(--mm-2))" }} />
        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white border-2 border-mm rounded-full shadow-md" style={{ left: `calc(${value}% - 7px)` }} />
        <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0" />
      </div>
      <div className="flex justify-between text-[10px] tracking-wide">
        <span className={value < 35 ? "text-mm font-bold" : "text-muted"}>{tr(low)}</span>
        <span className={value > 65 ? "text-mm font-bold" : "text-muted"}>{tr(high)}</span>
      </div>
    </div>
  );
}
function Module({ title, children, pro, infoKey, onInfo }: { title: string; children: React.ReactNode; pro?: boolean; infoKey?: string; onInfo?: (k: string) => void }) {
  return (
    <div className={`rounded-xl border p-3 space-y-3 ${pro ? "bg-tint-mm2 border-mm/30" : "bg-panel-2 border-line"}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold tracking-[0.08em] text-fg flex items-center gap-1.5 flex-1 min-w-0">{title}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          {infoKey && INFO_M[infoKey] && <InfoButton onClick={() => onInfo?.(infoKey)} />}
          <div className={`w-1.5 h-1.5 rounded-full ${pro ? "bg-mm" : "bg-line"}`} />
        </div>
      </div>
      {children}
    </div>
  );
}
function InfoModal({ infoKey, onClose }: { infoKey: string | null; onClose: () => void }) {
  const { t, lang } = useLang();
  if (!infoKey || !INFO_M[infoKey]) return null;
  const d = (lang === "en" && INFO_M_EN[infoKey]) || INFO_M[infoKey];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-panel border border-line rounded-2xl max-w-[520px] w-full p-6 shadow-2xl max-h-[85vh] overflow-auto">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-panel-2 border border-line flex items-center justify-center text-muted hover:text-white">✕</button>
        <div className="text-[11px] font-black tracking-[0.12em] text-mm mb-1">{t.guideLabel} MANAGER</div>
        <h3 className="text-lg font-black leading-tight pr-6">{d.title}</h3>
        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <div><span className="font-bold text-mm">{t.what}</span> <span className="text-fg-soft">{d.what}</span></div>
          <div><span className="font-bold text-mm">{t.why}</span> <span className="text-fg-soft">{d.why}</span></div>
          <div><span className="font-bold text-mm">{t.how}</span> <span className="text-fg-soft">{d.how}</span></div>
          <div className="bg-mm/10 border border-mm/20 rounded-lg p-2.5 text-xs"><span className="font-bold text-mm">💡 {t.tip}</span> <span className="text-fg">{d.tip}</span></div>
        </div>
        <button onClick={onClose} className="mt-4 w-full py-2.5 rounded-lg bg-mm text-mm-ink font-black text-sm">{t.gotIt}</button>
      </div>
    </div>
  );
}

// ─── PAGE ───────────────────────────────────────────────────
export default function MeetingMixer() {
  const { t, lang } = useLang();
  const L = useL();
  const tr = useTr();
  const val = useVal();
  const [state, setState] = useState<ManagerState>(DEFAULT_M);
  const [showCheck, setShowCheck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [now, setNow] = useState("");
  const [infoKey, setInfoKey] = useState<string | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" })), 1000);
    setNow(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }));
    return () => clearInterval(t);
  }, []);
  const diagnostics = useMemo(() => analyzeM(state, L), [state, L]);
  const checks = useMemo(() => checklistM(state, L, val), [state, L, val]);
  const methods = useMemo(() => methodsM(state, L), [state, L]);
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
    const playbook = getManagerPlaybook(state, lang);
    const personalTips = getPersonalTips(state, true, lang);
    const title = state.title || t.newMeeting;
    const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const locale = lang === "en" ? "en-GB" : "ro-RO";
    const w = window.open("", "_blank");
    if (!w) return;
    const bodyHtml = `
      <h2>${L("SETĂRI", "SETTINGS")}</h2>
      <div class="grid">
        <div class="box"><h3>${L("INTENȚIA", "INTENT")}</h3><div class="row"><span>${L("Scop", "Purpose")}</span><b>${val(state.purpose)}</b></div><div class="row"><span>${L("Rezultat", "Output")}</span><b>${val(state.output)}</b></div><div class="row"><span>${L("Miza", "Stakes")}</span><b>${state.stakes}</b></div></div>
        <div class="box"><h3>${L("PREZENȚA TA", "YOUR PRESENCE")}</h3><div class="row"><span>${L("Rol", "Role")}</span><b>${val(state.leaderRole)}</b></div><div class="row"><span>${L("Ascultare", "Listening")}</span><b>${val(state.listening)}</b></div><div class="row"><span>Status</span><b>${state.status}</b></div></div>
        <div class="box"><h3>${L("DESIGN CONVERSAȚIE", "CONVERSATION DESIGN")}</h3><div class="row"><span>${L("Structură", "Structure")}</span><b>${state.structure}</b></div><div class="row"><span>Format</span><b>${val(state.format)}</b></div><div class="row"><span>${L("Întrebări", "Questions")}</span><b>${val(state.questionType)}</b></div></div>
        <div class="box"><h3>${L("DINAMICA ECHIPEI", "TEAM DYNAMICS")}</h3><div class="row"><span>${L("Grup", "Group")}</span><b>${({ small: "3-5", medium: "6-9", large: "10+" } as Record<string, string>)[state.groupSize]} · ${val(state.energy)}</b></div><div class="row"><span>Mix</span><b>${state.groupMix}</b></div><div class="row"><span>${L("Timp", "Time")}</span><b>${state.timeBox}</b></div><div class="row"><span>${tr("Safe/Fuel")}</span><b>${state.safeSpace}/${state.fuel}</b></div></div>
      </div>
      <h2>${L("DIAGNOSTIC", "DIAGNOSTIC")}</h2>${diagnostics.map(d=>`<div class="${d.type}"><b>${d.title}</b><br>${d.detail}${d.fix?`<br><i>→ ${d.fix}</i>`:""}</div>`).join("")}
      <h2>${L("GHID PRACTIC — 3 activități pentru ședința ta", "PLAYBOOK — 3 activities for your meeting")}</h2>
      <div class="lead">${L(`Selectate pentru scopul: ${val(state.purpose)}, grup de ${({ small: "3-5", medium: "6-9", large: "10+" } as Record<string, string>)[state.groupSize]} persoane, energie ${val(state.energy)}. Timp total ~${playbook.reduce((a,b)=>a+parseInt(b.time),0)} min.`, `Picked for purpose ${state.purpose}, group ${state.groupSize}, energy ${state.energy}. Total time ~${playbook.reduce((a,b)=>a+parseInt(b.time),0)} min.`)}</div>
      ${playbook.map(a=>`
        <div class="activity">
          <h3>${a.name} <span class="chip">${a.tag}</span></h3>
          <div class="meta"><b>${L("Când", "When")}:</b> ${a.when} · <b>${L("Timp", "Time")}:</b> ${a.time} · <b>${L("Grup", "Group")}:</b> ${a.group} · <b>${L("Materiale", "Materials")}:</b> ${a.materials}</div>
          <ol class="steps">${a.steps.map(s=>`<li>${s}</li>`).join("")}</ol>
          <div class="ftip"><b>💡 ${L("Sfat pentru manager", "Manager tip")}:</b> ${a.facilitationTip}</div>
        </div>
      `).join("")}
      ${personalTips.length?`<h3>${L("Sfaturi personalizate", "Personal tips")}</h3><div class="tipbox"><ul>${personalTips.map(t=>`<li>${t}</li>`).join("")}</ul></div>`:""}
      <h2>${L("VERIFICARE DE 2 MINUTE ÎNAINTE DE ȘEDINȚĂ", "2-MIN CHECKLIST BEFORE THE MEETING")}</h2><ul>${checks.map(c=>`<li>${c}</li>`).join("")}</ul>
      <div class="footer">
        ${L(
          `<b>Cum folosești ghidul:</b> 1) Alege 1 activitate de deschidere + 1 de lucru + 1 de închidere. 2) Anunță scopul și rezultatul pe tablă de la început. 3) Închide mereu cu "Cine face ce până când?" și fotografiază.<br><br><b>Resurse lunare pentru manageri?</b> Abonează-te la newsletter — primești ghiduri practice noi + șabloane.`,
          `<b>How to use the playbook:</b> 1) Pick 1 opening + 1 working + 1 closing activity. 2) Put the purpose and output on the board from the start. 3) Always close with "Who does what by when?" and take a photo.<br><br><b>Monthly resources for managers?</b> Subscribe to the newsletter — new playbooks + templates.`
        )}
      </div>
    `;
    const html = buildPdfHtml({
      lang, title: esc(title), product: "Meeting Mixer",
      kicker: L("designul ședinței tale", "your meeting design"),
      meta: `${new Date().toLocaleString(locale)} · ${L("Pentru manageri și lideri · Ghid practic personalizat", "For managers & leaders · Personalised playbook")}`,
      body: bodyHtml, campaign: "pdf-manager",
    });
    printPdfWindow(w, html);
  };
  const exportPDF = () => setShowEmailModal(true);

  return (
    <div className="flex-1 flex flex-col">
      <InfoModal infoKey={infoKey} onClose={() => setInfoKey(null)} />
      <EmailCaptureModal open={showEmailModal} onClose={() => setShowEmailModal(false)} onSuccess={() => { setShowEmailModal(false); generatePdf(); }} source="manager" />
      {/* HEADER */}
      <header className="sticky top-0 z-40 backdrop-blur bg-canvas/90 border-b border-line-soft">
        {/* phones: one 52px row */}
        <div className="md:hidden h-[52px] px-3 flex items-center gap-2">
          <Logo className="w-8 h-8 text-fg shrink-0" />
          <span className="font-extrabold tracking-[-0.02em] text-[16px] leading-none">{t.shortName}</span>
          <div className="ml-auto flex rounded-lg overflow-hidden border border-line bg-panel p-0.5">
            <Link href="/" className="px-2.5 py-1.5 rounded-md text-xs font-bold text-muted">FM</Link>
            <span className="px-2.5 py-1.5 rounded-md text-xs font-black bg-mm text-mm-ink">MM</span>
          </div>
          <button onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label={t.moreOptions} className="w-10 h-10 rounded-lg border border-line bg-panel text-lg font-black leading-none">⋯</button>
        </div>
        {/* desktop */}
        <div className="hidden md:block">
        <div className="max-w-[1480px] mx-auto px-4 py-3 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo className="w-10 h-10 text-fg shrink-0" />
            <div>
              <div className="font-extrabold tracking-[-0.02em] leading-none text-[17px]">Meeting Mixer <span className="text-[10px] px-1.5 py-0.5 rounded bg-mm text-mm-ink font-black tracking-wider ml-1">{L("PENTRU MANAGERI", "FOR MANAGERS")}</span></div>
              <div className="text-[11px] text-muted tracking-wide mt-0.5">{t.byline} · {L("Pregătește ședințe care nu fură timpul — 4 cadrane, 5 minute", "Prepare meetings that don't steal time — 4 quadrants, 5 minutes")}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex rounded-lg overflow-hidden border border-line bg-panel p-0.5 mr-2">
              <Link href="/" className="px-3 py-1.5 rounded-md text-xs font-bold text-muted hover:text-white">Facilitation Mixer</Link>
              <span className="px-3 py-1.5 rounded-md text-xs font-black bg-mm text-mm-ink">Meeting Mixer</span>
            </nav>
            <select onChange={(e)=>{ if(e.target.value) applyPreset(e.target.value); e.target.value="";}} defaultValue="" className="bg-panel border border-line rounded-lg px-2.5 py-2 text-sm text-muted">
              <option value="" disabled>{t.presetsSelect}</option>
              {Object.entries(PRESETS_M).map(([k,p])=><option key={k} value={k}>{L(p.label, p.labelEn)}</option>)}
            </select>
            <button onClick={save} className="px-3.5 py-2 rounded-lg bg-panel border border-line text-sm font-semibold hover:border-line-hover">{t.save} {savedAt && <span className="text-mm-2">· {savedAt}</span>}</button>
            <button onClick={exportPDF} className="px-4 py-2 rounded-lg bg-mm text-mm-ink text-sm font-black hover:bg-mm-hover shadow-[0_0_12px_var(--glow-mm)]">{t.exportPdf}</button>
            <LangSwitch />
            <ThemeToggle />
          </div>
        </div>
        <div className="max-w-[1480px] mx-auto px-4 pb-2 flex gap-2 text-[11px] text-muted flex-wrap">
          <span className="hidden md:inline">{t.presets}:</span>
          {Object.entries(PRESETS_M).map(([k,p])=><button key={k} onClick={()=>applyPreset(k)} className="px-2 py-1 rounded-full bg-panel border border-line hover:border-mm/50 hover:text-white text-[11px]">{L(p.label, p.labelEn)}</button>)}
          <span className="ml-auto hidden lg:inline">{L("💡 5 min de pregătire salvează 30 min de ședință.", "💡 5 min of prep saves 30 min of meeting.")}</span>
        </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)}>
        <div>
          <MenuLabel>{t.menuMode}</MenuLabel>
          <nav className="flex rounded-lg overflow-hidden border border-line bg-canvas p-0.5">
            <Link href="/" className="flex-1 text-center px-3 py-2 rounded-md text-xs font-bold text-muted">Facilitation Mixer</Link>
            <span className="flex-1 text-center px-3 py-2 rounded-md text-xs font-black bg-mm text-mm-ink">Meeting Mixer</span>
          </nav>
        </div>
        <div>
          <MenuLabel>{t.presets}</MenuLabel>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(PRESETS_M).map(([k,p])=><button key={k} onClick={()=>{ applyPreset(k); setMenuOpen(false); }} className="px-2.5 py-1.5 rounded-full bg-canvas border border-line text-[11px]">{L(p.label, p.labelEn)}</button>)}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <LangSwitch />
          <ThemeToggle className="flex-1" />
        </div>
      </MobileMenu>
      <MobileActionBar>
        <button onClick={save} className="flex-1 py-2.5 rounded-full border border-line-hover text-sm font-bold">{t.save} {savedAt && <span className="text-mm-2">· {savedAt}</span>}</button>
        <button onClick={exportPDF} className="flex-[1.4] py-2.5 rounded-full bg-mm text-mm-ink text-sm font-black">{t.exportPdf}</button>
      </MobileActionBar>

      {/* MONITOR SIMPLU */}
      <div className="max-w-[1480px] mx-auto w-full px-4 pt-3">
        <div className="rounded-xl border border-mm/20 bg-gradient-to-r from-monitor-from to-panel p-3">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-[0.12em] text-mm"><span className="live-dot" aria-hidden="true" />{L("MONITOR ÎN DIRECT", "MONITOR LIVE")}</span>
            <span className="text-[11px] text-muted hidden sm:inline">{L("verifică în timpul ședinței", "check during the meeting")}</span>
            <span className="ml-auto text-[11px] font-mono bg-black/40 border border-white/10 rounded px-2 py-1">{now} · {tr("Liquid")} {state.liquidTime>0?`+${state.liquidTime}`:state.liquidTime} min</span>
            <div className="flex gap-1">
              <button onClick={()=>upd("liquidTime", Math.max(-60, state.liquidTime-5))} className="w-7 h-7 rounded bg-panel-2 border border-line text-mm font-bold">−5</button>
              <button onClick={()=>upd("liquidTime",0)} className="px-2 h-7 rounded bg-panel-2 border border-line text-xs text-muted">{tr("reset")}</button>
              <button onClick={()=>upd("liquidTime", Math.min(60, state.liquidTime+5))} className="w-7 h-7 rounded bg-mm text-mm-ink font-black">+5</button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-canvas rounded-lg border border-line-soft p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-muted flex items-center justify-between">{L("ENERGIA GRUPULUI", "FUEL — group energy")} <InfoButton size="sm" onClick={() => setInfoKey("Siguranță")} /></div>
              <HSlider low="low" high="high" value={state.fuel} onChange={(v)=>upd("fuel",v)} />
              <div className="text-[10px] text-muted">{state.fuel<35?L("Risc — ia pauză", "Risk — take a break"):state.fuel>70?L("Energie bună", "Good energy"):L("Mediu", "Medium")}</div>
            </div>
            <div className="bg-canvas rounded-lg border border-line-soft p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-muted flex items-center justify-between">{tr("SAFE SPACE")} <InfoButton size="sm" onClick={() => setInfoKey("Siguranță")} /></div>
              <HSlider low="low" high="high" value={state.safeSpace} onChange={(v)=>upd("safeSpace",v)} />
              {state.safeSpace<40 && state.stakes>60 && <div className="text-[10px] font-bold text-bad bg-bad/10 border border-bad/30 rounded px-1.5 py-1">{L("⚠️ Tăcere", "⚠️ Silence")}</div>}
            </div>
            <div className="bg-canvas rounded-lg border border-line-soft p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-muted">{L("CLARITATE", "CLARITY")}</div>
              <div className="font-mono text-lg font-black tracking-widest bg-black border border-mm/30 text-mm rounded px-3 py-1 text-center">{now}</div>
              <div className="text-[10px] text-muted text-center">{tr("Liquid")} {state.liquidTime>0?`+${state.liquidTime}`:state.liquidTime} min</div>
            </div>
            <div className="bg-canvas rounded-lg border border-line-soft p-2.5 space-y-1.5">
              <div className="text-[10px] font-bold tracking-wide text-muted">{L("ANONIMITATE", "ANONYMITY")}</div>
              <HSlider low={L("mică", "low")} high={L("mare", "high")} value={state.anonymity} onChange={(v)=>upd("anonymity",v)} />
              <div className="text-[10px] text-muted">{state.anonymity>60?L("Pregătește un sondaj anonim", "Prepare an anonymous poll"):L("Opțional", "Optional")}</div>
            </div>
          </div>
        </div>
      </div>

      {/* DIAGNOSTIC */}
      <div className="max-w-[1480px] mx-auto w-full px-4 pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className={`lg:col-span-8 rounded-xl border p-3 flex flex-wrap gap-2 items-center ${risks.length?"bg-tint-bad border-bad/40": warns.length?"bg-tint-warn border-warn/40":"bg-tint-good border-good/30"}`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${risks.length?"bg-bad":warns.length?"bg-warn":"bg-good"}`} />
            <span className="text-xs font-bold tracking-wide">{risks.length?`${risks.length} ${t.risks}`: warns.length?`${warns.length} ${t.warnings}`:t.coherent} · {diagnostics.length} {L(diagnostics.length === 1 ? "verificare" : "verificări", diagnostics.length === 1 ? "check" : "checks")}</span>
            <button onClick={()=>setShowCheck(!showCheck)} className="ml-auto text-xs font-bold px-3 py-1.5 rounded-lg bg-panel-2 border border-line hover:border-mm/50">{showCheck?t.hide:t.checklistMethods}</button>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-panel-2 border border-line p-3 flex items-center gap-3">
            <div className="text-[11px] leading-tight"><div className="font-bold tracking-wide">{L("METODE", "METHODS")}</div><div className="text-muted">{methods.map(m=>m.name).join(" · ")}</div></div>
            <div className="ml-auto text-[11px] px-2 py-1 rounded-full bg-mm text-mm-ink font-black">{methods.length}</div>
          </div>
        </div>
        {showCheck && (
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 rounded-xl bg-panel border border-line p-4 space-y-2">
              <div className="text-xs font-black tracking-[0.08em] text-mm">DIAGNOSTIC</div>
              {diagnostics.map((d,i)=><div key={i} className={`rounded-lg border p-3 text-sm ${d.type==="risk"?"bg-tint-bad-2 border-bad/30":d.type==="warn"?"bg-tint-warn-2 border-warn/30":"bg-tint-good border-good/20"}`}><div className="font-bold text-xs flex gap-2 items-center"><span className={`w-1.5 h-1.5 rounded-full ${d.type==="risk"?"bg-bad":d.type==="warn"?"bg-warn":"bg-good"}`} />{d.title}<span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-black/30 border border-white/10">{tr(d.type.toUpperCase())}</span></div><div className="text-xs text-muted mt-1">{d.detail}</div>{d.fix&&<div className="text-xs mt-1.5 font-semibold text-mm">→ {d.fix}</div>}</div>)}
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl bg-panel-2 border border-line p-4">
                <div className="text-xs font-black tracking-[0.08em]">{L("VERIFICARE 2 MIN", "2-MIN CHECKLIST")}</div>
                <ul className="mt-3 space-y-2">{checks.map((c,i)=><li key={i} className="flex gap-2 text-xs leading-relaxed"><input type="checkbox" className="mt-0.5 accent-mm" /><span className="text-fg-soft">{c}</span></li>)}</ul>
              </div>
              <div className="rounded-xl bg-panel border border-line p-4">
                <div className="text-xs font-black tracking-[0.08em]">{L("METODE", "METHODS")}</div>
                <div className="mt-3 grid gap-2">{methods.map(m=><div key={m.name} className="rounded-lg bg-canvas border border-line-soft p-2.5"><div className="text-xs font-bold">{m.name}</div><div className="text-[11px] text-muted">{m.why} · <span className="text-mm">{m.when}</span></div></div>)}</div>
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
            <div className="text-[11px] font-black tracking-[0.14em] text-mm border-b border-line-soft pb-2">{L("01 — INTENȚIA", "01 — INTENT")}</div>
            <Module title={L("Scopul ședinței", "Meeting purpose")} infoKey="Scopul ședinței" onInfo={setInfoKey}>
              <ButtonGroup value={state.purpose} onChange={(v)=>upd("purpose", v as Purpose)} options={[{v:"informare",label:L("INFORMARE", "INFORM")},{v:"consultare",label:L("CONSULTARE", "CONSULT")},{v:"decizie",label:L("DECIZIE", "DECIDE")},{v:"cocreare",label:L("CO-CREARE", "CO-CREATE")}]} />
              <div className="text-[11px] text-muted bg-canvas rounded-lg p-2 border border-line-soft">{state.purpose==="informare"?L("Dai info, ei ascultă", "You share info, they listen"):state.purpose==="consultare"?L("Ceri input, tu decizi", "You ask for input, you decide"):state.purpose==="decizie"?L("Grupul decide ACUM", "The group decides NOW"): L("Creați împreună, commitment comun", "You create together, shared commitment")}</div>
            </Module>
            <Module title={L("Rezultat așteptat", "Expected output")} infoKey="Rezultat așteptat" onInfo={setInfoKey}>
              <ButtonGroup value={state.output} onChange={(v)=>upd("output", v as Output)} options={[{v:"claritate",label:L("CLARITATE", "CLARITY")},{v:"optiuni",label:L("OPȚIUNI", "OPTIONS")},{v:"decizie",label:L("DECIZIE", "DECISION")},{v:"commitment",label:L("ANGAJAMENT", "COMMITMENT")}]} />
            </Module>
            <Module title={L("Miza", "Stakes")} infoKey="Miza" onInfo={setInfoKey}>
              <HSlider low={L("mică", "low")} high={L("mare", "high")} value={state.stakes} onChange={(v)=>upd("stakes",v)} />
              <div className="text-[11px] text-muted">{state.stakes>65?L("Miză mare — crește siguranța", "High stakes — raise safety"):state.stakes<35?L("Miză mică — poți fi mai liber", "Low stakes — you can be freer"):L("Miză medie", "Medium stakes")}</div>
            </Module>
          </div>

          {/* 02 PREZENȚA */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-mm border-b border-line-soft pb-2">{L("02 — PREZENȚA TA", "02 — YOUR PRESENCE")}</div>
            <Module title={L("Rolul meu", "My role")} infoKey="Rolul meu" onInfo={setInfoKey}>
              <ButtonGroup value={state.leaderRole} onChange={(v)=>upd("leaderRole", v as LeaderRole)} options={[{v:"decident",label:L("DECIDENT", "DECIDER")},{v:"facilitator",label:"FACILITATOR"},{v:"participant",label:"PARTICIPANT"},{v:"observator",label:L("OBSERVATOR", "OBSERVER")}]} />
              <div className="text-[11px] text-muted">{state.leaderRole==="decident"?L("Tu decizi după consultare", "You decide after consulting"):state.leaderRole==="facilitator"?L("Ții procesul, ei decid", "You hold the process, they decide"):state.leaderRole==="participant"?L("Contribui ca egal", "You contribute as an equal"):L("Doar asculți", "You only listen")}</div>
            </Module>
            <Module title={L("Cum ascult", "How I listen")} infoKey="Cum ascult" onInfo={setInfoKey}>
              <ButtonGroup value={state.listening} onChange={(v)=>upd("listening", v as ListeningM)} options={[{v:"solutie",label:L("SOLUȚIONEZ", "SOLVE")},{v:"inteleg",label:L("ÎNȚELEG", "UNDERSTAND")},{v:"explorez",label:L("EXPLOREZ", "EXPLORE")}]} />
            </Module>
            <Module title="Status" infoKey="Status" onInfo={setInfoKey}>
              <HSlider low={L("SCĂZUT — cald, aproape", "LOW — warm, close")} high={L("RIDICAT — ferm, spațiu", "HIGH — firm, space")} value={state.status} onChange={(v)=>upd("status",v)} />
            </Module>
          </div>

          {/* 03 DESIGN */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-mm border-b border-line-soft pb-2">{L("03 — DESIGN CONVERSAȚIE", "03 — CONVERSATION DESIGN")}</div>
            <Module title={L("Structura", "Structure")} infoKey="Structura" onInfo={setInfoKey}>
              <HSlider low={L("LIBER — grupul conduce", "FREE — the group leads")} high={L("STRICT — limită de timp", "STRICT — limită de timp")} value={state.structure} onChange={(v)=>upd("structure",v)} />
              <div className="text-[11px] text-center text-muted">{state.structure<35?L("Liber — co-creare", "Free — co-creation"):state.structure>65?L("Strict — decizie rapidă", "Strict — fast decision"):L("Ghidat — echilibrat", "Guided — balanced")}</div>
            </Module>
            <Module title="Format" infoKey="Format" onInfo={setInfoKey}>
              <ButtonGroup value={state.format} onChange={(v)=>upd("format", v as Format)} options={[{v:"discutie",label:L("DISCUȚIE", "DISCUSSION")},{v:"scris",label:L("SCRIS", "WRITTEN")},{v:"mix",label:"MIX"}]} />
              <div className="text-[11px] text-muted">{state.format==="discutie"?L("Doar vorbit — rapid", "Spoken only — fast"):state.format==="scris"?L("În liniște — bun pentru introvertiți", "În liniște — bun pentru introvertiți"):L("Scris 3 min → discuție — ideal", "3 min writing → discussion — ideal")}</div>
            </Module>
            <Module title={L("Întrebări", "Questions")} infoKey="Întrebări" onInfo={setInfoKey}>
              <ButtonGroup value={state.questionType} onChange={(v)=>upd("questionType", v as QType)} options={[{v:"closed",label:"CLOSED"},{v:"open",label:"OPEN"},{v:"kickass",label:"KICK-ASS"}]} />
              <div className="text-[11px] text-muted">{state.questionType==="closed"?L("Claritate (da/nu)", "Clarity (yes/no)"):state.questionType==="open"?L("Explorare", "Exploration"):L("Provocare — schimbă perspectiva", "Challenge — shifts perspective")}</div>
            </Module>
          </div>

          {/* 04 DINAMICA */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-mm border-b border-line-soft pb-2">{L("04 — DINAMICA ECHIPEI", "04 — TEAM DYNAMICS")}</div>
            <Module title={L("Cine e în cameră", "Who's in the room")} infoKey="Cine e în cameră" onInfo={setInfoKey}>
              <div className="text-[10px] font-bold text-muted">{L("MĂRIME", "SIZE")}</div>
              <ButtonGroup value={state.groupSize} onChange={(v)=>upd("groupSize", v as GroupSizeM)} options={[{v:"small",label:"3-5"},{v:"medium",label:"6-9"},{v:"large",label:"10+"}]} />
              <div className="pt-2"><HSlider low={L("OMOGEN — sigur", "HOMOGENEOUS — safe")} high={L("ETEROGEN — departe", "HETEROGENEOUS — far")} value={state.groupMix} onChange={(v)=>upd("groupMix",v)} /></div>
            </Module>
            <Module title={L("Energia", "Energy")} infoKey="Energia" onInfo={setInfoKey}>
              <ButtonGroup value={state.energy} onChange={(v)=>upd("energy", v as EnergyM)} options={[{v:"low",label:"LOW"},{v:"mid",label:"MID"},{v:"high",label:"HIGH"}]} />
            </Module>
            <Module title={L("Timp", "Time")} infoKey="Timp" onInfo={setInfoKey}>
              <HSlider low={L("GENEROS — profund", "GENEROUS — in depth")} high={L("AMBIȚIOS — multe puncte", "AMBITIOUS — many items")} value={state.timeBox} onChange={(v)=>upd("timeBox",v)} />
              <div className="text-[11px] text-muted text-center">{state.timeBox>65?L("Taie un punct acum", "Cut an item now"):state.timeBox<35?L("Poți adăuga reflecție", "You can add reflection"):L("Echilibrat", "Balanced")}</div>
            </Module>
            <Module title={L("Siguranță", "Safety")} infoKey="Siguranță" onInfo={setInfoKey}>
              <HSlider low="low" high="high" value={state.safeSpace} onChange={(v)=>upd("safeSpace",v)} />
              <HSlider low={L("anonimitate mică", "low anonymity")} high={L("mare", "high")} value={state.anonymity} onChange={(v)=>upd("anonymity",v)} />
            </Module>
          </div>
        </div>
      </main>

      <footer className="border-t border-line-soft mt-4 py-4">
        <div className="max-w-[1480px] mx-auto px-4 flex flex-wrap gap-3 items-center justify-between text-xs text-muted">
          <div>Meeting Mixer · {L("Pentru manageri & lideri", "For managers & leaders")} · <Link href="/" className="text-mm underline">← Facilitation Mixer PRO</Link></div>
          <SchoolFooter campaign="footer-manager" />
          <div className="hidden md:flex gap-2"><button onClick={exportPDF} className="px-3 py-1.5 rounded-lg bg-mm text-mm-ink font-bold">{t.exportPdf}</button><button onClick={save} className="px-3 py-1.5 rounded-lg bg-panel-2 border border-line font-semibold">{t.save}</button></div>
        </div>
      </footer>
    </div>
  );
}
