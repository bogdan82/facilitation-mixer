"use client";
import { useState, useEffect, useMemo } from "react";
import { EmailCaptureModal } from "@/components/EmailCaptureModal";
import { getFacilitationPlaybook, getPersonalTips } from "@/lib/playbook";

// ─── TYPES ──────────────────────────────────────────────────
type Listening = "internal" | "focused" | "global";
type Asking = "closed" | "open" | "kickass";
type Workspace = "online" | "mixed" | "offline";
type Participants = "inroom" | "mixed" | "outside";
type MusicMode = "relax" | "uplift" | "motivate";
type Parc = "plan" | "act" | "reflect" | "connect";
type ActivityGoal = "divergent" | "groan" | "convergent";
type Motivation = "lizard" | "monkey" | "me";
type GroupSize = "solo" | "pair" | "small" | "large";
type Energy = "low" | "mid" | "high";
type WaysSpeed = "slow" | "fast";
type WaysMode = "consensus" | "cocreation" | "diversity";

// ─── STATE ──────────────────────────────────────────────────
interface MixerState {
  // 01 presence
  relativeStatus: number;
  charismaCat: number;
  charismaDog: number;
  listening: Listening;
  asking: Asking;
  // PRO presence
  assertiveness: number;
  cooperativeness: number;
  interventionPublicPrivate: number;
  interventionIndividualGroup: number;
  taskInstruction: number; // 0 fuzzy ..100 precise
  focusOrder: number; // 0 1st order ..100 2nd order
  // 02 space
  workspace: Workspace;
  participants: Participants;
  // PRO space split
  workspaceParticipants: Workspace;
  workspaceFacilitator: Workspace;
  toolsMode: Workspace;
  privacy: number;
  ceiling: number;
  layout: number;
  flexibility: number;
  furniture: number;
  lighting: number;
  temp: number;
  ventilation: number;
  wallSpace: number;
  strangeness: number;
  penThickness: number;
  music: MusicMode;
  musicFamiliar: number;
  volume: number;
  // PRO online & tools
  digitalLiteracy: number;
  technicalRestrictions: number;
  collaborationSyncAsync: number; // 0 sync ..100 async
  camerasOn: boolean;
  micsOn: boolean;
  lookFeel: number; // 0 polished ..100 rough
  dedicatedPurpose: number; // 0 specific ..100 generic
  accessibility: number;
  paperSize: number;
  // 03 activity
  parc: Parc;
  activityGoal: ActivityGoal;
  actFamiliar1: number;
  actFamiliar2: number;
  bodyBrain: number;
  dynamicStatic: number;
  freedomControl: number;
  motivation: Motivation;
  activityPlayfulness: number;
  facilitationCycle: string;
  // 04 group
  groupSize: GroupSize;
  energy: Energy;
  waysSpeed: WaysSpeed;
  waysMode: WaysMode;
  groupMix: number;
  timeBox: number;
  contentDepth: number;
  extraIntro: number;
  qtyQuality: number;
  attachment: number;
  // MONITOR
  fuelFacilitator: number;
  fuelParticipants: number;
  safeSpace: number;
  stakes: number;
  harmony: number;
  productivity: number;
  progress: number;
  liquidTime: number; // -60 .. +60
  // PRO contract
  maturityLevel: number; // 0 culture ..100 moment
  intentionWorkPeople: number; // 0 work ..100 people
  sponsorInfluence: number;
  responsibilityGoal: number;
  responsibilityTime: number;
  responsibilityDocs: number;
  responsibilityDecision: number;
  responsibilityExpertise: number;
  responsibilityInclusion: number;
  inclusionPhysical: number;
  inclusionNeuro: number;
  inclusionSocial: number;
  anonymity: number;
  engagementPoints: { x: number; y: number; id: number }[];
}

const DEFAULT_STATE: MixerState = {
  relativeStatus: 35,
  charismaCat: 55,
  charismaDog: 60,
  listening: "focused",
  asking: "open",
  assertiveness: 50,
  cooperativeness: 70,
  interventionPublicPrivate: 40,
  interventionIndividualGroup: 50,
  taskInstruction: 55,
  focusOrder: 30,
  workspace: "offline",
  participants: "inroom",
  workspaceParticipants: "offline" as Workspace,
  workspaceFacilitator: "offline" as Workspace,
  toolsMode: "mixed" as Workspace,
  privacy: 70,
  ceiling: 50,
  layout: 30,
  flexibility: 65,
  furniture: 60,
  lighting: 70,
  temp: 50,
  ventilation: 60,
  wallSpace: 55,
  strangeness: 25,
  penThickness: 75,
  music: "relax",
  musicFamiliar: 40,
  volume: 55,
  digitalLiteracy: 60,
  technicalRestrictions: 30,
  collaborationSyncAsync: 20,
  camerasOn: true,
  micsOn: true,
  lookFeel: 40,
  dedicatedPurpose: 35,
  accessibility: 65,
  paperSize: 50,
  parc: "act",
  activityGoal: "divergent",
  actFamiliar1: 30,
  actFamiliar2: 40,
  bodyBrain: 35,
  dynamicStatic: 45,
  freedomControl: 30,
  motivation: "me",
  activityPlayfulness: 40,
  facilitationCycle: "start",
  groupSize: "small",
  energy: "mid",
  waysSpeed: "slow",
  waysMode: "cocreation",
  groupMix: 65,
  timeBox: 50,
  contentDepth: 55,
  extraIntro: 50,
  qtyQuality: 50,
  attachment: 40,
  fuelFacilitator: 70,
  fuelParticipants: 65,
  safeSpace: 60,
  stakes: 45,
  harmony: 55,
  productivity: 60,
  progress: 50,
  liquidTime: 0,
  maturityLevel: 60, // workshop/activity
  intentionWorkPeople: 50,
  sponsorInfluence: 30,
  responsibilityGoal: 50,
  responsibilityTime: 60,
  responsibilityDocs: 40,
  responsibilityDecision: 50,
  responsibilityExpertise: 30,
  responsibilityInclusion: 65,
  inclusionPhysical: 60,
  inclusionNeuro: 55,
  inclusionSocial: 60,
  anonymity: 40,
  engagementPoints: [
    { x: 30, y: 35, id: 1 },
    { x: 65, y: 25, id: 2 },
    { x: 45, y: 60, id: 3 },
    { x: 75, y: 55, id: 4 },
    { x: 20, y: 70, id: 5 },
  ],
};

const PRESETS: Record<string, { label: string; desc: string; state: Partial<MixerState> }> = {
  discovery: {
    label: "Discovery / Ideation",
    desc: "Divergență, energie medie",
    state: { activityGoal: "divergent", freedomControl: 25, bodyBrain: 40, dynamicStatic: 60, timeBox: 40, qtyQuality: 15, waysMode: "diversity", groupMix: 70, asking: "kickass", focusOrder: 25, fuelParticipants: 75, safeSpace: 70 },
  },
  decision: {
    label: "Decision Sprint",
    desc: "Convergență rapidă",
    state: { activityGoal: "convergent", freedomControl: 75, timeBox: 85, contentDepth: 70, qtyQuality: 80, waysMode: "consensus", waysSpeed: "fast", asking: "closed", assertiveness: 75, cooperativeness: 40 },
  },
  team: {
    label: "Team Building",
    desc: "Body, dinamic, heterogen",
    state: { bodyBrain: 75, dynamicStatic: 80, groupSize: "large", energy: "high", music: "uplift", groupMix: 75, motivation: "monkey", waysMode: "cocreation", fuelParticipants: 85, harmony: 70, activityPlayfulness: 80 },
  },
  retro: {
    label: "Retrospectivă",
    desc: "Reflect, safe, introvert",
    state: { parc: "reflect", activityGoal: "groan", listening: "global", extraIntro: 75, attachment: 65, privacy: 85, safeSpace: 80, stakes: 30, focusOrder: 70, anonymity: 65 },
  },
  training: {
    label: "Training / Skill",
    desc: "Plan + Act, depth",
    state: { parc: "plan", activityGoal: "convergent", freedomControl: 65, contentDepth: 80, bodyBrain: 50, asking: "open", timeBox: 55, taskInstruction: 75 },
  },
  hybrid: {
    label: "Hybrid Workshop PRO",
    desc: "Online + accesibil + contract",
    state: { workspace: "mixed", workspaceParticipants: "mixed", workspaceFacilitator: "mixed", toolsMode: "mixed", digitalLiteracy: 50, technicalRestrictions: 60, collaborationSyncAsync: 30, camerasOn: true, inclusionPhysical: 80, inclusionNeuro: 75, accessibility: 80, sponsorInfluence: 60 },
  },
};

// ─── DIAGNOSTICS ────────────────────────────────────────────
interface Diagnostic { type: "risk" | "warn" | "tip" | "check"; title: string; detail: string; fix?: string; }

function analyze(s: MixerState, isPro: boolean): Diagnostic[] {
  const d: Diagnostic[] = [];
  if (s.activityGoal === "groan" && s.timeBox > 60) d.push({ type: "risk", title: "Groan Zone + Timp ambițios = frustrare", detail: "Zona de disconfort cere timp generos. Cu time box ambițios grupul sare la soluții.", fix: "Fă time box mai generos (-20) sau 2 iterații cu pauză." });
  if (s.activityGoal === "groan" && s.groupMix > 70) d.push({ type: "warn", title: "Groan + Heterogen = tensiune", detail: "Diferențele amplifică groan-ul. Cere container puternic.", fix: "Privacy >70 + Freedom spre control 60+. Clarifică regula de dialog." });
  if (s.groupMix > 70 && s.waysMode === "consensus") d.push({ type: "risk", title: "Heterogen + Consens = blocaj", detail: "Eterogen rar ajunge la consens real rapid.", fix: "Mergi pe Co-creation sau Consent." });
  if (s.groupSize === "large" && s.freedomControl < 30) d.push({ type: "risk", title: "Grup mare + Libertate mare = haos", detail: "9+ cu libertate maximă = 2-3 voci domină.", fix: "1-2-4-All sau World Café. Freedom → 45-60." });
  if (s.energy === "low" && s.dynamicStatic < 25 && s.bodyBrain < 30) d.push({ type: "warn", title: "Energie low + Static + Brain = somn", detail: "Combinație pentru telefoane pe masă.", fix: "Energizer 3 min sau Dynamic →60. Muzică Uplift." });
  if (s.energy === "high" && s.freedomControl > 75) d.push({ type: "warn", title: "Energie high + Control mare = frustrare", detail: "Grup energic ținut în lesă = rebeliune.", fix: "Dă libertate sau canalizează în format dinamic." });
  if (s.workspace !== "offline" && s.bodyBrain > 60) d.push({ type: "warn", title: "Online + Body = deconectare", detail: "Mișcarea merge slab pe Zoom.", fix: "Body→Brain sau breakout cu cameră pornită." });
  if (s.extraIntro > 70 && s.groupSize === "large") d.push({ type: "tip", title: "Introvertiți + Grup mare = scris", detail: "Introvertiții au nevoie de timp individual.", fix: "1-2-4-All scris, Silent Brainstorm." });
  if (s.timeBox > 75 && s.contentDepth > 70) d.push({ type: "risk", title: "Timp ambițios + Depth = superficial", detail: "Nu poți face depth pe repede-înainte.", fix: "Taie 1 subiect sau fă time box generos." });
  if (s.relativeStatus > 75 && s.listening === "internal") d.push({ type: "warn", title: "Status mare + Listening intern = închidere", detail: "Grupul nu se deschide.", fix: "Coboară status, mută pe Global." });
  if (s.asking === "closed" && s.activityGoal === "divergent") d.push({ type: "tip", title: "Divergență cu întrebări închise = idei puține", detail: "Întrebările închise converg.", fix: "Mută pe Kick-ass: 'Ce ar fi dacă...?'" });
  if (s.motivation === "lizard" && s.privacy < 40) d.push({ type: "check", title: "Siguranță (Lizard) cere privacy", detail: "Spațiu public sabotează.", fix: "Privacy >70, acorduri confidențialitate." });
  if (s.volume > 70 && s.extraIntro > 60) d.push({ type: "tip", title: "Volum mare deranjează introvertiții", detail: "Muzica tare = retragere.", fix: "Volum 30-45 la reflecție." });
  if (s.parc === "reflect" && s.waysSpeed === "fast") d.push({ type: "warn", title: "Reflect + Fast = fals", detail: "Reflecția cere slow.", fix: "Ways pe Slow + timp de scris." });

  // PRO checks
  if (isPro) {
    if (s.fuelFacilitator < 30) d.push({ type: "risk", title: "FUEL facilitator low — risc burnout în livrare", detail: `Fuel la ${s.fuelFacilitator}%. Tu ești prima resursă a grupului.`, fix: "Pune pauză, co-facilitare, sau taie o secțiune. Liquid time +15." });
    if (s.fuelParticipants < 35) d.push({ type: "warn", title: "FUEL participanți low", detail: "Grup obosit — calitatea scade indiferent de design.", fix: "Energizer, pauză reală, sau mută pe Co-creation lejer." });
    if (s.safeSpace < 40 && s.stakes > 65) d.push({ type: "risk", title: "Safe Space low + Stakes high = tăcere", detail: "Oamenii nu riscă idei când miza e mare și siguranța mică.", fix: "Crește Safe Space: check-in, reguli, anonimitate. Sau scade Stakes: împarte decizia." });
    if (s.stakes > 75 && s.anonymity < 30) d.push({ type: "tip", title: "Miză mare? Adaugă anonimitate", detail: "Feedback-ul sincer are nevoie de anonimitate când miza e mare.", fix: "Anonymity →60: post-it anonim, poll anonim, silent writing." });
    if (s.technicalRestrictions > 65 && s.collaborationSyncAsync < 30) d.push({ type: "warn", title: "Restricții tehnice + Sync = blocaj hibrid", detail: "Sync cere tehnologie care să țină.", fix: "Mută parte din colaborare pe Async (Miro board pre-populat) sau simplifică tool-urile." });
    if (s.digitalLiteracy < 40 && s.toolsMode === "online") d.push({ type: "warn", title: "Literacy low + Tools digital = excluziune", detail: "O parte din grup rămâne pe dinafară.", fix: "Adaugă ghid 2 min, buddy system, sau variantă low-tech (hârtie + foto)." });
    if (!s.camerasOn && s.workspace !== "offline" && s.groupMix > 60) d.push({ type: "tip", title: "Camere off = pierzi semnalele nonverbale", detail: "Heterogen + camere stinse = ghicești starea.", fix: "Cere camere on la check-in/out sau folosește poll/emoji ca proxy." });
    if (s.assertiveness > 70 && s.cooperativeness < 30) d.push({ type: "warn", title: "Intervenție Competing — util rar, cost mare", detail: "Assertiv mare + cooperare mică = câștigi bătălia, pierzi încrederea.", fix: "Folosește doar la criză/decizie urgentă. Altminteri mută spre Collaborating." });
    if (s.assertiveness < 30 && s.cooperativeness < 30) d.push({ type: "warn", title: "Intervenție Avoiding — grupul simte lipsa", detail: "Eviti conflictul, dar grupul rămâne blocat.", fix: "Crește una din axe. Cel mai safe: Collaborating (ambele sus)." });
    if (s.taskInstruction < 30 && s.groupSize === "large" && s.freedomControl < 30) d.push({ type: "risk", title: "Instrucțiuni fuzzy + grup mare + libertate = haos", detail: "Fiecare înțelege altceva.", fix: "Fă instrucțiunea precisă sau împarte în grupuri mici cu brief clar." });
    if (s.sponsorInfluence > 65 && s.responsibilityDecision < 40) d.push({ type: "warn", title: "Sponsor influent + Decizie la facilitator = conflict de rol", detail: "Sponsorul trage sfori, tu ești tras la răspundere.", fix: "Clarifică contractul: DECISION → la participanți/sponsor, tu ții procesul." });
    if (s.inclusionNeuro < 40 && s.extraIntro < 30) d.push({ type: "tip", title: "Neurodiversitate low — risc design extravert", detail: "Design-ul favorizează extravertiții rapizi.", fix: "Adaugă timp de procesare, instrucțiuni scrise, opțiune anonimă." });
    if (s.liquidTime < -10) d.push({ type: "warn", title: `Liquid time ${s.liquidTime} min — ești în urmă`, detail: "Presiunea timpului va tăia din calitatea închiderii.", fix: "Taie o secțiune non-critică acum, păstrează Debrief-ul." });
    if (s.liquidTime > 15) d.push({ type: "tip", title: `Liquid time +${s.liquidTime} min — ai buffer`, detail: "Poți adânci reflecția sau adăuga un check-out.", fix: "Folosește buffer-ul pentru Now What concret." });
    if (s.maturityLevel < 35) d.push({ type: "check", title: "Maturitate Culture/Strategy — nu e doar un workshop", detail: "Lucrezi la nivel de cultură/strategie, nu doar activitate.", fix: "Asigură follow-up: sponsori, artefacte, ritualuri. Altfel efectul se evaporă." });
  }

  if (s.workspace !== "offline") d.push({ type: "check", title: "Check tehnic obligatoriu", detail: `Workspace ${s.workspace.toUpperCase()} — testează audio, breakout, Miro.`, fix: "15 min tech-check cu pilot." });
  if (s.ventilation < 40) d.push({ type: "check", title: "Ventilație slabă", detail: "CO2 mare = concentrare prăbușită.", fix: "Aerisește la fiecare pauză." });
  if (d.filter(x => x.type === "risk").length === 0) d.push({ type: "tip", title: "Design coerent ✅", detail: "Nicio incoerență majoră.", fix: "Rulează checklist-ul înainte de livrare." });
  return d;
}

function checklist(s: MixerState, isPro: boolean): string[] {
  const c: string[] = [];
  c.push(`Spațiu: Privacy ${s.privacy > 60 ? "privat ✓" : "public — asigură confidențialitate"}, Flex ${s.flexibility > 50 ? "flexibil" : "rigid — cere scaune mobile"}`);
  if (isPro) c.push(`Hibrid: Participants ${s.workspaceParticipants} · Facilitator ${s.workspaceFacilitator} · Tools ${s.toolsMode} ${s.camerasOn ? "· Camere ON" : "· Camere OFF — pregătește poll proxy"} · Wall space ${s.wallSpace > 60 ? "mult" : "limitat — adu coli mari"}`);
  c.push(`Logistică: Marker ${s.penThickness > 60 ? "gros" : "subțire — ia 6mm+"} · Muzică ${s.music} vol ${s.volume}% · Look & Feel ${isPro ? (s.lookFeel > 50 ? "rough (autentic)" : "polished") : ""}`);
  if (isPro) c.push(`Accesibilitate: ${s.accessibility} · Incluziune P${s.inclusionPhysical}/N${s.inclusionNeuro}/S${s.inclusionSocial} · Anonimitate ${s.anonymity > 50 ? "mare — pregătește post-it anonim" : "mică"}`);
  c.push(`Grup: ${s.groupSize} · Energie ${s.energy} · Mix ${s.groupMix > 60 ? "heterogen" : "omogen"} · Fuel tu ${s.fuelFacilitator}% / grup ${s.fuelParticipants}%`);
  if (isPro) c.push(`Safe Space ${s.safeSpace} · Stakes ${s.stakes} ${s.safeSpace < 50 && s.stakes > 60 ? "⚠️ RISC — crește siguranța!" : "✓"}`);
  c.push(`Timp: ${s.timeBox > 70 ? "Ambițios — taie 1 subiect" : "Echilibrat"} · Liquid ${s.liquidTime >= 0 ? `+${s.liquidTime} buffer` : `${s.liquidTime} în urmă`} · Depth ${s.contentDepth > 60 ? "depth" : "breadth"}`);
  if (isPro) c.push(`Contract: Sponsor influence ${s.sponsorInfluence} · Decizie ${s.responsibilityDecision > 60 ? "la sponsor/grup" : "la facilitator"} — clarificat?`);
  c.push(`Închidere: PARC pe ${s.parc.toUpperCase()} → pas concret Now What pentru fiecare`);
  return c;
}

function suggestMethods(s: MixerState): { name: string; why: string; when: string }[] {
  const m: { name: string; why: string; when: string }[] = [];
  if (s.activityGoal === "divergent") { m.push({ name: "1-2-4-All", why: "Divergență fără dominare", when: "Start idei" }); m.push({ name: "25/10 Crowd Sourcing", why: "Filtrează rapid", when: "După divergență" }); }
  if (s.activityGoal === "groan") { m.push({ name: "What / So What / Now What", why: "Structurează disconfortul", when: "În groan" }); m.push({ name: "TRIZ", why: "Sparge blocajul", when: "Blocaj 'nu se poate'" }); }
  if (s.activityGoal === "convergent") m.push({ name: "Dot Voting + 15% Solutions", why: "Convergență + acțiune", when: "Ultimele 30 min" });
  if (s.energy === "low") m.push({ name: "Impromptu Networking", why: "Energie fără cringe", when: "Primele 10 min" });
  if (s.bodyBrain > 60) m.push({ name: "Yes, And (Improv)", why: "Corp + creativitate", when: "Warm-up" });
  if (s.extraIntro > 60 || s.anonymity > 60) m.push({ name: "Silent Brainstorm + Conversation Café", why: "Voce introvertiților", when: "Idei sensibile" });
  if (s.groupMix > 65) m.push({ name: "Fishbowl", why: "Diversitate vizibilă", when: "Teme sensibile" });
  if (s.safeSpace < 50) m.push({ name: "Conversation Café / Circle Way", why: "Crește siguranța", when: "Subiecte cu miză" });
  if (m.length === 0) m.push({ name: "World Café", why: "Versatil", when: "Default safe" });
  return m.slice(0, 4);
}

// ─── INFO DATA ──────────────────────────────────────────────
const INFO_DATA: Record<string, { title: string; what: string; why: string; how: string; tip: string; example?: string }> = {
  "Relative Status": { title: "Relative Status — poziția ta în cameră", what: "Cât de sus/jos te poziționezi față de grup. High = puține cuvinte, ton jos, mișcare lentă, ocupi spațiu. Low = multe cuvinte, ton înalt, mișcare rapidă, lași spațiu.", why: "Status-ul controlează cine vorbește. High închide grupul (bun la criză/decizie), Low îl deschide (bun la co-creare).", how: "Începe MID. Dacă grupul e tăcut → coboară (mai cald, mai aproape). Dacă e haotic → urcă (mai lent, mai ferm).", tip: "Schimbă status-ul conștient în timpul sesiunii, nu rămâne blocat într-unul.", example: "Ex: La retro sensibilă → Low. La decizie cu deadline → High." },
  "Charisma Model": { title: "Charisma — Cat vs Dog", what: "Cat = credibilitate (competență, distanță respectuoasă). Dog = simpatie (căldură, apropiere). Charisma = ambele sus.", why: "Grupul te urmează dacă ești și credibil și simpatic. Doar Cat = rece. Doar Dog = drăguț dar nu convingător.", how: "Cat: postură dreaptă, date concrete, limbaj precis. Dog: zâmbet, umor, vulnerabilitate. Țintește cadranul verde (ambele >55).", tip: "Calibrează după miza: stakes mari → mai mult Cat. Nevoie de încredere → mai mult Dog." },
  "Intervention Strategies": { title: "Intervention Strategies — Thomas-Kilmann", what: "5 strategii pe 2 axe: Assertiveness (cât îți impui nevoile) vs Cooperativeness (cât ajuți grupul).", why: "Fiecare intervenție e o alegere strategică. Collaborating (ambele sus) e ideal, dar uneori trebuie Competing (criză) sau Avoiding (pauză).", how: "Mută punctul pe matrice. Collaborating = co-creezi. Competing = decizi tu. Accommodating = cedezi. Avoiding = amâni. Compromising = tai la jumătate.", tip: "Cel mai des greșit: Avoiding când grupul are nevoie de claritate. În groan zone → Collaborating.", example: "Conflict valori? → Collaborating. Deadline 10 min? → Competing." },
  "Listening": { title: "Listening — niveluri de ascultare", what: "Internal = asculți vocea ta (planul). Focused = asculți o persoană. Global = asculți sistemul (energia, dinamica).", why: "Facilitatorii rămân blocați pe Internal (urmăresc agenda) și pierd ce se întâmplă în cameră.", how: "Start Internal (pregătire), apoi Focused (1 la 1), apoi Global (citești sala). În MONITOR, FOCUS slider-ul îți arată unde ești.", tip: "Când simți că forțezi agenda → ești pe Internal. Mută pe Global: ce nu se spune?" },
  "Asking Questions": { title: "Asking Questions", what: "Closed = claritate, răspuns scurt. Open = explorare. Kick-ass = provoacă insight, schimbă perspectiva.", why: "Tipul întrebării determină tipul gândirii. Divergență cu întrebări închise = eșec.", how: "Divergent → Kick-ass ('Ce ar fi dacă am distruge tot și o luăm de la zero?'). Convergent → Closed ('Sunteți de acord cu X?').", tip: "Întrebarea kick-ass are tensiune productivă: nu e confortabilă, dar deschide." },
  "Task Instruction": { title: "Task Instruction — Fuzzy vs Precise", what: "Fuzzy = invită interpretare, creativitate. Precise = invită compliance, execuție.", why: "Instrucțiuni fuzzy pe grup mare = haos (fiecare înțelege altceva). Precise pe grup creativ = omoară ideile.", how: "Divergență + grup mic → Fuzzy ('Explorați cum vreți'). Convergență + grup mare → Precise ('În 7 min, scrieți 3 idei pe post-it galben').", tip: "Test: poți repeta instrucțiunea identic după 10 sec? Dacă nu, e fuzzy." },
  "Workspace": { title: "Workspace — unde ești", what: "Physical / Hybrid / Digital — pentru participanți, facilitator și tool-uri separat (PRO).", why: "Hibridul e noul normal. Dacă participanții sunt fizic dar tu ești online, dinamica se schimbă radical.", how: "Classic: alege unul. PRO: setează separat. Dacă oricare e Hybrid → bifează checklist tehnic + Online Space.", tip: "Regula de aur hibrid: dacă unul e remote, toți sunt remote (fiecare pe laptop propriu)." },
  "Physical Room Dynamics": { title: "Physical Room Dynamics", what: "8 parametri ai spațiului fizic: Privacy, Ceiling, Layout, Flexibility, Furniture, Light, Temp, Ventilation + Wall Space & Strangeness (PRO).", why: "Spațiul e al treilea facilitator. O sală rigidă cu tavan jos și lumină artificială obosește grupul înainte să începi.", how: "Privacy mare → subiecte sensibile. Light natural → energie. Flexibility mare → mută mesele în cerc. Strangeness mare → creativitate, dar poate inhiba.", tip: "Cu 30 min înainte: verifică Temp, Ventilație și Privacy. Cele 3 omoară cel mai des un workshop." },
  "Online Space": { title: "Online Space (PRO)", what: "Digital literacy, Technical restrictions, Sync/Async + Camere/Mics.", why: "Un grup cu literacy low + tool-uri digitale complexe = excluziune. Restricții mari + sync = blocaj.", how: "Literacy low → simplifică tool-ul sau fă tutorial 2 min. Sync = toată lumea live. Async = board pre-populat, fiecare lucrează când poate.", tip: "Hibrid reușit: 70% async pregătire + 30% sync decizie." },
  "Tools & Templates": { title: "Tools & Templates (PRO)", what: "Look & Feel, Specific/Generic, Accessibility, Pen, Paper size.", why: "Un template prea polished inhibă (oamenii nu vor să strice frumosul). Unul prea rough pare neprofesionist.", how: "Divergență → Rough, Generic, hârtie mare. Convergență → Polished, Specific, hârtie mică. Accessibility mereu >60.", tip: "Marker gros (We) = vizibil de la 3m, invită contribuție colectivă. Subțire (Me) = detaliu individual." },
  "Music": { title: "Music", what: "Relax / Uplift / Motivate + Familiaritate + Volum.", why: "Muzica setează energia mai rapid decât orice instrucțiune. Familiar = confort, Unfamiliar = curiozitate.", how: "Sosire & reflecție → Relax. Tranziție → Uplift. Energizer → Motivate. Introvertiți → volum 30-40.", tip: "Fără muzică la divergență profundă — distrage. Cu muzică la pauze și lucru individual." },
  "PARC Model": { title: "PARC Model", what: "Plan → Act → Reflect → Connect — ciclul de învățare experiențială.", why: "Majoritatea workshop-urilor rămân pe Plan+Act și sar Reflect (unde se întâmplă învățarea).", how: "Setează unde vrei greutatea. Discovery → Connect+Plan. Training → Act+Reflect. Retro → Reflect.", tip: "Întreabă la finalul fiecărui Act: 1 min Reflect — 'Ce observați?' — dublează retenția." },
  "Motivation Focus": { title: "Motivation — Lizard / Monkey / ME", what: "Lizard = siguranță (creier reptilian). Monkey = apartenență (limbic). ME = sens/autonomie (neocortex).", why: "Dacă lizard-ul nu se simte safe, monkey și ME nu se activează. Nu poți cere creativitate unui grup speriat.", how: "Start mereu pe Lizard (reguli, privacy, check-in). Apoi Monkey (conexiune). Apoi ME (provocare cu sens).", tip: "Semnal Lizard activ: liniște, brațe încrucișate, glume de evitare. Răspuns: crește Safe Space, scade Stakes." },
  "Work Dynamics": { title: "Work Dynamics", what: "Group Size (1 / 2 / 5-8 / 9+) + Energy (Low/Mid/High).", why: "Mărimea grupului determină metoda. 9+ cu libertate = haos. 2 cu control = sufocare.", how: "Solo → reflecție. Pair → siguranță. 5-8 → sweet spot co-creare. 9+ → structură puternică (World Café).", tip: "Energia nu e noroc — se designează. Low dimineața? Porneste cu Impromptu Networking, nu cu prezentare." },
  "Ways of Working": { title: "Ways of Working", what: "Slow & Safe ↔ Fast & Far + 3 moduri: Consensus / Co-creation / Diversity.", why: "Heterogen + Consensus = consens fals. Omogen + Diversity = pierdere de timp.", how: "Safe/Slow → Consensus (toți de acord). Fast/Far → Diversity (colectezi perspective, nu decizi). Co-creation = mix.", tip: "Întreabă grupul: 'Vreți să fiți safe sau să mergeți far?' — îi faci co-responsabili." },
  "Time + Content": { title: "Time + Content", what: "5 slider-e: Time Box, Breadth/Depth, Extra/Intro, Quantity/Quality, Attachment.", why: "Cel mai des conflict: timp ambițios + depth + quality = imposibil.", how: "Ambițios + Breadth + Quantity = sprint. Generos + Depth + Quality = deep dive. Introversion mare → timp de scris.", tip: "Regula 50/50: dacă pui timp ambițios, taie conținut la jumătate." },
  "Group Mix": { title: "Group Mix", what: "Homogenous ↔ Heterogenous. Safe/Slow vs Far/Fast.", why: "Omogen = rapid, safe, dar fără idei noi. Heterogen = idei multe, dar conflicte și nevoie de timp.", how: "Mix mare + timp scurt → structurează tare (1-2-4-All). Mix mic + timp lung → poți lăsa free flow.", tip: "Heterogenitatea nu e doar funcție — e și stil de gândire, cultură, senioritate." },
  "Freedom within Structure": { title: "Freedom within Structure", what: "Câtă libertate dai în structură: Freedom ↔ Control + 6 perechi Explore/Optimise.", why: "Libertatea fără structură = anxietate. Structura fără libertate = plictiseală.", how: "Start Freedom (explore, build on ideas) → apoi Control (optimise, stick to plan). Mută slider-ul în timpul sesiunii.", tip: "În MONITOR, liquid time negativ → mută spre Control ca să recuperezi." },
  "Activity Goal": { title: "Activity Goal", what: "Divergent (generezi) → Groan Zone (disconfort creativ) → Convergent (alegi).", why: "Groan Zone e unde se întâmplă magia — și unde majoritatea facilitatorilor sar prea repede la soluții.", how: "Divergent: cantitate > calitate. Groan: normalizează ('e normal să fie inconfortabil'). Convergent: criterii clare.", tip: "Nu sări groan-ul! Dacă grupul nu e inconfortabil 5-10 min, n-ați mers destul de departe." },
  "Facilitation Cycle": { title: "Facilitation Cycle", what: "Pre-brief → Start → Side-coach → End → Debrief.", why: "Majoritatea ratează Pre-brief (setarea) și Debrief (învățarea). Rămân doar Start/End.", how: "Pre-brief 1 min: 'Ce vom face și de ce'. Side-coach în timpul activității (șoaptă). Debrief cu What/So What/Now What.", tip: "Side-coach-ul e super-puterea: intervii fără să oprești grupul." },
  "Activity": { title: "Activity", what: "Method Familiaritate, Challenge (dificultate + familiaritate), Format Static/Dynamic + Playfulness (PRO).", why: "Unfamiliar + Difficult + Dynamic pe energie low = eșec garantat.", how: "Începe Familiar/Easy/Static → apoi crești treptat spre Unfamiliar/Difficult/Dynamic.", tip: "Playfulness nu e joacă — e permisiunea de a greși. Crește-l când stakes sunt mari." },
  "Activity Mode": { title: "Activity Mode", what: "Triunghi Verbal (Talking/Reading) — Kinesthetic (Moving/Doing) — Graphic (Drawing/Images).", why: "Toți favorizăm un mod. Dacă faci doar Verbal, pierzi kinestezicii și vizualii.", how: "Amestecă: 40% Verbal, 30% Graphic, 30% Kinesthetic. Hibrid → Graphic devine esențial.", tip: "Întreabă: 'Cum desenați asta?' — activezi alt creier." },
  "Maturity Model": { title: "Maturity Model", what: "Culture → Strategy → Project → Workshop → Activity → Moment.", why: "Un workshop nu schimbă cultura. Dacă lucrezi la nivel Culture, ai nevoie de follow-up luni, nu ore.", how: "Setează nivelul real. Culture/Strategy → planifică artefacte, ritualuri, sponsori. Activity/Moment → poți livra punctual.", tip: "Cel mai des supraevaluat: credem că facem Culture când de fapt facem Activity." },
  "Intention": { title: "Intention", what: "Focus on Work ↔ Focus on People.", why: "Workshop-urile eșuează când intentionul real (people) nu e aliniat cu cel declarat (work).", how: "Work = livrabil concret. People = relații, încredere. Ambele valide — dar alege conștient.", tip: "Întreabă sponsorul: 'Vreți un plan sau o echipă care are încredere să execute planul?'" },
  "Responsibility / Contract": { title: "Responsibility / Contract", what: "Cine e responsabil: Participant ↔ Facilitator pe 6 dimensiuni + Sponsor Influence.", why: "Conflictul facilitator-sponsor vine din contract neclar: cine decide ce.", how: "Înainte de eveniment, mută fiecare slider cu sponsorul. Goal/Time/Decision de obicei la Participanți. Inclusion mereu la Facilitator.", tip: "Dacă Sponsor Influence >60 și Decision e la Facilitator → conflict garantat. Mută Decision la Grup." },
  "Inclusion": { title: "Inclusion", what: "Physical / Neurodiversity / Social + Anonymity.", why: "Un design care ignoră incluziunea exclude tacit 20-30% din grup.", how: "Physical: acces sală, pauze. Neuro: timp de procesare, instrucțiuni scrise. Social: cine vorbește? Anonymity mare → post-it anonim, poll anonim.", tip: "Anonymity e super-puterea pentru miză mare: scoate ierarhia din cameră." },
  "Monitor": { title: "Monitor — ce urmărești live", what: "FUEL (tu/grup), Safe Space/Stakes, Harmony/Productivity/Progress, Clock + Liquid Time, Focus, Engagement Map.", why: "Facilitarea nu e despre plan — e despre a citi live ce se întâmplă și a ajusta.", how: "La fiecare 20 min: verifică Fuel. Dacă Safe low + Stakes high → intervino. Liquid negativ → taie o secțiune, păstrează Debrief.", tip: "Setează alarme mentale: 'La 45 min verific Fuel grup'." },
  "Engagement Map": { title: "Engagement Map", what: "Hartă 2x2: Engagement (sus) ↔ Disengagement (jos) pe verticală, Resistance (stânga) ↔ Support (dreapta) pe orizontală. Fiecare punct = un participant sau subgrup.", why: "Îți arată live unde e grupul: sus-dreapta = engaged & supportive (ideal), jos-stânga = disengaged & resistant (alarmă).", how: "Trage punctele pe hartă în timpul sesiunii. Cluster sus-dreapta → mergi mai departe. Puncte jos-stânga → oprește și adresează.", tip: "Nu eticheta oameni — mută puncte pentru subgrupuri ('cei 3 din colț par jos-stânga')." },
};

// ─── INFO MODAL ─────────────────────────────────────────────
function InfoModal({ infoKey, onClose }: { infoKey: string | null; onClose: () => void }) {
  if (!infoKey || !INFO_DATA[infoKey]) return null;
  const d = INFO_DATA[infoKey];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1a1d24] border border-[#2e3440] rounded-2xl max-w-[520px] w-full p-6 shadow-2xl max-h-[85vh] overflow-auto">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#232731] border border-[#2e3440] flex items-center justify-center text-[#8b92a8] hover:text-white">✕</button>
        <div className="text-[11px] font-black tracking-[0.12em] text-[#ff8c2a] mb-1">GHID</div>
        <h3 className="text-lg font-black leading-tight pr-6">{d.title}</h3>
        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <div><span className="font-bold text-[#ffd166]">Ce e:</span> <span className="text-[#cbd5e1]">{d.what}</span></div>
          <div><span className="font-bold text-[#ffd166]">De ce contează:</span> <span className="text-[#cbd5e1]">{d.why}</span></div>
          <div><span className="font-bold text-[#ffd166]">Cum alegi:</span> <span className="text-[#cbd5e1]">{d.how}</span></div>
          {d.example && <div className="bg-[#0f1115] border border-[#1e222b] rounded-lg p-2.5 text-xs text-[#8b92a8]">{d.example}</div>}
          <div className="bg-[#ff8c2a]/10 border border-[#ff8c2a]/20 rounded-lg p-2.5 text-xs"><span className="font-bold text-[#ff8c2a]">💡 Tip:</span> <span className="text-[#e8eaf0]">{d.tip}</span></div>
        </div>
        <button onClick={onClose} className="mt-4 w-full py-2.5 rounded-lg bg-[#ff8c2a] text-[#111] font-black text-sm">Am înțeles</button>
      </div>
    </div>
  );
}

// ─── ENGAGEMENT MAP ───────────────────────────────────────
function EngagementMap({ points, onChange }: { points: { x: number; y: number; id: number }[]; onChange: (pts: { x: number; y: number; id: number }[]) => void }) {
  const [dragId, setDragId] = useState<number | null>(null);
  const ref = useState(() => ({ current: null as HTMLDivElement | null }))[0];

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (dragId === null || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const clientX = "touches" in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = "touches" in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    onChange(points.map((p) => (p.id === dragId ? { ...p, x, y } : p)));
  };

  return (
    <div className="space-y-2">
      <div
        ref={(el) => { ref.current = el; }}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
        onMouseUp={() => setDragId(null)}
        onTouchEnd={() => setDragId(null)}
        onMouseLeave={() => setDragId(null)}
        className="relative w-full h-[160px] bg-[#0f1115] rounded-lg border border-[#1e222b] overflow-hidden select-none touch-none"
        onClick={(e) => {
          if (dragId !== null) return;
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          if (points.length < 10) onChange([...points, { x, y, id: Date.now() }]);
        }}
      >
        {/* quadrants */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          <div className="border-r border-b border-[#1e222b]/60 bg-[#22c55e]/5" />
          <div className="border-b border-[#1e222b]/60 bg-[#3b82f6]/5" />
          <div className="border-r border-[#1e222b]/60 bg-[#f59e0b]/5" />
          <div className="bg-[#ef4444]/5" />
        </div>
        {/* axes labels */}
        <div className="absolute -top-0 left-1/2 -translate-x-1/2 text-[8px] tracking-widest font-bold text-[#22c55e] bg-[#0f1115] px-1">ENGAGEMENT</div>
        <div className="absolute -bottom-0 left-1/2 -translate-x-1/2 text-[8px] tracking-widest font-bold text-[#8b92a8] bg-[#0f1115] px-1">DISENGAGEMENT</div>
        <div className="absolute top-1/2 -left-1 text-[8px] tracking-widest font-bold text-[#ef4444] -rotate-90 bg-[#0f1115] px-1">RESISTANCE</div>
        <div className="absolute top-1/2 -right-1 text-[8px] tracking-widest font-bold text-[#22c55e] rotate-90 bg-[#0f1115] px-1">SUPPORT</div>
        <div className="absolute top-1/2 left-0 right-0 h-px bg-[#2e3440]/50" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#2e3440]/50" />
        {/* points */}
        {points.map((p) => (
          <div
            key={p.id}
            onMouseDown={() => setDragId(p.id)}
            onTouchStart={() => setDragId(p.id)}
            className="absolute w-3.5 h-3.5 rounded-full border-2 border-white shadow-lg cursor-grab active:cursor-grabbing flex items-center justify-center text-[7px] font-black text-white"
            style={{ left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%, -50%)", background: p.x > 50 && p.y < 50 ? "#22c55e" : p.x < 50 && p.y > 50 ? "#ef4444" : p.x < 50 && p.y < 50 ? "#f59e0b" : "#3b82f6" }}
          >
            {p.id % 100}
          </div>
        ))}
        <div className="absolute bottom-1 right-1 text-[8px] text-[#8b92a8] bg-black/50 px-1 rounded">click = adaugă · drag = mută</div>
      </div>
      <div className="flex gap-1.5">
        <button onClick={() => onChange(points.slice(0, -1))} disabled={points.length === 0} className="flex-1 py-1 rounded bg-[#1a1d24] border border-[#2e3440] text-xs text-[#8b92a8] disabled:opacity-40">− scoate</button>
        <button onClick={() => onChange([])} className="flex-1 py-1 rounded bg-[#1a1d24] border border-[#2e3440] text-xs text-[#8b92a8]">resetează</button>
        <span className="text-[10px] text-[#8b92a8] flex items-center">{points.length} puncte</span>
      </div>
      <div className="text-[10px] leading-tight text-[#8b92a8] bg-[#0f1115] rounded p-1.5 border border-[#1e222b]">
        <span className="text-[#22c55e] font-bold">Sus-dreapta = ideal</span> (engaged + supportive). <span className="text-[#ef4444] font-bold">Jos-stânga = alarmă</span> (disengaged + resistant) → oprește și adresează.
      </div>
    </div>
  );
}

// ─── THOMAS-KILMANN MATRIX ────────────────────────────────
function ThomasMatrix({ assertiveness, cooperativeness, onChange }: { assertiveness: number; cooperativeness: number; onChange: (a: number, c: number) => void }) {
  const [dragging, setDragging] = useState(false);
  const ref = useState(() => ({ current: null as HTMLDivElement | null }))[0];
  const label = (() => {
    if (assertiveness > 60 && cooperativeness > 60) return "Collaborating ✓";
    if (assertiveness > 60 && cooperativeness < 40) return "Competing";
    if (assertiveness < 40 && cooperativeness > 60) return "Accommodating";
    if (assertiveness < 40 && cooperativeness < 40) return "Avoiding";
    return "Compromising";
  })();

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!dragging || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = "touches" in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const cy = "touches" in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    const a = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
    const c = Math.max(0, Math.min(100, (1 - (cy - rect.top) / rect.height) * 100));
    onChange(a, c);
  };

  return (
    <div className="space-y-2">
      <div
        ref={(el) => { ref.current = el; }}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
        onMouseUp={() => setDragging(false)}
        onTouchEnd={() => setDragging(false)}
        onMouseLeave={() => setDragging(false)}
        className="relative w-full h-[160px] bg-[#0f1115] rounded-lg border border-[#1e222b] overflow-hidden select-none touch-none"
      >
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
          <div className="border-r border-b border-[#1e222b] flex items-center justify-center text-[9px] font-bold tracking-wide text-[#ef4444]/70 bg-[#ef4444]/5">COMPETING</div>
          <div className="border-b border-[#1e222b] flex items-center justify-center text-[9px] font-bold tracking-wide text-[#22c55e]/80 bg-[#22c55e]/10">COLLABORATING</div>
          <div className="border-r border-[#1e222b] flex items-center justify-center text-[9px] font-bold tracking-wide text-[#8b92a8]/70">AVOIDING</div>
          <div className="flex items-center justify-center text-[9px] font-bold tracking-wide text-[#3b82f6]/70 bg-[#3b82f6]/5">ACCOMMODATING</div>
        </div>
        <div className="absolute top-1/2 left-0 right-0 h-px bg-[#2e3440]/60" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#2e3440]/60" />
        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-[#ff8c2a] rounded-full -translate-x-1/2 -translate-y-1/2 border border-white/50" />
        <div className="absolute text-[7px] font-bold text-[#8b92a8] left-1/2 -translate-x-1/2 top-1 text-center bg-black/40 px-1 rounded">COMPROMISING</div>
        <div
          onMouseDown={() => setDragging(true)}
          onTouchStart={() => setDragging(true)}
          className="absolute w-4 h-4 rounded-full bg-[#ffd166] border-2 border-white shadow-[0_0_10px_rgba(255,209,102,0.6)] cursor-grab active:cursor-grabbing z-10"
          style={{ left: `${assertiveness}%`, bottom: `${cooperativeness}%`, transform: "translate(-50%, 50%)" }}
        />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[8px] tracking-widest font-bold text-[#8b92a8] bg-[#0f1115] px-1">ASSERTIVENESS →</div>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 -rotate-90 text-[8px] tracking-widest font-bold text-[#8b92a8] bg-[#0f1115] px-1 origin-center">COOPERATIVENESS →</div>
      </div>
      <div className={`text-xs font-black text-center py-1 rounded border ${label.includes("Collaborating") ? "bg-[#22c55e] text-white border-[#22c55e]" : label === "Competing" ? "bg-[#ef4444] text-white border-[#ef4444]" : "bg-[#1a1d24] text-[#ffd166] border-[#2e3440]"}`}>{label}</div>
      <div className="grid grid-cols-2 gap-2">
        <HSlider low="low" high="high" value={assertiveness} onChange={(v) => onChange(v, cooperativeness)} />
        <HSlider low="low" high="high" value={cooperativeness} onChange={(v) => onChange(assertiveness, v)} />
      </div>
    </div>
  );
}

// ─── ATOMS ──────────────────────────────────────────────────
function ButtonGroup({ value, options, onChange }: { value: string; options: { v: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)} className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold tracking-wide border transition-all ${value === o.v ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a] shadow-[0_0_10px_rgba(255,140,42,0.4)]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440] hover:border-[#3a4152] hover:text-[#e8eaf0]"}`}>{o.label}</button>
      ))}
    </div>
  );
}
function HSlider({ label, low, high, value, onChange }: { label?: string; low: string; high: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="space-y-1.5">
      {label && <div className="text-[10px] tracking-[0.08em] font-bold text-[#8b92a8]">{label}</div>}
      <div className="relative h-1.5 bg-[#0f1115] rounded-full border border-[#1e222b]">
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#ff8c2a] to-[#ffd166] rounded-full" style={{ width: `${value}%` }} />
        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#ffd166] border-2 border-white rounded-full shadow-md" style={{ left: `calc(${value}% - 7px)` }} />
        <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0" />
      </div>
      <div className="flex justify-between text-[10px] tracking-wide">
        <span className={value < 35 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>{low}</span>
        <span className={value > 65 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>{high}</span>
      </div>
    </div>
  );
}
function VSliders({ items, onChange }: { items: { label: string; low: string; high: string; value: number; key: keyof MixerState }[]; onChange: (k: keyof MixerState, v: number) => void }) {
  return (
    <div className="flex gap-1 justify-between">
      {items.map((it) => (
        <div key={String(it.key)} className="flex flex-col items-center gap-1 flex-1">
          <span className="text-[8px] leading-none text-[#8b92a8] text-center h-6 flex items-center">{it.high}</span>
          <div className="relative w-[18px] h-[72px] bg-[#0f1115] rounded-full border border-[#1e222b] overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 bg-[#ff8c2a] rounded-full" style={{ height: `${it.value}%` }} />
            <div className="absolute left-1/2 -translate-x-1/2 w-[14px] h-[6px] bg-[#ffd166] border border-white rounded-sm shadow" style={{ bottom: `calc(${it.value}% - 3px)` }} />
            <input type="range" min={0} max={100} value={it.value} onChange={(e) => onChange(it.key, parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0" />
          </div>
          <span className="text-[8px] leading-none text-[#8b92a8] text-center">{it.low}</span>
          <span className="text-[8px] font-bold tracking-wide text-[#ffd166] text-center leading-none">{it.label}</span>
        </div>
      ))}
    </div>
  );
}
function Module({ title, children, accent, pro, infoKey, onInfo }: { title: string; children: React.ReactNode; accent?: boolean; pro?: boolean; infoKey?: string; onInfo?: (k: string) => void }) {
  return (
    <div className={`rounded-xl border p-3 space-y-3 ${accent ? "bg-[#1c1a16] border-[#ff8c2a]/30" : "bg-[#232731] border-[#2e3440]"} ${pro ? "ring-1 ring-[#ff8c2a]/20" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold tracking-[0.08em] text-[#e8eaf0] flex items-center gap-1.5 flex-1 min-w-0">{title} {pro && <span className="text-[8px] px-1 py-0.5 rounded bg-[#ff8c2a] text-[#111] font-black tracking-wider shrink-0">PRO</span>}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          {infoKey && INFO_DATA[infoKey] && (
            <button onClick={() => onInfo?.(infoKey)} className="w-5 h-5 rounded-full bg-[#0f1115] border border-[#2e3440] flex items-center justify-center text-[10px] font-black text-[#8b92a8] hover:text-[#ffd166] hover:border-[#ff8c2a]/50 transition" title="Ce înseamnă și cum alegi">?</button>
          )}
          <div className={`w-1.5 h-1.5 rounded-full ${accent ? "bg-[#ff8c2a] shadow-[0_0_6px_#ff8c2a]" : "bg-[#2e3440]"}`} />
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── MAIN ───────────────────────────────────────────────────
export default function FacilitationMixer() {
  const [isPro, setIsPro] = useState(true);
  const [state, setState] = useState<MixerState>(DEFAULT_STATE);
  const [name, setName] = useState("Design nou — 23.08.2026");
  const [showCheck, setShowCheck] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [now, setNow] = useState<string>("");
  const [infoKey, setInfoKey] = useState<string | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" })), 1000);
    setNow(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }));
    return () => clearInterval(t);
  }, []);

  const diagnostics = useMemo(() => analyze(state, isPro), [state, isPro]);
  const checks = useMemo(() => checklist(state, isPro), [state, isPro]);
  const methods = useMemo(() => suggestMethods(state), [state]);
  const risks = diagnostics.filter((d) => d.type === "risk");
  const warns = diagnostics.filter((d) => d.type === "warn");
  const tips = diagnostics.filter((d) => d.type === "tip");

  useEffect(() => {
    const raw = localStorage.getItem("facilitation-mixer-state");
    const rawName = localStorage.getItem("facilitation-mixer-name");
    const rawPro = localStorage.getItem("facilitation-mixer-pro");
    if (raw) try { setState({ ...DEFAULT_STATE, ...JSON.parse(raw) }); } catch {}
    if (rawName) setName(rawName);
    if (rawPro) setIsPro(rawPro === "true");
  }, []);
  const save = () => {
    localStorage.setItem("facilitation-mixer-state", JSON.stringify(state));
    localStorage.setItem("facilitation-mixer-name", name);
    localStorage.setItem("facilitation-mixer-pro", String(isPro));
    setSavedAt(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }));
    setTimeout(() => setSavedAt(null), 2000);
  };
  const reset = () => setState(DEFAULT_STATE);
  const applyPreset = (k: string) => { const p = PRESETS[k]; if (p) setState((s) => ({ ...s, ...p.state })); };
  const upd = <K extends keyof MixerState>(k: K, v: MixerState[K]) => setState((s) => ({ ...s, [k]: v }));

  const generatePdf = () => {
    const playbook = getFacilitationPlaybook(state);
    const personalTips = getPersonalTips(state, false);
    const w = window.open("", "_blank");
    if (!w) return;
    const html = `
      <html><head><title>${name}</title><style>
        body{font-family:system-ui,sans-serif;padding:28px;color:#111;max-width:900px;margin:auto;line-height:1.5}
        h1{font-size:22px;margin:0} h2{font-size:13px;letter-spacing:0.08em;color:#ff8c2a;margin-top:22px;border-bottom:1px solid #eee;padding-bottom:6px}
        h3{font-size:12px;margin:14px 0 6px;color:#333}
        .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}
        .box{border:1px solid #e5e7eb;border-radius:10px;padding:12px;background:#fafafa}
        .box h3{font-size:11px;letter-spacing:0.08em;margin:0 0 6px;color:#666}
        .row{display:flex;justify-content:space-between;font-size:11px;padding:2px 0;border-bottom:1px dashed #eee}
        .risk{border-left:3px solid #ef4444;padding:8px 12px;background:#fef2f2;border-radius:6px;margin:8px 0;font-size:11px}
        .warn{border-left:3px solid #f59e0b;padding:8px 12px;background:#fffbeb;border-radius:6px;margin:8px 0;font-size:11px}
        .tip{border-left:3px solid #22c55e;padding:8px 12px;background:#f0fdf4;border-radius:6px;margin:8px 0;font-size:11px}
        .activity{border:1px solid #e5e7eb;border-radius:10px;padding:14px;background:#fff;margin:10px 0;page-break-inside:avoid}
        .activity h3{margin:0 0 4px;color:#ff8c2a;font-size:13px}
        .activity .meta{font-size:10px;color:#666;margin-bottom:6px}
        .steps{margin:6px 0;padding-left:16px;font-size:11px}
        .steps li{margin:2px 0}
        .tipbox{background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:10px;margin:10px 0;font-size:11px}
        ul{font-size:11px;line-height:1.6}
        .footer{margin-top:24px;padding:12px;border:1px dashed #ff8c2a;border-radius:8px;background:#fff7ed;font-size:10px;color:#9a3412}
      </style></head><body>
        <h1>FACILITATION MIXER ${isPro ? "PRO 3.1" : "2.0"} — ${name}</h1>
        <div style="color:#666;font-size:11px">Generat ${new Date().toLocaleString("ro-RO")} · Inspirat de Facilitool ${isPro ? "3.1 PRO" : "2.0"} — Co-Creation School · CC BY 4.0 · Playbook personalizat inclus</div>

        <h2>MONITOR</h2>
        <div class="grid">
          <div class="box"><h3>ENERGIE & SIGURANȚĂ</h3>
            <div class="row"><span>Fuel facilitator</span><b>${state.fuelFacilitator}%</b></div>
            <div class="row"><span>Fuel participanți</span><b>${state.fuelParticipants}%</b></div>
            <div class="row"><span>Safe Space</span><b>${state.safeSpace}</b></div>
            <div class="row"><span>Stakes</span><b>${state.stakes}</b></div>
            <div class="row"><span>Liquid Time</span><b>${state.liquidTime > 0 ? "+" : ""}${state.liquidTime} min</b></div>
          </div>
          <div class="box"><h3>FOCUS & PROGRES</h3>
            <div class="row"><span>Focus order</span><b>${state.focusOrder < 40 ? "1st order (observație)" : "2nd order (interpretare)"}</b></div>
            <div class="row"><span>Harmony/Progress</span><b>${state.harmony}/${state.progress}</b></div>
            <div class="row"><span>Intervenție</span><b>Assert ${state.assertiveness} · Coop ${state.cooperativeness}</b></div>
            <div class="row"><span>Engagement Map</span><b>${state.engagementPoints.length} puncte</b></div>
          </div>
        </div>

        <h2>SETĂRI CONSOLĂ</h2>
        <div class="grid">
          <div class="box"><h3>01 PREZENȚĂ</h3>
            <div class="row"><span>Relative Status</span><b>${state.relativeStatus}</b></div>
            <div class="row"><span>Charisma Cat/Dog</span><b>${state.charismaCat}/${state.charismaDog}</b></div>
            <div class="row"><span>Listening/Asking</span><b>${state.listening}/${state.asking}</b></div>
            ${isPro ? `<div class="row"><span>Intervenție</span><b>${state.assertiveness}/${state.cooperativeness}</b></div><div class="row"><span>Task Instruction</span><b>${state.taskInstruction < 40 ? "Fuzzy" : "Precis"}</b></div>` : ""}
          </div>
          <div class="box"><h3>02 SPAȚIU</h3>
            <div class="row"><span>Workspace</span><b>${state.workspace}</b></div>
            ${isPro ? `<div class="row"><span>Hibrid P/F/T</span><b>${state.workspaceParticipants}/${state.workspaceFacilitator}/${state.toolsMode}</b></div><div class="row"><span>Online</span><b>Literacy ${state.digitalLiteracy} · Restr ${state.technicalRestrictions} · ${state.collaborationSyncAsync < 40 ? "Sync" : "Async"}</b></div>` : ""}
            <div class="row"><span>Space</span><b>Privacy ${state.privacy} · Light ${state.lighting > 50 ? "natural" : "artificial"}</b></div>
          </div>
          <div class="box"><h3>03 ACTIVITATE</h3>
            <div class="row"><span>PARC/Goal</span><b>${state.parc}/${state.activityGoal}</b></div>
            <div class="row"><span>Freedom↔Control</span><b>${state.freedomControl}</b></div>
            <div class="row"><span>Body/Brain/Dynamic</span><b>${state.bodyBrain}/${state.dynamicStatic}</b></div>
          </div>
          <div class="box"><h3>04 GRUP & CONTRACT</h3>
            <div class="row"><span>Group</span><b>${state.groupSize} · ${state.energy} · Mix ${state.groupMix}</b></div>
            <div class="row"><span>Time/Content</span><b>Box ${state.timeBox} · Depth ${state.contentDepth}</b></div>
            ${isPro ? `<div class="row"><span>Incluziune P/N/S</span><b>${state.inclusionPhysical}/${state.inclusionNeuro}/${state.inclusionSocial} · Anon ${state.anonymity}</b></div>` : ""}
          </div>
        </div>

        <h2>DIAGNOSTIC</h2>
        ${diagnostics.map(d => `<div class="${d.type === "risk" ? "risk" : d.type === "warn" ? "warn" : "tip"}"><b>${d.title}</b><br>${d.detail}${d.fix ? `<br><i>→ ${d.fix}</i>` : ""}</div>`).join("")}

        <h2>PLAYBOOK PERSONALIZAT — 3 activități pentru tine</h2>
        <div style="font-size:11px;color:#666;margin-bottom:8px">Selectate automat în funcție de scopul (${state.activityGoal}), energia (${state.energy}), mix (${state.groupMix > 60 ? "heterogen" : "omogen"}) și safe space (${state.safeSpace}). Timp total ~ ${playbook.reduce((a,b)=>a+parseInt(b.time),0)} min.</div>
        ${playbook.map(a => `
          <div class="activity">
            <h3>${a.name} <span style="font-size:10px;font-weight:normal;color:#666;border:1px solid #e5e7eb;border-radius:99px;padding:1px 6px;margin-left:6px">${a.tag}</span></h3>
            <div class="meta"><b>Când:</b> ${a.when} · <b>Timp:</b> ${a.time} · <b>Grup:</b> ${a.group} · <b>Materiale:</b> ${a.materials}</div>
            <ol class="steps">${a.steps.map(s=>`<li>${s}</li>`).join("")}</ol>
            <div style="background:#f0f9ff;border-left:3px solid #0ea5e9;padding:6px 10px;border-radius:6px;font-size:11px"><b>💡 Tip facilitare:</b> ${a.facilitationTip}</div>
          </div>
        `).join("")}

        ${personalTips.length ? `<h3>Sfaturi personalizate pentru designul tău</h3><div class="tipbox"><ul>${personalTips.map(t=>`<li>${t}</li>`).join("")}</ul></div>` : ""}

        <h2>CHECKLIST SALĂ (bifează înainte de livrare)</h2><ul>${checks.map(c => `<li>${c}</li>`).join("")}</ul>

        <div class="footer">
          <b>Cum folosești playbook-ul:</b> 1) Alege 1 activitate de deschidere + 1 de lucru + 1 de închidere din cele 3 de mai sus. 2) Rezervă timp pentru Groan Zone dacă e în plan. 3) După workshop, revino în Mixer și mută FUEL + Engagement Map ca să vezi ce ai învățat.<br><br>
          <b>Vrei mai multe resurse?</b> Abonează-te la newsletter-ul de facilitare — primești lunar un nou playbook + studii de caz. Dacă te-ai abonat deja, verifică emailul (inclusiv spam) pentru PDF-ul tău.
        </div>
      </body></html>`;
    w.document.write(html); w.document.close(); setTimeout(() => w.print(), 300);
  };
  const exportPDF = () => setShowEmailModal(true);

  // helper for intervention label
  const interventionLabel = (() => {
    const a = state.assertiveness, c = state.cooperativeness;
    if (a > 60 && c > 60) return "Collaborating ✓";
    if (a > 60 && c < 40) return "Competing";
    if (a < 40 && c > 60) return "Accommodating";
    if (a < 40 && c < 40) return "Avoiding";
    return "Compromising";
  })();

  return (
    <div className="flex-1 flex flex-col">
      <InfoModal infoKey={infoKey} onClose={() => setInfoKey(null)} />
      <EmailCaptureModal open={showEmailModal} onClose={() => setShowEmailModal(false)} onSuccess={() => { setShowEmailModal(false); generatePdf(); }} source="facilitation" />
      {/* HEADER */}
      <header className="sticky top-0 z-40 backdrop-blur bg-[#0f1115]/85 border-b border-[#1e222b]">
        <div className="max-w-[1680px] mx-auto px-4 py-3 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#ff8c2a] to-[#ffd166] flex items-center justify-center font-black text-[#111] text-[14px] tracking-tighter">FM</div>
            <div>
              <div className="font-black tracking-[-0.02em] leading-none text-[16px]">FACILITATION MIXER <span className={`px-1.5 py-0.5 rounded text-[10px] font-black tracking-wider ml-1 ${isPro ? "bg-[#ff8c2a] text-[#111]" : "bg-[#232731] text-[#8b92a8] border border-[#2e3440]"}`}>{isPro ? "PRO 3.1" : "2.0 CLASSIC"}</span></div>
              <div className="text-[11px] text-[#8b92a8] tracking-wide">Inspirat de Facilitool {isPro ? "3.1 PRO" : "2.0"} · Co-Creation School · CC BY 4.0 · Bogdan</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex rounded-lg overflow-hidden border border-[#2e3440] bg-[#1a1d24] p-0.5 mr-1">
              <span className="px-3 py-1.5 rounded-md text-xs font-black bg-[#ff8c2a] text-[#111]">Facilitation</span>
              <a href="/manager" className="px-3 py-1.5 rounded-md text-xs font-bold text-[#8b92a8] hover:text-white">Meeting →</a>
            </nav>
            <div className="flex rounded-lg overflow-hidden border border-[#2e3440] bg-[#1a1d24] p-0.5">
              <button onClick={() => setIsPro(false)} className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${!isPro ? "bg-white text-[#111]" : "text-[#8b92a8] hover:text-white"}`}>2.0 Classic</button>
              <button onClick={() => setIsPro(true)} className={`px-3 py-1.5 rounded-md text-xs font-black transition ${isPro ? "bg-[#ff8c2a] text-[#111]" : "text-[#8b92a8] hover:text-white"}`}>3.1 PRO</button>
            </div>
            <input value={name} onChange={(e) => setName(e.target.value)} className="bg-[#1a1d24] border border-[#2e3440] rounded-lg px-3 py-2 text-sm w-[220px] focus:outline-none focus:border-[#ff8c2a]" placeholder="Nume design" />
            <select onChange={(e) => { if (e.target.value) applyPreset(e.target.value); e.target.value = ""; }} defaultValue="" className="bg-[#1a1d24] border border-[#2e3440] rounded-lg px-2.5 py-2 text-sm text-[#8b92a8]">
              <option value="" disabled>Preseturi…</option>
              {Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
            </select>
            <button onClick={save} className="px-3.5 py-2 rounded-lg bg-[#1a1d24] border border-[#2e3440] text-sm font-semibold hover:border-[#3a4152] transition">Salvează {savedAt && <span className="text-[#2dd4a0]">· {savedAt}</span>}</button>
            <button onClick={exportPDF} className="px-4 py-2 rounded-lg bg-[#ff8c2a] text-[#111] text-sm font-black hover:bg-[#ff9a3d] transition shadow-[0_0_12px_rgba(255,140,42,0.4)]">Export PDF →</button>
            <button onClick={reset} className="px-3 py-2 rounded-lg text-sm text-[#8b92a8] hover:text-white">Reset</button>
          </div>
        </div>
        <div className="max-w-[1680px] mx-auto px-4 pb-2 flex gap-2 text-[11px] text-[#8b92a8] flex-wrap">
          <span className="hidden md:inline">Preseturi:</span>
          {Object.entries(PRESETS).map(([k, p]) => <button key={k} onClick={() => applyPreset(k)} className="px-2 py-1 rounded-full bg-[#1a1d24] border border-[#2e3440] hover:border-[#ff8c2a]/50 hover:text-white transition text-[11px]">{p.label}</button>)}
          <span className="ml-auto hidden lg:inline">💡 PRO = monitorizare live + hibrid + contract. Classic = focus pe design rapid.</span>
        </div>
      </header>

      {/* MONITOR BAR — only PRO */}
      {isPro && (
        <div className="max-w-[1680px] mx-auto w-full px-4 pt-3">
          <div className="rounded-xl border border-[#ff8c2a]/20 bg-gradient-to-r from-[#1a160f] to-[#1a1d24] p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-black tracking-[0.12em] text-[#ff8c2a]">MONITOR — LIVE</span>
              <span className="text-[11px] text-[#8b92a8] hidden sm:inline">ce urmărești în timpul livrării</span>
              <span className="ml-auto text-[11px] font-mono bg-black/40 border border-white/10 rounded px-2 py-1">{now} · Liquid {state.liquidTime > 0 ? `+${state.liquidTime}` : state.liquidTime} min</span>
              <div className="flex gap-1">
                <button onClick={() => upd("liquidTime", Math.max(-60, state.liquidTime - 5))} className="w-7 h-7 rounded bg-[#232731] border border-[#2e3440] text-[#ff8c2a] font-bold">−5</button>
                <button onClick={() => upd("liquidTime", 0)} className="px-2 h-7 rounded bg-[#232731] border border-[#2e3440] text-xs text-[#8b92a8]">reset</button>
                <button onClick={() => upd("liquidTime", Math.min(60, state.liquidTime + 5))} className="w-7 h-7 rounded bg-[#ff8c2a] text-[#111] font-black">+5</button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-3">
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">FOCUS <button onClick={() => setInfoKey("Monitor")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#ffd166]">?</button></div>
                <HSlider low="1st order" high="2nd order" value={state.focusOrder} onChange={(v) => upd("focusOrder", v)} />
                <div className="text-[10px] text-[#8b92a8] leading-tight">{state.focusOrder < 40 ? "Observi ce se întâmplă" : "Interpretezi ce înseamnă"}</div>
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">FUEL <button onClick={() => setInfoKey("Monitor")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#ffd166]">?</button></div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[9px] text-[#8b92a8] text-center">TU</div>
                    <div className="h-16 bg-[#1a1d24] rounded-full border border-[#1e222b] relative overflow-hidden mx-auto w-6">
                      <div className="absolute bottom-0 left-0 right-0 rounded-full" style={{ height: `${state.fuelFacilitator}%`, background: state.fuelFacilitator < 30 ? "#ef4444" : state.fuelFacilitator < 60 ? "#f59e0b" : "#22c55e" }} />
                    </div>
                    <input type="range" min={0} max={100} value={state.fuelFacilitator} onChange={(e) => upd("fuelFacilitator", parseInt(e.target.value))} className="w-full mt-1 accent-[#ff8c2a] h-1" />
                    <div className="text-[9px] text-center font-bold" style={{ color: state.fuelFacilitator < 30 ? "#ef4444" : "#8b92a8" }}>{state.fuelFacilitator}%</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#8b92a8] text-center">GRUP</div>
                    <div className="h-16 bg-[#1a1d24] rounded-full border border-[#1e222b] relative overflow-hidden mx-auto w-6">
                      <div className="absolute bottom-0 left-0 right-0 rounded-full" style={{ height: `${state.fuelParticipants}%`, background: state.fuelParticipants < 30 ? "#ef4444" : state.fuelParticipants < 60 ? "#f59e0b" : "#22c55e" }} />
                    </div>
                    <input type="range" min={0} max={100} value={state.fuelParticipants} onChange={(e) => upd("fuelParticipants", parseInt(e.target.value))} className="w-full mt-1 accent-[#ff8c2a] h-1" />
                    <div className="text-[9px] text-center font-bold" style={{ color: state.fuelParticipants < 30 ? "#ef4444" : "#8b92a8" }}>{state.fuelParticipants}%</div>
                  </div>
                </div>
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">SAFE SPACE / STAKES <button onClick={() => setInfoKey("Monitor")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#ffd166]">?</button></div>
                <HSlider low="safe low" high="safe high" value={state.safeSpace} onChange={(v) => upd("safeSpace", v)} />
                <HSlider low="stakes low" high="stakes high" value={state.stakes} onChange={(v) => upd("stakes", v)} />
                {state.safeSpace < 40 && state.stakes > 60 && <div className="text-[10px] font-bold text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/30 rounded px-1.5 py-1">⚠️ Tăcere probabilă</div>}
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-2">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">ENGAGEMENT MAP <button onClick={() => setInfoKey("Engagement Map")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#ffd166]">?</button></div>
                <EngagementMap points={state.engagementPoints} onChange={(pts) => upd("engagementPoints", pts)} />
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-2">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8]">HARMONY · PROGRESS</div>
                <HSlider low="harmony low" high="high" value={state.harmony} onChange={(v) => upd("harmony", v)} />
                <HSlider low="progress low" high="high" value={state.progress} onChange={(v) => upd("progress", v)} />
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 flex flex-col items-center justify-center gap-1">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8]">CLOCK</div>
                <div className="font-mono text-xl font-black tracking-widest bg-black border border-[#22c55e]/30 text-[#22c55e] rounded px-3 py-1">{now}</div>
                <div className="text-[10px] text-[#8b92a8]">Liquid {state.liquidTime > 0 ? `+${state.liquidTime}` : state.liquidTime} min · {state.liquidTime < -10 ? "în urmă" : state.liquidTime > 10 ? "buffer" : "la timp"}</div>
                <div className="text-[9px] text-[#8b92a8] text-center leading-tight">Timpul anunțat vs real.</div>
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">INTERVENȚIE <button onClick={() => setInfoKey("Intervention Strategies")} className="w-4 h-4 rounded-full bg-[#1a1d24] border border-[#2e3440] text-[9px] font-black text-[#8b92a8] hover:text-[#ffd166]">?</button></div>
                <div className={`text-xs font-black px-2 py-1 rounded text-center border ${interventionLabel.includes("Collaborating") ? "bg-[#22c55e] text-white border-[#22c55e]" : interventionLabel === "Competing" ? "bg-[#ef4444] text-white border-[#ef4444]" : "bg-[#1a1d24] text-[#ffd166] border-[#2e3440]"}`}>{interventionLabel}</div>
                <div className="text-[10px] text-[#8b92a8] leading-tight">Assert {state.assertiveness} · Coop {state.cooperativeness}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIAGNOSTIC STRIP */}
      <div className="max-w-[1680px] mx-auto w-full px-4 pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className={`lg:col-span-8 rounded-xl border p-3 flex flex-wrap gap-2 items-center ${risks.length ? "bg-[#1a1212] border-[#ef4444]/40" : warns.length ? "bg-[#1a160f] border-[#f59e0b]/40" : "bg-[#0f1a14] border-[#22c55e]/30"}`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${risks.length ? "bg-[#ef4444]" : warns.length ? "bg-[#f59e0b]" : "bg-[#22c55e]"}`} />
            <span className="text-xs font-bold tracking-wide">{risks.length ? `${risks.length} RISCURI` : warns.length ? `${warns.length} AVERTISMENTE` : "COERENT ✅"} {warns.length ? `· ${warns.length} warn` : ""} · {tips.length} tips {isPro ? "· PRO checks active" : ""}</span>
            <span className="text-xs text-[#8b92a8] hidden sm:inline">— live</span>
            <button onClick={() => setShowCheck(!showCheck)} className="ml-auto text-xs font-bold px-3 py-1.5 rounded-lg bg-[#232731] border border-[#2e3440] hover:border-[#ff8c2a]/50">{showCheck ? "Ascunde" : "Checklist & metode →"}</button>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-[#232731] border border-[#2e3440] p-3 flex items-center gap-3">
            <div className="text-[11px] leading-tight"><div className="font-bold tracking-wide">METODE ACUM</div><div className="text-[#8b92a8]">{methods.map((m) => m.name).join(" · ")}</div></div>
            <div className="ml-auto text-[11px] px-2 py-1 rounded-full bg-[#ff8c2a] text-[#111] font-black">{methods.length}</div>
          </div>
        </div>
        {showCheck && (
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 rounded-xl bg-[#1a1d24] border border-[#2e3440] p-4 space-y-2">
              <div className="text-xs font-black tracking-[0.08em] text-[#ff8c2a]">DIAGNOSTIC COMPLET {isPro && "— PRO"}</div>
              {diagnostics.map((d, i) => (
                <div key={i} className={`rounded-lg border p-3 text-sm ${d.type === "risk" ? "bg-[#2a1212] border-[#ef4444]/30" : d.type === "warn" ? "bg-[#2a1f0f] border-[#f59e0b]/30" : d.type === "check" ? "bg-[#121a2a] border-[#3b82f6]/30" : "bg-[#0f1a14] border-[#22c55e]/20"}`}>
                  <div className="font-bold text-xs flex gap-2 items-center"><span className={`w-1.5 h-1.5 rounded-full ${d.type === "risk" ? "bg-[#ef4444]" : d.type === "warn" ? "bg-[#f59e0b]" : d.type === "check" ? "bg-[#3b82f6]" : "bg-[#22c55e]"}`} />{d.title}<span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-black/30 border border-white/10">{d.type.toUpperCase()}</span></div>
                  <div className="text-xs text-[#8b92a8] mt-1 leading-relaxed">{d.detail}</div>
                  {d.fix && <div className="text-xs mt-1.5 font-semibold text-[#ffd166]">→ {d.fix}</div>}
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl bg-[#232731] border border-[#2e3440] p-4">
                <div className="text-xs font-black tracking-[0.08em]">CHECKLIST SALĂ</div>
                <ul className="mt-3 space-y-2">{checks.map((c, i) => <li key={i} className="flex gap-2 text-xs leading-relaxed"><input type="checkbox" className="mt-0.5 accent-[#ff8c2a]" /><span className="text-[#cbd5e1]">{c}</span></li>)}</ul>
              </div>
              <div className="rounded-xl bg-[#1a1d24] border border-[#2e3440] p-4">
                <div className="text-xs font-black tracking-[0.08em]">METODE POTRIVITE</div>
                <div className="mt-3 grid gap-2">{methods.map((m) => <div key={m.name} className="rounded-lg bg-[#0f1115] border border-[#1e222b] p-2.5"><div className="text-xs font-bold">{m.name}</div><div className="text-[11px] text-[#8b92a8]">{m.why} · <span className="text-[#ffd166]">{m.when}</span></div></div>)}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MIXER GRID */}
      <main className="max-w-[1680px] mx-auto w-full px-4 py-4 flex-1">
        <div className={isPro ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4" : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"}>
          {/* COL 1 — ACTEUR */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">01 — ACTEUR</div>
            <Module title="Relative Status" infoKey="Relative Status" onInfo={setInfoKey}>
              <HSlider low="LOW" high="HIGH" value={state.relativeStatus} onChange={(v) => upd("relativeStatus", v)} />
              <div className="text-[11px] text-[#8b92a8] bg-[#0f1115] rounded-lg p-2 border border-[#1e222b]"><b className="text-[#e8eaf0]">{state.relativeStatus < 35 ? "LOW" : state.relativeStatus > 65 ? "HIGH" : "MID"}</b> — {state.relativeStatus < 35 ? "Aproape, cald" : state.relativeStatus > 65 ? "Autoritate, ții sala" : "Echilibrat"}</div>
            </Module>
            <Module title="Charisma Model" infoKey="Charisma Model" onInfo={setInfoKey}>
              <div className="grid grid-cols-2 gap-3">
                <div><div className="text-[10px] font-bold text-[#8b92a8]">CAT</div><HSlider low="low" high="hi" value={state.charismaCat} onChange={(v) => upd("charismaCat", v)} /></div>
                <div><div className="text-[10px] font-bold text-[#8b92a8]">DOG</div><HSlider low="low" high="hi" value={state.charismaDog} onChange={(v) => upd("charismaDog", v)} /></div>
              </div>
              <div className={`text-[11px] px-2 py-1 rounded-full border font-bold text-center ${state.charismaCat > 55 && state.charismaDog > 55 ? "bg-[#22c55e] text-white border-[#22c55e]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{state.charismaCat > 55 && state.charismaDog > 55 ? "CHARISMA ✓" : "Calibrează"}</div>
            </Module>
            {isPro && (
              <Module title="Intervention Strategies" pro accent infoKey="Intervention Strategies" onInfo={setInfoKey}>
                <ThomasMatrix assertiveness={state.assertiveness} cooperativeness={state.cooperativeness} onChange={(a,c)=>{upd("assertiveness", a); upd("cooperativeness", c)}} />
                <div className="pt-2 space-y-1.5 border-t border-[#1e222b]">
                  <HSlider low="PUBLIC" high="PRIVATE" value={state.interventionPublicPrivate} onChange={(v) => upd("interventionPublicPrivate", v)} />
                  <HSlider low="INDIVIDUAL" high="GROUP" value={state.interventionIndividualGroup} onChange={(v) => upd("interventionIndividualGroup", v)} />
                </div>
              </Module>
            )}
            <Module title="Listening" infoKey="Listening" onInfo={setInfoKey}>
              <ButtonGroup value={state.listening} onChange={(v) => upd("listening", v as Listening)} options={[{ v: "internal", label: "INTERNAL" }, { v: "focused", label: "FOCUSED" }, { v: "global", label: "GLOBAL" }]} />
            </Module>
            <Module title="Asking Questions" infoKey="Asking Questions" onInfo={setInfoKey}>
              <ButtonGroup value={state.asking} onChange={(v) => upd("asking", v as Asking)} options={[{ v: "closed", label: "CLOSED" }, { v: "open", label: "OPEN" }, { v: "kickass", label: "KICK-ASS" }]} />
            </Module>
            {isPro && <Module title="Task Instruction" pro infoKey="Task Instruction" onInfo={setInfoKey}><HSlider low="FUZZY — invită interpretare" high="PRECISE — invită compliance" value={state.taskInstruction} onChange={(v) => upd("taskInstruction", v)} /></Module>}
          </div>

          {/* COL 2 — STAGE PHYSICAL */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">02 — STAGE : PHYSICAL</div>
            <Module title={isPro ? "Workspace (PRO)" : "Workspace"} infoKey="Workspace" onInfo={setInfoKey}>
              {isPro ? (
                <div className="space-y-2">
                  <div><div className="text-[10px] font-bold text-[#8b92a8]">Participants' space</div><ButtonGroup value={state.workspaceParticipants} onChange={(v) => upd("workspaceParticipants", v as Workspace)} options={[{ v: "online", label: "PHYSICAL" }, { v: "mixed", label: "HYBRID" }, { v: "offline", label: "DIGITAL" }]} /></div>
                  <div><div className="text-[10px] font-bold text-[#8b92a8]">Facilitator's location</div><ButtonGroup value={state.workspaceFacilitator} onChange={(v) => upd("workspaceFacilitator", v as Workspace)} options={[{ v: "online", label: "PHYSICAL" }, { v: "mixed", label: "HYBRID" }, { v: "offline", label: "DIGITAL" }]} /></div>
                  <div><div className="text-[10px] font-bold text-[#8b92a8]">Tools</div><ButtonGroup value={state.toolsMode} onChange={(v) => upd("toolsMode", v as Workspace)} options={[{ v: "online", label: "PHYSICAL" }, { v: "mixed", label: "MIXED" }, { v: "offline", label: "DIGITAL" }]} /></div>
                </div>
              ) : (
                <><ButtonGroup value={state.workspace} onChange={(v) => upd("workspace", v as Workspace)} options={[{ v: "online", label: "ONLINE" }, { v: "mixed", label: "MIXED" }, { v: "offline", label: "OFFLINE" }]} />
                <ButtonGroup value={state.participants} onChange={(v) => upd("participants", v as Participants)} options={[{ v: "inroom", label: "IN ROOM" }, { v: "mixed", label: "MIXED" }, { v: "outside", label: "OUTSIDE" }]} /></>
              )}
            </Module>
            <Module title="Physical Room Dynamics" accent infoKey="Physical Room Dynamics" onInfo={setInfoKey}>
              <VSliders items={[{ label: "Privacy", low: "public", high: "private", value: state.privacy, key: "privacy" }, { label: "Ceiling", low: "low", high: "high", value: state.ceiling, key: "ceiling" }, { label: "Layout", low: "simple", high: "unusual", value: state.layout, key: "layout" }, { label: "Flex", low: "rigid", high: "flex", value: state.flexibility, key: "flexibility" }]} onChange={(k, v) => upd(k, v)} />
              <div className="pt-2"><VSliders items={[{ label: "Furniture", low: "empty", high: "furnished", value: state.furniture, key: "furniture" }, { label: "Light", low: "artificial", high: "natural", value: state.lighting, key: "lighting" }, { label: "Temp", low: "low", high: "high", value: state.temp, key: "temp" }, { label: "Vent", low: "stuffy", high: "fresh", value: state.ventilation, key: "ventilation" }]} onChange={(k, v) => upd(k, v)} /></div>
              {isPro && <div className="pt-2 border-t border-[#1e222b] space-y-2"><HSlider label="Wall space" low="limited" high="plentiful" value={state.wallSpace} onChange={(v) => upd("wallSpace", v)} /><HSlider label="Strangeness" low="familiar" high="strange" value={state.strangeness} onChange={(v) => upd("strangeness", v)} /></div>}
            </Module>
            {isPro && (
              <Module title="Online Space" pro infoKey="Online Space" onInfo={setInfoKey}>
                <HSlider label="Digital literacy" low="low" high="high" value={state.digitalLiteracy} onChange={(v) => upd("digitalLiteracy", v)} />
                <HSlider label="Technical restrictions" low="low" high="high" value={state.technicalRestrictions} onChange={(v) => upd("technicalRestrictions", v)} />
                <HSlider label="Collaboration" low="SYNC" high="ASYNC" value={state.collaborationSyncAsync} onChange={(v) => upd("collaborationSyncAsync", v)} />
                <div className="flex gap-2 pt-1">
                  <button onClick={() => upd("camerasOn", !state.camerasOn)} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.camerasOn ? "bg-[#22c55e] text-white border-[#22c55e]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{state.camerasOn ? "● Cameras ON" : "○ Cameras OFF"}</button>
                  <button onClick={() => upd("micsOn", !state.micsOn)} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.micsOn ? "bg-[#22c55e] text-white border-[#22c55e]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{state.micsOn ? "● Mics ON" : "○ Mics OFF"}</button>
                </div>
              </Module>
            )}
          </div>

          {/* COL 3 — STAGE TOOLS */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">03 — STAGE : TOOLS</div>
            <Module title={isPro ? "Tools & Templates PRO" : "Tools"} pro={isPro} infoKey="Tools & Templates" onInfo={setInfoKey}>
              {isPro ? (
                <div className="space-y-2">
                  <HSlider label="Look & feel" low="POLISHED" high="ROUGH" value={state.lookFeel} onChange={(v) => upd("lookFeel", v)} />
                  <HSlider label="Dedicated purpose" low="SPECIFIC" high="GENERIC" value={state.dedicatedPurpose} onChange={(v) => upd("dedicatedPurpose", v)} />
                  <HSlider label="Accessibility & abundance" low="low" high="high" value={state.accessibility} onChange={(v) => upd("accessibility", v)} />
                  <HSlider label="Pen thickness" low="THIN-ME" high="THICK-WE" value={state.penThickness} onChange={(v) => upd("penThickness", v)} />
                  <HSlider label="Paper size" low="small" high="large" value={state.paperSize} onChange={(v) => upd("paperSize", v)} />
                </div>
              ) : (
                <><HSlider label="PEN THICKNESS" low="THIN" high="THICK" value={state.penThickness} onChange={(v) => upd("penThickness", v)} />
                <div className="flex gap-1.5 pt-2"><button onClick={() => upd("music", "relax")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "relax" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>RELAX</button><button onClick={() => upd("music", "uplift")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "uplift" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>UPLIFT</button><button onClick={() => upd("music", "motivate")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "motivate" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>MOTIVATE</button></div>
                <HSlider low="unfamiliar" high="familiar" value={state.musicFamiliar} onChange={(v) => upd("musicFamiliar", v)} /><HSlider low="vol low" high="vol high" value={state.volume} onChange={(v) => upd("volume", v)} /></>
              )}
            </Module>
            {isPro && <Module title="Music" pro infoKey="Music" onInfo={setInfoKey}><div className="flex gap-1.5"><button onClick={() => upd("music", "relax")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "relax" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>RELAX</button><button onClick={() => upd("music", "uplift")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "uplift" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>UPLIFT</button><button onClick={() => upd("music", "motivate")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "motivate" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>MOTIVATE</button></div><HSlider low="FAMILIAR" high="UNFAMILIAR" value={state.musicFamiliar} onChange={(v) => upd("musicFamiliar", v)} /><HSlider low="vol low" high="vol high" value={state.volume} onChange={(v) => upd("volume", v)} /></Module>}
            <Module title="PARC Model" infoKey="PARC Model" onInfo={setInfoKey}>
              <ButtonGroup value={state.parc} onChange={(v) => upd("parc", v as Parc)} options={[{ v: "plan", label: "P — PLAN" }, { v: "act", label: "A — ACT" }, { v: "reflect", label: "R — REFLECT" }, { v: "connect", label: "C — CONNECT" }]} />
            </Module>
            <Module title="Motivation Focus" infoKey="Motivation Focus" onInfo={setInfoKey}>
              <ButtonGroup value={state.motivation} onChange={(v) => upd("motivation", v as Motivation)} options={[{ v: "lizard", label: "🦎 LIZARD" }, { v: "monkey", label: "🐒 MONKEY" }, { v: "me", label: "🧑 ME" }]} />
              <div className="text-[11px] text-[#8b92a8]">{state.motivation === "lizard" ? "Siguranță" : state.motivation === "monkey" ? "Apartenență" : "Sens"}</div>
            </Module>
          </div>

          {/* COL 4 — SCRIPT CORE */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">04 — SCRIPT : CORE</div>
            <Module title="Work Dynamics" infoKey="Work Dynamics" onInfo={setInfoKey}>
              <div className="text-[10px] font-bold text-[#8b92a8]">GROUP SIZE</div><ButtonGroup value={state.groupSize} onChange={(v) => upd("groupSize", v as GroupSize)} options={[{ v: "solo", label: "1" }, { v: "pair", label: "2" }, { v: "small", label: "5-8" }, { v: "large", label: "9+" }]} />
              <div className="text-[10px] font-bold text-[#8b92a8] pt-1">ENERGY</div><ButtonGroup value={state.energy} onChange={(v) => upd("energy", v as Energy)} options={[{ v: "low", label: "LOW" }, { v: "mid", label: "MID" }, { v: "high", label: "HIGH" }]} />
            </Module>
            <Module title="Ways of Working" infoKey="Ways of Working" onInfo={setInfoKey}>
              <HSlider low="SLOW & SAFE" high="FAST & FAR" value={state.waysSpeed === "slow" ? 20 : 80} onChange={(v) => upd("waysSpeed", v < 50 ? "slow" : "fast")} />
              <ButtonGroup value={state.waysMode} onChange={(v) => upd("waysMode", v as WaysMode)} options={[{ v: "consensus", label: "CONSENSUS" }, { v: "cocreation", label: "CO-CREATION" }, { v: "diversity", label: "DIVERSITY" }]} />
            </Module>
            <Module title="Time + Content" accent infoKey="Time + Content" onInfo={setInfoKey}>
              <HSlider label="TIME BOX" low="generous" high="ambitious" value={state.timeBox} onChange={(v) => upd("timeBox", v)} />
              <HSlider label="CONTENT" low="breadth" high="depth" value={state.contentDepth} onChange={(v) => upd("contentDepth", v)} />
              <HSlider label="AUDIENȚĂ" low="extraversion" high="introversion" value={state.extraIntro} onChange={(v) => upd("extraIntro", v)} />
              <HSlider label="FOCUS" low="quantity" high="quality" value={state.qtyQuality} onChange={(v) => upd("qtyQuality", v)} />
              <HSlider label="ATTACHMENT" low="low" high="high" value={state.attachment} onChange={(v) => upd("attachment", v)} />
            </Module>
            <Module title="Group Mix" infoKey="Group Mix" onInfo={setInfoKey}>
              <HSlider low="HOMOGENOUS" high="HETEROGENOUS" value={state.groupMix} onChange={(v) => upd("groupMix", v)} />
              <div className="flex justify-between text-[10px]"><span className={state.groupMix < 40 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>SAFE / SLOW</span><span className={state.groupMix > 60 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>FAR / FAST</span></div>
            </Module>
          </div>

          {/* COL 5 — SCRIPT ACTIVITY */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">05 — SCRIPT : FLOW</div>
            <Module title="Freedom within Structure" accent={isPro} pro={isPro} infoKey="Freedom within Structure" onInfo={setInfoKey}>
              <HSlider low="FREEDOM" high="CONTROL" value={state.freedomControl} onChange={(v) => upd("freedomControl", v)} />
              {isPro && <div className="text-[10px] leading-relaxed bg-[#0f1115] rounded-lg p-2 border border-[#1e222b] text-[#8b92a8] space-y-0.5"><div className="flex justify-between"><span>Explore</span><span>Optimise</span></div><div className="text-[9px] opacity-70">Not take myself too seriously ↔ Be smart · Build on ideas ↔ Follow rules · See what happens ↔ Predict future</div></div>}
            </Module>
            <Module title="Activity Goal" accent infoKey="Activity Goal" onInfo={setInfoKey}><ButtonGroup value={state.activityGoal} onChange={(v) => upd("activityGoal", v as ActivityGoal)} options={[{ v: "divergent", label: "DIVERGENT" }, { v: "groan", label: "GROAN" }, { v: "convergent", label: "CONVERGENT" }]} /></Module>
            <Module title="Facilitation Cycle" pro={isPro} infoKey="Facilitation Cycle" onInfo={setInfoKey}>
              <ButtonGroup value={state.facilitationCycle} onChange={(v) => upd("facilitationCycle", v)} options={[{ v: "prebrief", label: "PRE-BRIEF" }, { v: "start", label: "START" }, { v: "sidecoach", label: "SIDE-COACH" }]} />
              <div className="pt-1"><ButtonGroup value={state.facilitationCycle} onChange={(v) => upd("facilitationCycle", v)} options={[{ v: "end", label: "END" }, { v: "debrief", label: "DEBRIEF" }]} /></div>
            </Module>
            <Module title="Activity" pro={isPro} infoKey="Activity" onInfo={setInfoKey}>
              <HSlider label="Method" low="FAMILIAR" high="UNFAMILIAR" value={state.actFamiliar1} onChange={(v) => upd("actFamiliar1", v)} />
              <HSlider label="Challenge" low="EASY" high="DIFFICULT" value={state.actFamiliar2} onChange={(v) => upd("actFamiliar2", v)} />
              <div className="grid grid-cols-2 gap-2"><HSlider label="BODY↔BRAIN" low="brain" high="body" value={state.bodyBrain} onChange={(v) => upd("bodyBrain", v)} /><HSlider label="STATIC↔DYNAMIC" low="static" high="dynamic" value={state.dynamicStatic} onChange={(v) => upd("dynamicStatic", v)} /></div>
              {isPro && <HSlider label="PLAYFULNESS" low="serious" high="playful" value={state.activityPlayfulness} onChange={(v) => upd("activityPlayfulness", v)} />}
            </Module>
            {isPro && <Module title="Activity Mode" pro infoKey="Activity Mode" onInfo={setInfoKey}><div className="text-[11px] text-[#8b92a8]">Triunghi: Verbal · Kinesthetic · Graphic</div><div className="flex gap-1"><span className="flex-1 text-center py-2 rounded bg-[#0f1115] border border-[#2e3440] text-[10px]">TALKING<br/>READING</span><span className="flex-1 text-center py-2 rounded bg-[#0f1115] border border-[#2e3440] text-[10px]">MOVING<br/>DOING</span><span className="flex-1 text-center py-2 rounded bg-[#ff8c2a]/20 border border-[#ff8c2a]/40 text-[10px]">DRAWING<br/>IMAGES</span></div></Module>}
          </div>

          {/* COL 6 — CONTRACT (only PRO, else hidden) */}
          <div className={`space-y-3 ${!isPro ? "hidden 2xl:block opacity-40" : ""}`}>
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">06 — CONTRACT {isPro ? "" : "(PRO)"}</div>
            {isPro ? (
              <>
                <Module title="Maturity Model" pro infoKey="Maturity Model" onInfo={setInfoKey}>
                  <HSlider label="Session maturity" low="Culture / Strategy" high="Moment / Activity" value={state.maturityLevel} onChange={(v) => upd("maturityLevel", v)} />
                  <div className="text-[10px] text-[#8b92a8] text-center">{state.maturityLevel < 30 ? "Culture — schimbare sistemică" : state.maturityLevel < 60 ? "Project / Workshop" : "Activity / Moment — intervenție punctuală"}</div>
                </Module>
                <Module title="Intention" pro infoKey="Intention" onInfo={setInfoKey}><HSlider low="Focus on WORK" high="Focus on PEOPLE" value={state.intentionWorkPeople} onChange={(v) => upd("intentionWorkPeople", v)} /></Module>
                <Module title="Responsibility / Contract" pro accent infoKey="Responsibility / Contract" onInfo={setInfoKey}>
                  <div className="flex items-center gap-2 mb-1"><span className="text-[10px] text-[#8b92a8]">Sponsor influence</span><div className="flex-1"><HSlider low="low" high="high" value={state.sponsorInfluence} onChange={(v) => upd("sponsorInfluence", v)} /></div></div>
                  <div className="space-y-1.5">
                    <HSlider label="Goal setting" low="participant" high="facilitator" value={state.responsibilityGoal} onChange={(v) => upd("responsibilityGoal", v)} />
                    <HSlider label="Time & agenda" low="participant" high="facilitator" value={state.responsibilityTime} onChange={(v) => upd("responsibilityTime", v)} />
                    <HSlider label="Documentation" low="participant" high="facilitator" value={state.responsibilityDocs} onChange={(v) => upd("responsibilityDocs", v)} />
                    <HSlider label="Decision-making" low="participant" high="facilitator" value={state.responsibilityDecision} onChange={(v) => upd("responsibilityDecision", v)} />
                    <HSlider label="Expertise" low="participant" high="facilitator" value={state.responsibilityExpertise} onChange={(v) => upd("responsibilityExpertise", v)} />
                    <HSlider label="Inclusion" low="participant" high="facilitator" value={state.responsibilityInclusion} onChange={(v) => upd("responsibilityInclusion", v)} />
                  </div>
                </Module>
                <Module title="Inclusion" pro accent infoKey="Inclusion" onInfo={setInfoKey}>
                  <HSlider label="Physical" low="low" high="high" value={state.inclusionPhysical} onChange={(v) => upd("inclusionPhysical", v)} />
                  <HSlider label="Neurodiversity" low="low" high="high" value={state.inclusionNeuro} onChange={(v) => upd("inclusionNeuro", v)} />
                  <HSlider label="Social" low="low" high="high" value={state.inclusionSocial} onChange={(v) => upd("inclusionSocial", v)} />
                  <HSlider label="Anonymity" low="-" high="+" value={state.anonymity} onChange={(v) => upd("anonymity", v)} />
                  {state.anonymity > 60 && <div className="text-[11px] bg-[#22c55e]/10 border border-[#22c55e]/20 rounded px-2 py-1 text-[#22c55e]">Anonimitate mare → pregătește instrumente anonime</div>}
                </Module>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-[#2e3440] p-6 text-center space-y-2">
                <div className="text-xs font-bold text-[#8b92a8]">Modul Contract & Incluziune</div>
                <div className="text-xs text-[#8b92a8]">Disponibil în PRO 3.1 — activează toggle PRO sus.</div>
                <button onClick={() => setIsPro(true)} className="px-3 py-1.5 rounded-lg bg-[#ff8c2a] text-[#111] text-xs font-black">Activează PRO →</button>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-[#1e222b] mt-4 py-4">
        <div className="max-w-[1680px] mx-auto px-4 flex flex-wrap gap-3 items-center justify-between text-xs text-[#8b92a8]">
          <div>Facilitation Mixer {isPro ? "PRO 3.1" : "2.0"} · Inspirat de <a href="https://www.cocreationschool.com/facilitool" target="_blank" className="text-[#ff8c2a] underline">Facilitool {isPro ? "3.1 PRO" : "2.0"}</a> · CC BY 4.0 · Adaptat de Bogdan</div>
          <div className="flex gap-2"><button onClick={exportPDF} className="px-3 py-1.5 rounded-lg bg-[#ff8c2a] text-[#111] font-bold">Export PDF</button><button onClick={save} className="px-3 py-1.5 rounded-lg bg-[#232731] border border-[#2e3440] font-semibold">Salvează</button></div>
        </div>
      </footer>
    </div>
  );
}
