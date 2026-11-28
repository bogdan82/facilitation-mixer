"use client";
import { useState, useEffect, useMemo } from "react";
import { EmailCaptureModal } from "@/components/EmailCaptureModal";
import { getFacilitationPlaybook, getPersonalTips } from "@/lib/playbook";
import { useLang, useL, useTr, useVal, LangSwitch, InfoButton, type L as Tr } from "@/lib/i18n";
import { INFO_DATA_EN } from "@/lib/content-en";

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

const PRESETS: Record<string, { label: string; labelEn?: string; desc: string; state: Partial<MixerState> }> = {
  discovery: {
    label: "Descoperire / Idei", labelEn: "Discovery / Ideation",
    desc: "Divergență, energie medie",
    state: { activityGoal: "divergent", freedomControl: 25, bodyBrain: 40, dynamicStatic: 60, timeBox: 40, qtyQuality: 15, waysMode: "diversity", groupMix: 70, asking: "kickass", focusOrder: 25, fuelParticipants: 75, safeSpace: 70 },
  },
  decision: {
    label: "Sprint de decizie", labelEn: "Decision Sprint",
    desc: "Convergență rapidă",
    state: { activityGoal: "convergent", freedomControl: 75, timeBox: 85, contentDepth: 70, qtyQuality: 80, waysMode: "consensus", waysSpeed: "fast", asking: "closed", assertiveness: 75, cooperativeness: 40 },
  },
  team: {
    label: "Team building", labelEn: "Team Building",
    desc: "Body, dinamic, heterogen",
    state: { bodyBrain: 75, dynamicStatic: 80, groupSize: "large", energy: "high", music: "uplift", groupMix: 75, motivation: "monkey", waysMode: "cocreation", fuelParticipants: 85, harmony: 70, activityPlayfulness: 80 },
  },
  retro: {
    label: "Retrospectivă",
    labelEn: "Retrospective",
    desc: "Reflect, safe, introvert",
    state: { parc: "reflect", activityGoal: "groan", listening: "global", extraIntro: 75, attachment: 65, privacy: 85, safeSpace: 80, stakes: 30, focusOrder: 70, anonymity: 65 },
  },
  training: {
    label: "Training / Abilități", labelEn: "Training / Skill",
    desc: "Plan + Act, depth",
    state: { parc: "plan", activityGoal: "convergent", freedomControl: 65, contentDepth: 80, bodyBrain: 50, asking: "open", timeBox: 55, taskInstruction: 75 },
  },
  hybrid: {
    label: "Workshop hibrid PRO", labelEn: "Hybrid Workshop PRO",
    desc: "Online + accesibil + contract",
    state: { workspace: "mixed", workspaceParticipants: "mixed", workspaceFacilitator: "mixed", toolsMode: "mixed", digitalLiteracy: 50, technicalRestrictions: 60, collaborationSyncAsync: 30, camerasOn: true, inclusionPhysical: 80, inclusionNeuro: 75, accessibility: 80, sponsorInfluence: 60 },
  },
};

// ─── DIAGNOSTICS ────────────────────────────────────────────
interface Diagnostic { type: "risk" | "warn" | "tip" | "check"; title: string; detail: string; fix?: string; }

function analyze(s: MixerState, isPro: boolean, L: Tr): Diagnostic[] {
  const d: Diagnostic[] = [];
  if (s.activityGoal === "groan" && s.timeBox > 60) d.push({ type: "risk", title: L("Zona de tensiune + timp ambițios = frustrare", "Groan Zone + Ambitious time = frustration"), detail: L("Zona de disconfort cere timp generos. Cu timp strâns, grupul sare la soluții.", "The discomfort zone needs generous time. With an ambitious time box the group jumps to solutions."), fix: L("Dă mai mult timp (-20) sau fă 2 iterații cu pauză.", "Make the time box more generous (-20) or do 2 iterations with a break.") });
  if (s.activityGoal === "groan" && s.groupMix > 70) d.push({ type: "warn", title: L("Zona de tensiune + grup eterogen = fricțiuni", "Groan + Heterogeneous = tension"), detail: L("Diferențele amplifică tensiunea. E nevoie de un cadru solid.", "Differences amplify the groan. It needs a strong container."), fix: L("Intimitate >70 + slider Libertate spre Control 60+. Clarifică regula de dialog.", "Privacy >70 + Freedom toward control 60+. Clarify the dialogue rule.") });
  if (s.groupMix > 70 && s.waysMode === "consensus") d.push({ type: "risk", title: L("Heterogen + Consens = blocaj", "Heterogeneous + Consensus = deadlock"), detail: L("Eterogen rar ajunge la consens real rapid.", "A mixed group rarely reaches real consensus quickly."), fix: L("Mergi pe co-creare sau consimțământ.", "Go for Co-creation or Consent.") });
  if (s.groupSize === "large" && s.freedomControl < 30) d.push({ type: "risk", title: L("Grup mare + Libertate mare = haos", "Large group + High freedom = chaos"), detail: L("9+ cu libertate maximă = 2-3 voci domină.", "9+ people with maximum freedom = 2-3 voices dominate."), fix: L("1-2-4-All sau World Café. Libertate → 45-60.", "1-2-4-All or World Café. Freedom → 45-60.") });
  if (s.energy === "low" && s.dynamicStatic < 25 && s.bodyBrain < 30) d.push({ type: "warn", title: L("Energie scăzută + static + doar minte = somn", "Low energy + Static + Brain = sleep"), detail: L("Combinație pentru telefoane pe masă.", "A recipe for phones on the table."), fix: L("Energizer de 3 min sau Dinamic → 60. Muzică de înviorare.", "3-min energizer or Dynamic →60. Uplift music.") });
  if (s.energy === "high" && s.freedomControl > 75) d.push({ type: "warn", title: L("Energie ridicată + control mare = frustrare", "High energy + High control = frustration"), detail: L("Grup energic ținut în lesă = rebeliune.", "An energetic group kept on a leash = rebellion."), fix: L("Dă libertate sau canalizează în format dinamic.", "Give freedom or channel it into a dynamic format.") });
  if (s.workspace !== "offline" && s.bodyBrain > 60) d.push({ type: "warn", title: L("Online + mișcare = deconectare", "Online + Body = disconnection"), detail: L("Mișcarea merge slab pe Zoom.", "Movement works poorly on Zoom."), fix: L("Mută spre Minte sau fă săli separate (breakout) cu camera pornită.", "Body→Brain or breakouts with cameras on.") });
  if (s.extraIntro > 70 && s.groupSize === "large") d.push({ type: "tip", title: L("Introvertiți + Grup mare = scris", "Introverts + Large group = writing"), detail: L("Introvertiții au nevoie de timp individual.", "Introverts need individual time."), fix: L("1-2-4-All scris, Silent Brainstorm.", "Written 1-2-4-All, Silent Brainstorm.") });
  if (s.timeBox > 75 && s.contentDepth > 70) d.push({ type: "risk", title: L("Timp ambițios + profunzime = superficial", "Ambitious time + Depth = shallow"), detail: L("Nu poți merge în profunzime pe repede-înainte.", "You can't do depth on fast-forward."), fix: L("Taie 1 subiect sau dă mai mult timp.", "Cut 1 topic or make the time box generous.") });
  if (s.relativeStatus > 75 && s.listening === "internal") d.push({ type: "warn", title: L("Status ridicat + ascultare interioară = grup închis", "High status + Internal listening = shutdown"), detail: L("Grupul nu se deschide.", "The group doesn't open up."), fix: L("Coboară statusul și treci pe ascultare globală.", "Lower your status, switch to Global.") });
  if (s.asking === "closed" && s.activityGoal === "divergent") d.push({ type: "tip", title: L("Divergență cu întrebări închise = idei puține", "Divergence with closed questions = few ideas"), detail: L("Întrebările închise converg.", "Closed questions converge."), fix: L("Treci pe întrebări provocatoare: 'Ce ar fi dacă...?'", "Switch to Kick-ass: 'What if...?'") });
  if (s.motivation === "lizard" && s.privacy < 40) d.push({ type: "check", title: L("Siguranța (Șopârla) cere intimitate", "Safety (Lizard) needs privacy"), detail: L("Spațiu public sabotează.", "A public space sabotages it."), fix: L("Intimitate >70, acorduri de confidențialitate.", "Privacy >70, confidentiality agreements.") });
  if (s.volume > 70 && s.extraIntro > 60) d.push({ type: "tip", title: L("Volum mare deranjează introvertiții", "High volume bothers introverts"), detail: L("Muzica tare = retragere.", "Loud music = withdrawal."), fix: L("Volum 30-45 la reflecție.", "Volume 30-45 during reflection.") });
  if (s.parc === "reflect" && s.waysSpeed === "fast") d.push({ type: "warn", title: L("Reflecție + ritm rapid = de formă", "Reflect + Fast = fake"), detail: L("Reflecția cere ritm lent.", "Reflection needs slow."), fix: L("Mod de lucru lent + timp de scris.", "Ways on Slow + time to write.") });

  // PRO checks
  if (isPro) {
    if (s.fuelFacilitator < 30) d.push({ type: "risk", title: L("Energia facilitatorului e scăzută — risc de epuizare în livrare", "Facilitator FUEL low — burnout risk during delivery"), detail: L(`Energie la ${s.fuelFacilitator}%. Tu ești prima resursă a grupului.`, `Fuel at ${s.fuelFacilitator}%. You are the group's first resource.`), fix: L("Pune o pauză, cere co-facilitare sau taie o secțiune. Marjă de timp +15.", "Add a break, co-facilitate, or cut a section. Liquid time +15.") });
    if (s.fuelParticipants < 35) d.push({ type: "warn", title: L("Energia participanților e scăzută", "Participant FUEL low"), detail: L("Grup obosit — calitatea scade indiferent de design.", "A tired group — quality drops whatever the design."), fix: L("Energizer, pauză reală sau treci pe o co-creare lejeră.", "Energizer, a real break, or switch to light Co-creation.") });
    if (s.safeSpace < 40 && s.stakes > 65) d.push({ type: "risk", title: L("Spațiu puțin sigur + miză mare = tăcere", "Low Safe Space + High Stakes = silence"), detail: L("Oamenii nu riscă idei când miza e mare și siguranța mică.", "People don't risk ideas when stakes are high and safety is low."), fix: L("Fă spațiul mai sigur: check-in, reguli, anonimitate. Sau scade miza: împarte decizia.", "Raise Safe Space: check-in, rules, anonymity. Or lower Stakes: split the decision.") });
    if (s.stakes > 75 && s.anonymity < 30) d.push({ type: "tip", title: L("Miză mare? Adaugă anonimitate", "High stakes? Add anonymity"), detail: L("Feedback-ul sincer are nevoie de anonimitate când miza e mare.", "Honest feedback needs anonymity when stakes are high."), fix: L("Anonimitate → 60: post-it anonim, sondaj anonim, scris în liniște.", "Anonymity →60: anonymous post-its, anonymous poll, silent writing.") });
    if (s.technicalRestrictions > 65 && s.collaborationSyncAsync < 30) d.push({ type: "warn", title: L("Restricții tehnice + lucru sincron = blocaj hibrid", "Technical restrictions + Sync = hybrid blockage"), detail: L("Lucrul sincron cere tehnologie care să țină.", "Sync needs technology that holds up."), fix: L("Mută o parte din colaborare pe asincron (board Miro pregătit dinainte) sau simplifică instrumentele.", "Move part of the collaboration to Async (pre-populated Miro board) or simplify the tools.") });
    if (s.digitalLiteracy < 40 && s.toolsMode === "online") d.push({ type: "warn", title: L("Competențe digitale scăzute + instrumente digitale = excluziune", "Low literacy + Digital tools = exclusion"), detail: L("O parte din grup rămâne pe dinafară.", "Part of the group gets left out."), fix: L("Adaugă un ghid de 2 min, lucru în perechi de sprijin sau o variantă pe hârtie (plus foto).", "Add a 2-min guide, a buddy system, or a low-tech option (paper + photo).") });
    if (!s.camerasOn && s.workspace !== "offline" && s.groupMix > 60) d.push({ type: "tip", title: L("Camere oprite = pierzi semnalele nonverbale", "Cameras off = you lose nonverbal signals"), detail: L("Heterogen + camere stinse = ghicești starea.", "Mixed group + cameras off = you're guessing the mood."), fix: L("Cere camerele pornite la check-in/check-out sau folosește sondaje și emoji ca indicator.", "Ask for cameras on at check-in/out or use polls/emoji as a proxy.") });
    if (s.assertiveness > 70 && s.cooperativeness < 30) d.push({ type: "warn", title: L("Intervenție de tip Competiție — rar utilă, cost mare", "Competing intervention — rarely useful, high cost"), detail: L("Assertiv mare + cooperare mică = câștigi bătălia, pierzi încrederea.", "High assertiveness + low cooperation = you win the battle, lose the trust."), fix: L("Folosește doar în criză sau decizie urgentă. Altfel mută spre Colaborare.", "Use only in a crisis/urgent decision. Otherwise move toward Collaborating.") });
    if (s.assertiveness < 30 && s.cooperativeness < 30) d.push({ type: "warn", title: L("Intervenție de tip Evitare — grupul îți simte lipsa", "Avoiding intervention — the group feels the absence"), detail: L("Eviti conflictul, dar grupul rămâne blocat.", "You avoid conflict, but the group stays stuck."), fix: L("Crește una dintre axe. Cel mai sigur: Colaborare (ambele sus).", "Raise one of the axes. Safest: Collaborating (both high).") });
    if (s.taskInstruction < 30 && s.groupSize === "large" && s.freedomControl < 30) d.push({ type: "risk", title: L("Instrucțiuni vagi + grup mare + libertate = haos", "Fuzzy instructions + large group + freedom = chaos"), detail: L("Fiecare înțelege altceva.", "Everyone understands something different."), fix: L("Fă instrucțiunea precisă sau împarte în grupuri mici cu o sarcină clară.", "Make the instruction precise or split into small groups with a clear brief.") });
    if (s.sponsorInfluence > 65 && s.responsibilityDecision < 40) d.push({ type: "warn", title: L("Sponsor influent + Decizie la facilitator = conflict de rol", "Influential sponsor + Decision with facilitator = role conflict"), detail: L("Sponsorul trage sfori, tu ești tras la răspundere.", "The sponsor pulls the strings, you're held accountable."), fix: L("Clarifică contractul: decizia → la participanți sau sponsor, tu ții procesul.", "Clarify the contract: DECISION → participants/sponsor, you hold the process.") });
    if (s.inclusionNeuro < 40 && s.extraIntro < 30) d.push({ type: "tip", title: L("Neurodiversitate puțin acoperită — risc de design pentru extravertiți", "Low neurodiversity — risk of an extravert design"), detail: L("Design-ul favorizează extravertiții rapizi.", "The design favours fast extraverts."), fix: L("Adaugă timp de procesare, instrucțiuni scrise, opțiune anonimă.", "Add processing time, written instructions, an anonymous option.") });
    if (s.liquidTime < -10) d.push({ type: "warn", title: L(`Marja de timp ${s.liquidTime} min — ești în urmă`, `Liquid time ${s.liquidTime} min — you're behind`), detail: L("Presiunea timpului va tăia din calitatea închiderii.", "Time pressure will cut into the quality of the closing."), fix: L("Taie acum o secțiune care nu e critică, păstrează debrief-ul.", "Cut a non-critical section now, keep the Debrief.") });
    if (s.liquidTime > 15) d.push({ type: "tip", title: L(`Marja de timp +${s.liquidTime} min — ai rezervă`, `Liquid time +${s.liquidTime} min — you have a buffer`), detail: L("Poți adânci reflecția sau adăuga un check-out.", "You can deepen the reflection or add a check-out."), fix: L("Folosește rezerva pentru un 'Now What' concret.", "Use the buffer for a concrete Now What.") });
    if (s.maturityLevel < 35) d.push({ type: "check", title: L("Nivel Cultură/Strategie — nu e doar un workshop", "Culture/Strategy maturity — it's not just a workshop"), detail: L("Lucrezi la nivel de cultură/strategie, nu doar activitate.", "You're working at culture/strategy level, not just an activity."), fix: L("Asigură follow-up: sponsori, artefacte, ritualuri. Altfel efectul se evaporă.", "Secure follow-up: sponsors, artefacts, rituals. Otherwise the effect evaporates.") });
  }

  if (s.workspace !== "offline") d.push({ type: "check", title: L("Verificare tehnică obligatorie", "Tech check required"), detail: L(`Spațiu ${s.workspace === 'online' ? 'ONLINE' : 'MIXT'} — testează audio, sălile separate, Miro.`, `Workspace ${s.workspace.toUpperCase()} — test audio, breakouts, Miro.`), fix: L("15 min de probă tehnică, cu un participant pilot.", "15-min tech check with a pilot.") });
  if (s.ventilation < 40) d.push({ type: "check", title: L("Ventilație slabă", "Poor ventilation"), detail: L("CO2 mare = concentrare prăbușită.", "High CO2 = collapsed concentration."), fix: L("Aerisește la fiecare pauză.", "Air the room at every break.") });
  if (d.filter(x => x.type === "risk").length === 0) d.push({ type: "tip", title: L("Design coerent ✅", "Coherent design ✅"), detail: L("Nicio incoerență majoră.", "No major inconsistencies."), fix: L("Parcurge lista de verificare înainte de livrare.", "Run the checklist before delivery.") });
  return d;
}

const PLACE: Record<Workspace, string> = { offline: "physical", mixed: "mixed", online: "digital" };
const GROUP: Record<GroupSize, string> = { solo: "1", pair: "2", small: "5-8", large: "9+" };

function checklist(s: MixerState, isPro: boolean, L: Tr, val: (v: string) => string): string[] {
  const c: string[] = [];
  c.push(L(`Spațiu: intimitate ${s.privacy > 60 ? "privat ✓" : "public — asigură confidențialitate"}, mobilitate ${s.flexibility > 50 ? "flexibil" : "rigid — cere scaune mobile"}`, `Space: Privacy ${s.privacy > 60 ? "private ✓" : "public — ensure confidentiality"}, Flex ${s.flexibility > 50 ? "flexible" : "rigid — ask for movable chairs"}`));
  if (isPro) c.push(L(`Hibrid: Participanți ${val(PLACE[s.workspaceParticipants])} · Facilitator ${val(PLACE[s.workspaceFacilitator])} · Instrumente ${val(PLACE[s.toolsMode])} ${s.camerasOn ? "· Camere pornite" : "· Camere oprite — pregătește un sondaj"} · Perete liber ${s.wallSpace > 60 ? "mult" : "limitat — adu coli mari"}`, `Hybrid: Participants ${PLACE[s.workspaceParticipants]} · Facilitator ${PLACE[s.workspaceFacilitator]} · Tools ${PLACE[s.toolsMode]} ${s.camerasOn ? "· Cameras ON" : "· Cameras OFF — prepare a proxy poll"} · Wall space ${s.wallSpace > 60 ? "plenty" : "limited — bring large sheets"}`));
  c.push(L(`Logistică: marker ${s.penThickness > 60 ? "gros" : "subțire — ia 6mm+"} · muzică ${val(s.music)}, volum ${s.volume}%${isPro ? ` · aspect ${s.lookFeel > 50 ? "brut (autentic)" : "finisat"}` : ""}`, `Logistics: Marker ${s.penThickness > 60 ? "thick" : "thin — get 6mm+"} · Music ${s.music} vol ${s.volume}%${isPro ? ` · Look & Feel ${s.lookFeel > 50 ? "rough (authentic)" : "polished"}` : ""}`));
  if (isPro) c.push(L(`Accesibilitate: ${s.accessibility} · Incluziune F${s.inclusionPhysical}/N${s.inclusionNeuro}/S${s.inclusionSocial} · Anonimitate ${s.anonymity > 50 ? "mare — pregătește post-it anonim" : "mică"}`, `Accessibility: ${s.accessibility} · Inclusion P${s.inclusionPhysical}/N${s.inclusionNeuro}/S${s.inclusionSocial} · Anonymity ${s.anonymity > 50 ? "high — prepare anonymous post-its" : "low"}`));
  c.push(L(`Grup: ${GROUP[s.groupSize]} pers. · Energie ${val(s.energy)} · Mix ${s.groupMix > 60 ? "eterogen" : "omogen"} · Energia ta ${s.fuelFacilitator}% / grup ${s.fuelParticipants}%`, `Group: ${s.groupSize} · Energy ${s.energy} · Mix ${s.groupMix > 60 ? "heterogeneous" : "homogeneous"} · Fuel you ${s.fuelFacilitator}% / group ${s.fuelParticipants}%`));
  if (isPro) c.push(`${L("Spațiu sigur", "Safe Space")} ${s.safeSpace} · ${L("Miză", "Stakes")} ${s.stakes} ${s.safeSpace < 50 && s.stakes > 60 ? L("⚠️ RISC — crește siguranța!", "⚠️ RISK — raise safety!") : "✓"}`);
  c.push(L(`Timp: ${s.timeBox > 70 ? "Ambițios — taie 1 subiect" : L("Echilibrat", "Balanced")} · Marjă ${s.liquidTime >= 0 ? `+${s.liquidTime} rezervă` : `${s.liquidTime} în urmă`} · ${s.contentDepth > 60 ? "profunzime" : "lărgime"}`, `Time: ${s.timeBox > 70 ? "Ambitious — cut 1 topic" : "Balanced"} · Liquid ${s.liquidTime >= 0 ? `+${s.liquidTime} buffer` : `${s.liquidTime} behind`} · ${s.contentDepth > 60 ? "depth" : "breadth"}`));
  if (isPro) c.push(L(`Contract: influența sponsorului ${s.sponsorInfluence} · Decizie ${s.responsibilityDecision > 60 ? "la facilitator" : "la sponsor/grup"} — clarificat?`, `Contract: Sponsor influence ${s.sponsorInfluence} · Decision ${s.responsibilityDecision > 60 ? "with the facilitator" : "with sponsor/group"} — clarified?`));
  c.push(L(`Închidere: PARC pe ${val(s.parc).toUpperCase()} → pas concret 'Now What' pentru fiecare`, `Closing: PARC on ${s.parc.toUpperCase()} → a concrete Now What step for everyone`));
  return c;
}

function suggestMethods(s: MixerState, L: Tr): { name: string; why: string; when: string }[] {
  const m: { name: string; why: string; when: string }[] = [];
  if (s.activityGoal === "divergent") { m.push({ name: "1-2-4-All", why: L("Divergență fără dominare", "Divergence without domination"), when: L("Început de generare", "Idea kick-off") }); m.push({ name: "25/10 Crowd Sourcing", why: L("Filtrează rapid", "Filters fast"), when: L("După divergență", "After divergence") }); }
  if (s.activityGoal === "groan") { m.push({ name: "What / So What / Now What", why: L("Structurează disconfortul", "Structures the discomfort"), when: L("În zona de tensiune", "In the groan") }); m.push({ name: "TRIZ", why: L("Sparge blocajul", "Breaks the deadlock"), when: L("Blocaj 'nu se poate'", "'It can't be done' block") }); }
  if (s.activityGoal === "convergent") m.push({ name: "Dot Voting + 15% Solutions", why: L("Convergență + acțiune", "Convergence + action"), when: L("Ultimele 30 min", "Last 30 min") });
  if (s.energy === "low") m.push({ name: "Impromptu Networking", why: L("Energie fără cringe", "Energy without cringe"), when: L("Primele 10 min", "First 10 min") });
  if (s.bodyBrain > 60) m.push({ name: "Yes, And (Improv)", why: L("Corp + creativitate", "Body + creativity"), when: L("Încălzire", "Warm-up") });
  if (s.extraIntro > 60 || s.anonymity > 60) m.push({ name: "Silent Brainstorm + Conversation Café", why: L("Voce introvertiților", "A voice for introverts"), when: L("Idei sensibile", "Sensitive ideas") });
  if (s.groupMix > 65) m.push({ name: "Fishbowl", why: L("Diversitate vizibilă", "Visible diversity"), when: L("Teme sensibile", "Sensitive topics") });
  if (s.safeSpace < 50) m.push({ name: "Conversation Café / Circle Way", why: L("Crește siguranța", "Raises safety"), when: L("Subiecte cu miză", "High-stakes topics") });
  if (m.length === 0) m.push({ name: "World Café", why: L("Versatil", "Versatile"), when: L("Alegere sigură", "Safe default") });
  return m.slice(0, 4);
}

// ─── INFO DATA ──────────────────────────────────────────────
const INFO_DATA: Record<string, { title: string; what: string; why: string; how: string; tip: string; example?: string }> = {
  "Relative Status": { title: "Status relativ — poziția ta în cameră", what: "Cât de sus sau jos te poziționezi față de grup. Ridicat = puține cuvinte, ton jos, mișcare lentă, ocupi spațiu. Scăzut = multe cuvinte, ton înalt, mișcare rapidă, lași spațiu.", why: "Statusul controlează cine vorbește. Cel ridicat închide grupul (bun în criză sau la decizie), cel scăzut îl deschide (bun la co-creare).", how: "Începe la mijloc. Dacă grupul e tăcut → coboară (mai cald, mai aproape). Dacă e haotic → urcă (mai lent, mai ferm).", tip: "Schimbă statusul conștient în timpul sesiunii, nu rămâne blocat într-unul.", example: "Ex: la o retrospectivă sensibilă → scăzut. La o decizie cu termen limită → ridicat." },
  "Charisma Model": { title: "Carisma — Pisica și Câinele", what: "Pisica = credibilitate (competență, distanță respectuoasă). Câinele = simpatie (căldură, apropiere). Carisma = ambele sus.", why: "Grupul te urmează dacă ești și credibil, și simpatic. Doar Pisica = rece. Doar Câinele = drăguț, dar neconvingător.", how: "Pisica: postură dreaptă, date concrete, limbaj precis. Câinele: zâmbet, umor, vulnerabilitate. Țintește cadranul verde (ambele peste 55).", tip: "Calibrează după miză: miză mare → mai multă Pisică. Nevoie de încredere → mai mult Câine." },
  "Intervention Strategies": { title: "Strategii de intervenție — Thomas-Kilmann", what: "5 strategii pe 2 axe: asertivitate (cât îți impui nevoile) și cooperare (cât ajuți grupul).", why: "Fiecare intervenție e o alegere strategică. Colaborarea (ambele sus) e ideală, dar uneori ai nevoie de Competiție (criză) sau Evitare (pauză).", how: "Mută punctul pe matrice. Colaborare = co-creați. Competiție = decizi tu. Cedare = lași de la tine. Evitare = amâni. Compromis = împarți la jumătate.", tip: "Cel mai des greșit: Evitare când grupul are nevoie de claritate. În zona de tensiune → Colaborare.", example: "Conflict de valori? → Colaborare. Termen de 10 min? → Competiție." },
  "Listening": { title: "Ascultarea — niveluri", what: "Interioară = îți asculți propria voce (planul). Concentrată = asculți o persoană. Globală = asculți sistemul (energia, dinamica).", why: "Facilitatorii rămân blocați în ascultarea interioară (urmăresc agenda) și pierd ce se întâmplă în cameră.", how: "Începe cu interioară (pregătire), apoi concentrată (unu la unu), apoi globală (citești sala). În MONITOR, sliderul FOCUS îți arată unde ești.", tip: "Când simți că forțezi agenda, ești în ascultare interioară. Treci pe globală: ce nu se spune?" },
  "Asking Questions": { title: "Întrebările", what: "Închise = claritate, răspuns scurt. Deschise = explorare. Provocatoare = declanșează o revelație, schimbă perspectiva.", why: "Tipul întrebării determină tipul gândirii. Divergență cu întrebări închise = eșec.", how: "Divergent → provocatoare ('Ce ar fi dacă am dărâma tot și am lua-o de la zero?'). Convergent → închise ('Sunteți de acord cu X?').", tip: "Întrebarea provocatoare are tensiune productivă: nu e confortabilă, dar deschide." },
  "Task Instruction": { title: "Instrucțiunea sarcinii — vagă sau precisă", what: "Vagă = invită la interpretare și creativitate. Precisă = invită la conformare și execuție.", why: "Instrucțiuni vagi la un grup mare = haos (fiecare înțelege altceva). Instrucțiuni precise la un grup creativ = omoară ideile.", how: "Divergență + grup mic → vagă ('Explorați cum vreți'). Convergență + grup mare → precisă ('În 7 min, scrieți 3 idei pe un post-it galben').", tip: "Test: poți repeta instrucțiunea identic după 10 secunde? Dacă nu, e vagă." },
  "Workspace": { title: "Spațiul de lucru — unde sunteți", what: "Fizic / Hibrid / Digital — separat pentru participanți, facilitator și instrumente (PRO).", why: "Hibridul e noua normalitate. Dacă participanții sunt în sală, dar tu ești online, dinamica se schimbă radical.", how: "În varianta Clasic alegi unul. În PRO setezi separat. Dacă oricare e hibrid → parcurge verificarea tehnică și secțiunea Spațiul online.", tip: "Regula de aur în hibrid: dacă unul e la distanță, toți sunt la distanță (fiecare pe laptopul lui)." },
  "Physical Room Dynamics": { title: "Dinamica sălii", what: "8 parametri ai spațiului fizic: intimitate, tavan, așezare, mobilitate, mobilier, lumină, temperatură, aer + perete liber și neobișnuit (PRO).", why: "Spațiul e al treilea facilitator. O sală rigidă cu tavan jos și lumină artificială obosește grupul înainte să începi.", how: "Intimitate mare → subiecte sensibile. Lumină naturală → energie. Mobilitate mare → mută mesele în cerc. Spațiu neobișnuit → creativitate, dar poate inhiba.", tip: "Cu 30 de minute înainte: verifică temperatura, aerisirea și intimitatea. Acestea trei strică cel mai des un workshop." },
  "Online Space": { title: "Spațiul online (PRO)", what: "Competențe digitale, restricții tehnice, sincron sau asincron, camere și microfoane.", why: "Un grup cu competențe digitale scăzute + instrumente complexe = excluziune. Restricții mari + sincron = blocaj.", how: "Competențe scăzute → simplifică instrumentul sau fă un tutorial de 2 min. Sincron = toți în direct. Asincron = board pregătit, fiecare lucrează când poate.", tip: "Hibrid reușit: 70% pregătire asincronă + 30% decizie sincron." },
  "Tools & Templates": { title: "Instrumente și șabloane (PRO)", what: "Aspect, specific sau generic, accesibilitate, marker, mărimea hârtiei.", why: "Un șablon prea finisat inhibă (oamenii nu vor să strice ceva frumos). Unul prea brut pare neprofesionist.", how: "Divergență → brut, generic, hârtie mare. Convergență → finisat, specific, hârtie mică. Accesibilitatea mereu peste 60.", tip: "Markerul gros (NOI) se vede de la 3 m și invită la contribuție colectivă. Cel subțire (EU) e pentru detaliu individual." },
  "Music": { title: "Muzica", what: "Relaxare / Înviorare / Motivare + familiaritate + volum.", why: "Muzica setează energia mai rapid decât orice instrucțiune. Familiar = confort, nefamiliar = curiozitate.", how: "Sosire și reflecție → relaxare. Tranziție → înviorare. Energizer → motivare. Introvertiți → volum 30-40.", tip: "Fără muzică în divergența profundă — distrage. Cu muzică în pauze și la lucrul individual." },
  "PARC Model": { title: "Modelul PARC", what: "Plan → Acțiune → Reflecție → Conectare — ciclul învățării experiențiale.", why: "Majoritatea workshopurilor rămân la Plan și Acțiune și sar peste Reflecție (unde se întâmplă învățarea).", how: "Setează unde vrei greutatea. Descoperire → Conectare + Plan. Training → Acțiune + Reflecție. Retrospectivă → Reflecție.", tip: "La finalul fiecărei acțiuni, 1 minut de reflecție — 'Ce observați?' — dublează retenția." },
  "Motivation Focus": { title: "Motivația — Șopârla, Maimuța, Eu", what: "Șopârla = siguranță (creierul reptilian). Maimuța = apartenență (sistemul limbic). Eu = sens și autonomie (neocortex).", why: "Dacă Șopârla nu se simte în siguranță, Maimuța și Eu nu se activează. Nu poți cere creativitate unui grup speriat.", how: "Începe mereu cu Șopârla (reguli, intimitate, check-in). Apoi Maimuța (conexiune). Apoi Eu (provocare cu sens).", tip: "Semne că Șopârla e activă: liniște, brațe încrucișate, glume de evitare. Răspuns: fă spațiul mai sigur, scade miza." },
  "Work Dynamics": { title: "Dinamica de lucru", what: "Mărimea grupului (1 / 2 / 5-8 / 9+) + energia (scăzută / medie / ridicată).", why: "Mărimea grupului determină metoda. 9+ cu libertate = haos. 2 cu control = sufocare.", how: "Solo → reflecție. Perechi → siguranță. 5-8 → ideal pentru co-creare. 9+ → structură puternică (World Café).", tip: "Energia nu e noroc — se proiectează. Scăzută dimineața? Pornește cu Impromptu Networking, nu cu o prezentare." },
  "Ways of Working": { title: "Modul de lucru", what: "Lent și sigur ↔ rapid și departe + 3 moduri: consens, co-creare, diversitate.", why: "Eterogen + consens = consens fals. Omogen + diversitate = pierdere de timp.", how: "Lent și sigur → consens (toți de acord). Rapid și departe → diversitate (colectezi perspective, nu decizi). Co-crearea = combinație.", tip: "Întreabă grupul: 'Vreți să mergeți în siguranță sau să ajungeți departe?' — îi faci coresponsabili." },
  "Time + Content": { title: "Timp și conținut", what: "5 slidere: timp alocat, lărgime sau profunzime, extraversie sau introversie, cantitate sau calitate, atașament.", why: "Cel mai des conflict: timp ambițios + profunzime + calitate = imposibil.", how: "Ambițios + lărgime + cantitate = sprint. Generos + profunzime + calitate = aprofundare. Introversie mare → timp de scris.", tip: "Regula 50/50: dacă pui timp ambițios, taie conținut la jumătate." },
  "Group Mix": { title: "Componența grupului", what: "Omogen ↔ eterogen. Lent și sigur sau rapid și departe.", why: "Omogen = rapid, sigur, dar fără idei noi. Eterogen = multe idei, dar conflicte și nevoie de timp.", how: "Mix mare + timp scurt → structurează strâns (1-2-4-All). Mix mic + timp lung → poți lăsa să curgă liber.", tip: "Heterogenitatea nu e doar funcție — e și stil de gândire, cultură, senioritate." },
  "Freedom within Structure": { title: "Libertate în structură", what: "Câtă libertate dai în structură: libertate ↔ control + 6 perechi explorare / optimizare.", why: "Libertatea fără structură = anxietate. Structura fără libertate = plictiseală.", how: "Începe cu libertate (explorați, construiți pe idei) → apoi control (optimizați, țineți planul). Mută sliderul în timpul sesiunii.", tip: "În MONITOR, marjă de timp negativă → mută spre Control ca să recuperezi." },
  "Activity Goal": { title: "Scopul activității", what: "Divergent (generezi) → zona de tensiune (disconfort creativ) → convergent (alegi).", why: "În zona de tensiune se întâmplă magia — și tot acolo majoritatea facilitatorilor sar prea repede la soluții.", how: "Divergent: cantitate înaintea calității. Tensiune: normalizeaz-o ('e normal să fie inconfortabil'). Convergent: criterii clare.", tip: "Nu sări peste tensiune! Dacă grupul nu e inconfortabil 5-10 minute, n-ați mers destul de departe." },
  "Facilitation Cycle": { title: "Ciclul facilitării", what: "Introducere → Start → Ghidaj din mers → Final → Debrief.", why: "Majoritatea ratează introducerea (cadrul) și debrief-ul (învățarea). Rămân doar startul și finalul.", how: "Introducere de 1 minut: 'Ce vom face și de ce'. Ghidaj din mers în timpul activității (în șoaptă). Debrief cu What / So What / Now What.", tip: "Ghidajul din mers e superputerea: intervii fără să oprești grupul." },
  "Activity": { title: "Activitatea", what: "Cât de familiară e metoda, dificultatea, formatul static sau dinamic + jocul (PRO).", why: "Nefamiliară + grea + dinamică pe energie scăzută = eșec garantat.", how: "Începe familiar, ușor, static → apoi crește treptat spre nefamiliar, greu, dinamic.", tip: "Jocul nu e joacă — e permisiunea de a greși. Crește-l când miza e mare." },
  "Activity Mode": { title: "Modul activității", what: "Triunghiul verbal (vorbit, citit) — kinestezic (mișcare, acțiune) — grafic (desen, imagini).", why: "Toți favorizăm un mod. Dacă faci doar verbal, îi pierzi pe kinestezici și vizuali.", how: "Amestecă: 40% verbal, 30% grafic, 30% kinestezic. În hibrid, graficul devine esențial.", tip: "Întreabă: 'Cum desenați asta?' — activezi alt creier." },
  "Maturity Model": { title: "Nivelul de maturitate", what: "Cultură → Strategie → Proiect → Workshop → Activitate → Moment.", why: "Un workshop nu schimbă cultura. Dacă lucrezi la nivel de cultură, ai nevoie de urmărire luni de zile, nu ore.", how: "Setează nivelul real. Cultură sau strategie → planifică artefacte, ritualuri, sponsori. Activitate sau moment → poți livra punctual.", tip: "Cel mai des supraevaluat: credem că schimbăm cultura când de fapt facem o activitate." },
  "Intention": { title: "Intenția", what: "Focus pe muncă ↔ focus pe oameni.", why: "Workshopurile eșuează când intenția reală (oamenii) nu e aliniată cu cea declarată (munca).", how: "Muncă = livrabil concret. Oameni = relații, încredere. Ambele sunt valide — dar alege conștient.", tip: "Întreabă sponsorul: 'Vreți un plan sau o echipă care are încredere să execute planul?'" },
  "Responsibility / Contract": { title: "Responsabilități / Contract", what: "Cine e responsabil: participant ↔ facilitator, pe 6 dimensiuni + influența sponsorului.", why: "Conflictul facilitator-sponsor vine din contract neclar: cine decide ce.", how: "Înainte de eveniment, parcurge fiecare slider cu sponsorul. Obiectivele, timpul și decizia sunt de obicei la participanți. Incluziunea, mereu la facilitator.", tip: "Dacă influența sponsorului e peste 60 și decizia e la facilitator → conflict garantat. Mută decizia la grup." },
  "Inclusion": { title: "Incluziunea", what: "Fizică / neurodiversitate / socială + anonimitate.", why: "Un design care ignoră incluziunea exclude tacit 20-30% din grup.", how: "Fizică: acces în sală, pauze. Neurodiversitate: timp de procesare, instrucțiuni scrise. Socială: cine vorbește? Anonimitate mare → post-it anonim, sondaj anonim.", tip: "Anonimitatea e superputerea la miză mare: scoate ierarhia din cameră." },
  "Monitor": { title: "Monitor — ce urmărești în direct", what: "Energie (tu și grupul), spațiu sigur și miză, armonie, productivitate, progres, ceas și marjă de timp, focus, harta implicării.", why: "Facilitarea nu e despre plan — e despre a citi în direct ce se întâmplă și a ajusta.", how: "La fiecare 20 de minute verifică energia. Dacă spațiul e puțin sigur și miza e mare → intervino. Marjă negativă → taie o secțiune, păstrează debrief-ul.", tip: "Setează-ți alarme: 'La minutul 45 verific energia grupului'." },
  "Engagement Map": { title: "Harta implicării", what: "Hartă 2x2: implicare (sus) ↔ dezangajare (jos) pe verticală, rezistență (stânga) ↔ susținere (dreapta) pe orizontală. Fiecare punct = un participant sau un subgrup.", why: "Îți arată în direct unde e grupul: sus-dreapta = implicați și susținători (ideal), jos-stânga = dezangajați și rezistenți (alarmă).", how: "Trage punctele pe hartă în timpul sesiunii. Grupate sus-dreapta → mergi mai departe. Puncte jos-stânga → oprește-te și adresează.", tip: "Nu eticheta oameni — mută puncte pentru subgrupuri ('cei trei din colț par jos-stânga')." },
};

// ─── INFO MODAL ─────────────────────────────────────────────
function InfoModal({ infoKey, onClose }: { infoKey: string | null; onClose: () => void }) {
  const { t, lang } = useLang();
  if (!infoKey || !INFO_DATA[infoKey]) return null;
  const d = (lang === "en" && INFO_DATA_EN[infoKey]) || INFO_DATA[infoKey];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1a1d24] border border-[#2e3440] rounded-2xl max-w-[520px] w-full p-6 shadow-2xl max-h-[85vh] overflow-auto">
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#232731] border border-[#2e3440] flex items-center justify-center text-[#8b92a8] hover:text-white">✕</button>
        <div className="text-[11px] font-black tracking-[0.12em] text-[#ff8c2a] mb-1">{t.guideLabel}</div>
        <h3 className="text-lg font-black leading-tight pr-6">{d.title}</h3>
        <div className="mt-4 space-y-3 text-sm leading-relaxed">
          <div><span className="font-bold text-[#ffd166]">{t.what}</span> <span className="text-[#cbd5e1]">{d.what}</span></div>
          <div><span className="font-bold text-[#ffd166]">{t.why}</span> <span className="text-[#cbd5e1]">{d.why}</span></div>
          <div><span className="font-bold text-[#ffd166]">{t.how}</span> <span className="text-[#cbd5e1]">{d.how}</span></div>
          {d.example && <div className="bg-[#0f1115] border border-[#1e222b] rounded-lg p-2.5 text-xs text-[#8b92a8]">{d.example}</div>}
          <div className="bg-[#ff8c2a]/10 border border-[#ff8c2a]/20 rounded-lg p-2.5 text-xs"><span className="font-bold text-[#ff8c2a]">💡 {t.tip}</span> <span className="text-[#e8eaf0]">{d.tip}</span></div>
        </div>
        <button onClick={onClose} className="mt-4 w-full py-2.5 rounded-lg bg-[#ff8c2a] text-[#111] font-black text-sm">{t.gotIt}</button>
      </div>
    </div>
  );
}

// ─── ENGAGEMENT MAP ───────────────────────────────────────
function EngagementMap({ points, onChange }: { points: { x: number; y: number; id: number }[]; onChange: (pts: { x: number; y: number; id: number }[]) => void }) {
  const L = useL();
  const tr = useTr();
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
        <div className="absolute -top-0 left-1/2 -translate-x-1/2 text-[8px] tracking-widest font-bold text-[#22c55e] bg-[#0f1115] px-1">{tr("ENGAGEMENT")}</div>
        <div className="absolute -bottom-0 left-1/2 -translate-x-1/2 text-[8px] tracking-widest font-bold text-[#8b92a8] bg-[#0f1115] px-1">{tr("DISENGAGEMENT")}</div>
        <div className="absolute top-1/2 -left-1 text-[8px] tracking-widest font-bold text-[#ef4444] -rotate-90 bg-[#0f1115] px-1">{tr("RESISTANCE")}</div>
        <div className="absolute top-1/2 -right-1 text-[8px] tracking-widest font-bold text-[#22c55e] rotate-90 bg-[#0f1115] px-1">{tr("SUPPORT")}</div>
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
        <div className="absolute bottom-1 right-1 text-[8px] text-[#8b92a8] bg-black/50 px-1 rounded">{L("clic = adaugă · trage = mută", "click = add · drag = move")}</div>
      </div>
      <div className="flex gap-1.5">
        <button onClick={() => onChange(points.slice(0, -1))} disabled={points.length === 0} className="flex-1 py-1 rounded bg-[#1a1d24] border border-[#2e3440] text-xs text-[#8b92a8] disabled:opacity-40">{L("− scoate", "− remove")}</button>
        <button onClick={() => onChange([])} className="flex-1 py-1 rounded bg-[#1a1d24] border border-[#2e3440] text-xs text-[#8b92a8]">{L("resetează", "reset")}</button>
        <span className="text-[10px] text-[#8b92a8] flex items-center">{points.length} {L("puncte", "points")}</span>
      </div>
      <div className="text-[10px] leading-tight text-[#8b92a8] bg-[#0f1115] rounded p-1.5 border border-[#1e222b]">
        <span className="text-[#22c55e] font-bold">{L("Sus-dreapta = ideal", "Top-right = ideal")}</span> {L("(implicați și susținători).", "(engaged + supportive).")} <span className="text-[#ef4444] font-bold">{L("Jos-stânga = alarmă", "Bottom-left = alarm")}</span> {L("(dezangajați și rezistenți)", "(disengaged + resistant)")} {L("→ oprește și adresează.", "→ stop and address it.")}
      </div>
    </div>
  );
}

// ─── THOMAS-KILMANN MATRIX ────────────────────────────────
function ThomasMatrix({ assertiveness, cooperativeness, onChange }: { assertiveness: number; cooperativeness: number; onChange: (a: number, c: number) => void }) {
  const tr = useTr();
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
          <div className="border-r border-b border-[#1e222b] flex items-center justify-center text-[9px] font-bold tracking-wide text-[#ef4444]/70 bg-[#ef4444]/5">{tr("COMPETING")}</div>
          <div className="border-b border-[#1e222b] flex items-center justify-center text-[9px] font-bold tracking-wide text-[#22c55e]/80 bg-[#22c55e]/10">{tr("COLLABORATING")}</div>
          <div className="border-r border-[#1e222b] flex items-center justify-center text-[9px] font-bold tracking-wide text-[#8b92a8]/70">{tr("AVOIDING")}</div>
          <div className="flex items-center justify-center text-[9px] font-bold tracking-wide text-[#3b82f6]/70 bg-[#3b82f6]/5">{tr("ACCOMMODATING")}</div>
        </div>
        <div className="absolute top-1/2 left-0 right-0 h-px bg-[#2e3440]/60" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#2e3440]/60" />
        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-[#ff8c2a] rounded-full -translate-x-1/2 -translate-y-1/2 border border-white/50" />
        <div className="absolute text-[7px] font-bold text-[#8b92a8] left-1/2 -translate-x-1/2 top-1 text-center bg-black/40 px-1 rounded">{tr("COMPROMISING")}</div>
        <div
          onMouseDown={() => setDragging(true)}
          onTouchStart={() => setDragging(true)}
          className="absolute w-4 h-4 rounded-full bg-[#ffd166] border-2 border-white shadow-[0_0_10px_rgba(255,209,102,0.6)] cursor-grab active:cursor-grabbing z-10"
          style={{ left: `${assertiveness}%`, bottom: `${cooperativeness}%`, transform: "translate(-50%, 50%)" }}
        />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[8px] tracking-widest font-bold text-[#8b92a8] bg-[#0f1115] px-1">{tr("ASSERTIVENESS →")}</div>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 -rotate-90 text-[8px] tracking-widest font-bold text-[#8b92a8] bg-[#0f1115] px-1 origin-center">{tr("COOPERATIVENESS →")}</div>
      </div>
      <div className={`text-xs font-black text-center py-1 rounded border ${label.includes("Collaborating") ? "bg-[#22c55e] text-white border-[#22c55e]" : label === "Competing" ? "bg-[#ef4444] text-white border-[#ef4444]" : "bg-[#1a1d24] text-[#ffd166] border-[#2e3440]"}`}>{tr(label)}</div>
      <div className="grid grid-cols-2 gap-2">
        <HSlider low="low" high="high" value={assertiveness} onChange={(v) => onChange(v, cooperativeness)} />
        <HSlider low="low" high="high" value={cooperativeness} onChange={(v) => onChange(assertiveness, v)} />
      </div>
    </div>
  );
}

// ─── ATOMS ──────────────────────────────────────────────────
function ButtonGroup({ value, options, onChange }: { value: string; options: { v: string; label: string }[]; onChange: (v: string) => void }) {
  const tr = useTr();
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button key={o.v} onClick={() => onChange(o.v)} className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold tracking-wide border transition-all ${value === o.v ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a] shadow-[0_0_10px_rgba(255,140,42,0.4)]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440] hover:border-[#3a4152] hover:text-[#e8eaf0]"}`}>{tr(o.label)}</button>
      ))}
    </div>
  );
}
function HSlider({ label, low, high, value, onChange }: { label?: string; low: string; high: string; value: number; onChange: (n: number) => void }) {
  const tr = useTr();
  return (
    <div className="space-y-1.5">
      {label && <div className="text-[10px] tracking-[0.08em] font-bold text-[#8b92a8]">{tr(label)}</div>}
      <div className="relative h-1.5 bg-[#0f1115] rounded-full border border-[#1e222b]">
        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#ff8c2a] to-[#ffd166] rounded-full" style={{ width: `${value}%` }} />
        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#ffd166] border-2 border-white rounded-full shadow-md" style={{ left: `calc(${value}% - 7px)` }} />
        <input type="range" min={0} max={100} value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="absolute inset-0 w-full h-full opacity-0" />
      </div>
      <div className="flex justify-between text-[10px] tracking-wide">
        <span className={value < 35 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>{tr(low)}</span>
        <span className={value > 65 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>{tr(high)}</span>
      </div>
    </div>
  );
}
function VSliders({ items, onChange }: { items: { label: string; low: string; high: string; value: number; key: keyof MixerState }[]; onChange: (k: keyof MixerState, v: number) => void }) {
  const tr = useTr();
  return (
    <div className="flex gap-1 justify-between">
      {items.map((it) => (
        <div key={String(it.key)} className="flex flex-col items-center gap-1 flex-1">
          <span className="text-[8px] leading-none text-[#8b92a8] text-center h-6 flex items-center">{tr(it.high)}</span>
          <div className="relative w-[18px] h-[72px] bg-[#0f1115] rounded-full border border-[#1e222b] overflow-hidden">
            <div className="absolute bottom-0 left-0 right-0 bg-[#ff8c2a] rounded-full" style={{ height: `${it.value}%` }} />
            <div className="absolute left-1/2 -translate-x-1/2 w-[14px] h-[6px] bg-[#ffd166] border border-white rounded-sm shadow" style={{ bottom: `calc(${it.value}% - 3px)` }} />
            <input type="range" min={0} max={100} value={it.value} onChange={(e) => onChange(it.key, parseInt(e.target.value))} aria-label={tr(it.label)} style={{ writingMode: "vertical-lr", direction: "rtl" }} className="absolute inset-0 w-full h-full opacity-0 cursor-ns-resize" />
          </div>
          <span className="text-[8px] leading-none text-[#8b92a8] text-center">{tr(it.low)}</span>
          <span className="text-[8px] font-bold tracking-wide text-[#ffd166] text-center leading-none">{tr(it.label)}</span>
        </div>
      ))}
    </div>
  );
}
function Module({ title, children, accent, pro, infoKey, onInfo }: { title: string; children: React.ReactNode; accent?: boolean; pro?: boolean; infoKey?: string; onInfo?: (k: string) => void }) {
  const tr = useTr();
  return (
    <div className={`rounded-xl border p-3 space-y-3 ${accent ? "bg-[#1c1a16] border-[#ff8c2a]/30" : "bg-[#232731] border-[#2e3440]"} ${pro ? "ring-1 ring-[#ff8c2a]/20" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-bold tracking-[0.08em] text-[#e8eaf0] flex items-center gap-1.5 flex-1 min-w-0">{tr(title)} {pro && <span className="text-[8px] px-1 py-0.5 rounded bg-[#ff8c2a] text-[#111] font-black tracking-wider shrink-0">PRO</span>}</div>
        <div className="flex items-center gap-1.5 shrink-0">
          {infoKey && INFO_DATA[infoKey] && (
            <InfoButton onClick={() => onInfo?.(infoKey)} />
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
  const { t, lang } = useLang();
  const L = useL();
  const tr = useTr();
  const val = useVal();
  const [isPro, setIsPro] = useState(true);
  const [state, setState] = useState<MixerState>(DEFAULT_STATE);
  const [name, setName] = useState("");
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

  const diagnostics = useMemo(() => analyze(state, isPro, L), [state, isPro, L]);
  const checks = useMemo(() => checklist(state, isPro, L, val), [state, isPro, L, val]);
  const methods = useMemo(() => suggestMethods(state, L), [state, L]);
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
    const playbook = getFacilitationPlaybook(state, lang);
    const personalTips = getPersonalTips(state, false, lang);
    const title = name || t.newDesign;
    const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const locale = lang === "en" ? "en-GB" : "ro-RO";
    const w = window.open("", "_blank");
    if (!w) return;
    const html = `
      <html lang="${lang}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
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
        <h1>FACILITATION MIXER ${isPro ? "PRO 3.1" : "2.0"} — ${esc(title)}</h1>
        <div style="color:#666;font-size:11px">${L("Generat", "Generated")} ${new Date().toLocaleString(locale)} · ${L("Ghid practic personalizat inclus", "Personalised playbook included")}</div>

        <h2>MONITOR</h2>
        <div class="grid">
          <div class="box"><h3>${L("ENERGIE & SIGURANȚĂ", "ENERGY & SAFETY")}</h3>
            <div class="row"><span>${tr("Fuel facilitator")}</span><b>${state.fuelFacilitator}%</b></div>
            <div class="row"><span>${L("Energie participanți", "Participant fuel")}</span><b>${state.fuelParticipants}%</b></div>
            <div class="row"><span>${tr("Safe Space")}</span><b>${state.safeSpace}</b></div>
            <div class="row"><span>${tr("Stakes")}</span><b>${state.stakes}</b></div>
            <div class="row"><span>${tr("Liquid Time")}</span><b>${state.liquidTime > 0 ? "+" : ""}${state.liquidTime} min</b></div>
          </div>
          <div class="box"><h3>${L("FOCUS & PROGRES", "FOCUS & PROGRESS")}</h3>
            <div class="row"><span>${tr("Focus order")}</span><b>${state.focusOrder < 40 ? L("ordinul 1 (observație)", "1st order (observation)") : L("ordinul 2 (interpretare)", "2nd order (interpretation)")}</b></div>
            <div class="row"><span>${tr("Harmony/Progress")}</span><b>${state.harmony}/${state.progress}</b></div>
            <div class="row"><span>${L("Intervenție", "Intervention")}</span><b>${tr("Assert")} ${state.assertiveness} · ${tr("Coop")} ${state.cooperativeness}</b></div>
            <div class="row"><span>${tr("Engagement Map")}</span><b>${state.engagementPoints.length} ${L("puncte", "points")}</b></div>
          </div>
        </div>

        <h2>${L("SETĂRI CONSOLĂ", "CONSOLE SETTINGS")}</h2>
        <div class="grid">
          <div class="box"><h3>${L("01 PREZENȚĂ", "01 PRESENCE")}</h3>
            <div class="row"><span>${tr("Relative Status")}</span><b>${state.relativeStatus}</b></div>
            <div class="row"><span>${tr("Charisma Cat/Dog")}</span><b>${state.charismaCat}/${state.charismaDog}</b></div>
            <div class="row"><span>${tr("Listening/Asking")}</span><b>${val(state.listening)}/${val(state.asking)}</b></div>
            ${isPro ? `<div class="row"><span>${L("Intervenție", "Intervention")}</span><b>${state.assertiveness}/${state.cooperativeness}</b></div><div class="row"><span>${tr("Task Instruction")}</span><b>${state.taskInstruction < 40 ? tr("Fuzzy") : L("Precis", "Precise")}</b></div>` : ""}
          </div>
          <div class="box"><h3>${L("02 SPAȚIU", "02 SPACE")}</h3>
            <div class="row"><span>${tr("Workspace")}</span><b>${val(PLACE[state.workspace])}</b></div>
            ${isPro ? `<div class="row"><span>Hibrid P/F/T</span><b>${val(PLACE[state.workspaceParticipants])}/${val(PLACE[state.workspaceFacilitator])}/${val(PLACE[state.toolsMode])}</b></div><div class="row"><span>${tr("Online")}</span><b>${tr("Literacy")} ${state.digitalLiteracy} · ${tr("Restr")} ${state.technicalRestrictions} · ${tr(state.collaborationSyncAsync < 40 ? "Sync" : "Async")}</b></div>` : ""}
            <div class="row"><span>${tr("Space")}</span><b>${tr("Privacy")} ${state.privacy} · ${tr("Light")} ${tr(state.lighting > 50 ? "natural" : "artificial")}</b></div>
          </div>
          <div class="box"><h3>${L("03 ACTIVITATE", "03 ACTIVITY")}</h3>
            <div class="row"><span>${tr("PARC/Goal")}</span><b>${val(state.parc)}/${val(state.activityGoal)}</b></div>
            <div class="row"><span>${tr("Freedom↔Control")}</span><b>${state.freedomControl}</b></div>
            <div class="row"><span>${tr("Body/Brain/Dynamic")}</span><b>${state.bodyBrain}/${state.dynamicStatic}</b></div>
          </div>
          <div class="box"><h3>${L("04 GRUP & CONTRACT", "04 GROUP & CONTRACT")}</h3>
            <div class="row"><span>${tr("Group")}</span><b>${GROUP[state.groupSize]} · ${val(state.energy)} · Mix ${state.groupMix}</b></div>
            <div class="row"><span>${tr("Time/Content")}</span><b>${tr("Box")} ${state.timeBox} · ${tr("Depth")} ${state.contentDepth}</b></div>
            ${isPro ? `<div class="row"><span>${L("Incluziune F/N/S", "Inclusion P/N/S")}</span><b>${state.inclusionPhysical}/${state.inclusionNeuro}/${state.inclusionSocial} · ${tr("Anon")} ${state.anonymity}</b></div>` : ""}
          </div>
        </div>

        <h2>DIAGNOSTIC</h2>
        ${diagnostics.map(d => `<div class="${d.type === "risk" ? "risk" : d.type === "warn" ? "warn" : "tip"}"><b>${d.title}</b><br>${d.detail}${d.fix ? `<br><i>→ ${d.fix}</i>` : ""}</div>`).join("")}

        <h2>${L("GHID PRACTIC PERSONALIZAT — 3 activități pentru tine", "PERSONALISED PLAYBOOK — 3 activities for you")}</h2>
        <div style="font-size:11px;color:#666;margin-bottom:8px">${L(`Selectate automat în funcție de scopul (${val(state.activityGoal)}), energia (${val(state.energy)}), mix (${state.groupMix > 60 ? "eterogen" : "omogen"}) și spațiul sigur (${state.safeSpace}). Timp total ~ ${playbook.reduce((a,b)=>a+parseInt(b.time),0)} min.`, `Picked automatically for your goal (${state.activityGoal}), energy (${state.energy}), mix (${state.groupMix > 60 ? "heterogeneous" : "homogeneous"}) and safe space (${state.safeSpace}). Total time ~ ${playbook.reduce((a,b)=>a+parseInt(b.time),0)} min.`)}</div>
        ${playbook.map(a => `
          <div class="activity">
            <h3>${a.name} <span style="font-size:10px;font-weight:normal;color:#666;border:1px solid #e5e7eb;border-radius:99px;padding:1px 6px;margin-left:6px">${a.tag}</span></h3>
            <div class="meta"><b>${L("Când", "When")}:</b> ${a.when} · <b>${L("Timp", "Time")}:</b> ${a.time} · <b>${L("Grup", "Group")}:</b> ${a.group} · <b>${L("Materiale", "Materials")}:</b> ${a.materials}</div>
            <ol class="steps">${a.steps.map(s=>`<li>${s}</li>`).join("")}</ol>
            <div style="background:#f0f9ff;border-left:3px solid #0ea5e9;padding:6px 10px;border-radius:6px;font-size:11px"><b>💡 ${L("Sfat de facilitare", "Facilitation tip")}:</b> ${a.facilitationTip}</div>
          </div>
        `).join("")}

        ${personalTips.length ? `<h3>${L("Sfaturi personalizate pentru designul tău", "Personal tips for your design")}</h3><div class="tipbox"><ul>${personalTips.map(t=>`<li>${t}</li>`).join("")}</ul></div>` : ""}

        <h2>${L("VERIFICĂRI SALĂ (bifează înainte de livrare)", "ROOM CHECKLIST (tick before delivery)")}</h2><ul>${checks.map(c => `<li>${c}</li>`).join("")}</ul>

        <div class="footer">
          ${L(
            `<b>Cum folosești ghidul:</b> 1) Alege 1 activitate de deschidere + 1 de lucru + 1 de închidere din cele 3 de mai sus. 2) Rezervă timp pentru zona de tensiune dacă e în plan. 3) După workshop, revino în Mixer și mută Energia + Harta implicării ca să vezi ce ai învățat.<br><br><b>Vrei mai multe resurse?</b> Abonează-te la newsletter-ul de facilitare — primești lunar un nou ghid practic + studii de caz.`,
            `<b>How to use the playbook:</b> 1) Pick 1 opening + 1 working + 1 closing activity from the 3 above. 2) Leave time for the Groan Zone if it's in the plan. 3) After the workshop, come back to the Mixer and move FUEL + the Engagement Map to see what you learned.<br><br><b>Want more resources?</b> Subscribe to the facilitation newsletter — a new playbook + case studies every month.`
          )}
        </div>
        <div style="margin-top:10px;font-size:9px;color:#999">${L("Bazat pe Facilitool (Co-Creation School), licență CC BY 4.0", "Based on Facilitool (Co-Creation School), licensed CC BY 4.0")} — cocreationschool.com/facilitool</div>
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
              <div className="font-black tracking-[-0.02em] leading-none text-[16px]">FACILITATION MIXER <span className={`px-1.5 py-0.5 rounded text-[10px] font-black tracking-wider ml-1 ${isPro ? "bg-[#ff8c2a] text-[#111]" : "bg-[#232731] text-[#8b92a8] border border-[#2e3440]"}`}>{isPro ? "PRO 3.1" : tr("2.0 CLASSIC")}</span></div>
              <div className="text-[11px] text-[#8b92a8] tracking-wide">{t.tagline}</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex rounded-lg overflow-hidden border border-[#2e3440] bg-[#1a1d24] p-0.5 mr-1">
              <span className="px-3 py-1.5 rounded-md text-xs font-black bg-[#ff8c2a] text-[#111]">{t.facilitation}</span>
              <a href="/manager" className="px-3 py-1.5 rounded-md text-xs font-bold text-[#8b92a8] hover:text-white">{t.meeting}</a>
            </nav>
            <div className="flex rounded-lg overflow-hidden border border-[#2e3440] bg-[#1a1d24] p-0.5">
              <button onClick={() => setIsPro(false)} className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${!isPro ? "bg-white text-[#111]" : "text-[#8b92a8] hover:text-white"}`}>{tr("2.0 Classic")}</button>
              <button onClick={() => setIsPro(true)} className={`px-3 py-1.5 rounded-md text-xs font-black transition ${isPro ? "bg-[#ff8c2a] text-[#111]" : "text-[#8b92a8] hover:text-white"}`}>3.1 PRO</button>
            </div>
            <input value={name} onChange={(e) => setName(e.target.value)} className="bg-[#1a1d24] border border-[#2e3440] rounded-lg px-3 py-2 text-sm w-[220px] focus:outline-none focus:border-[#ff8c2a]" placeholder={t.newDesign} aria-label={t.designName} />
            <select onChange={(e) => { if (e.target.value) applyPreset(e.target.value); e.target.value = ""; }} defaultValue="" className="bg-[#1a1d24] border border-[#2e3440] rounded-lg px-2.5 py-2 text-sm text-[#8b92a8]">
              <option value="" disabled>{t.presetsSelect}</option>
              {Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{L(p.label, p.labelEn ?? p.label)}</option>)}
            </select>
            <button onClick={save} className="px-3.5 py-2 rounded-lg bg-[#1a1d24] border border-[#2e3440] text-sm font-semibold hover:border-[#3a4152] transition">{t.save} {savedAt && <span className="text-[#2dd4a0]">· {savedAt}</span>}</button>
            <button onClick={exportPDF} className="px-4 py-2 rounded-lg bg-[#ff8c2a] text-[#111] text-sm font-black hover:bg-[#ff9a3d] transition shadow-[0_0_12px_rgba(255,140,42,0.4)]">{t.exportPdf}</button>
            <button onClick={reset} className="px-3 py-2 rounded-lg text-sm text-[#8b92a8] hover:text-white">{t.reset}</button>
            <LangSwitch />
          </div>
        </div>
        <div className="max-w-[1680px] mx-auto px-4 pb-2 flex gap-2 text-[11px] text-[#8b92a8] flex-wrap">
          <span className="hidden md:inline">{t.presets}:</span>
          {Object.entries(PRESETS).map(([k, p]) => <button key={k} onClick={() => applyPreset(k)} className="px-2 py-1 rounded-full bg-[#1a1d24] border border-[#2e3440] hover:border-[#ff8c2a]/50 hover:text-white transition text-[11px]">{L(p.label, p.labelEn ?? p.label)}</button>)}
          <span className="ml-auto hidden lg:inline">{t.proHint}</span>
        </div>
      </header>

      {/* MONITOR BAR — only PRO */}
      {isPro && (
        <div className="max-w-[1680px] mx-auto w-full px-4 pt-3">
          <div className="rounded-xl border border-[#ff8c2a]/20 bg-gradient-to-r from-[#1a160f] to-[#1a1d24] p-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-black tracking-[0.12em] text-[#ff8c2a]">{t.monitorLive}</span>
              <span className="text-[11px] text-[#8b92a8] hidden sm:inline">{t.monitorSub}</span>
              <span className="ml-auto text-[11px] font-mono bg-black/40 border border-white/10 rounded px-2 py-1">{now} · {tr("Liquid")} {state.liquidTime > 0 ? `+${state.liquidTime}` : state.liquidTime} min</span>
              <div className="flex gap-1">
                <button onClick={() => upd("liquidTime", Math.max(-60, state.liquidTime - 5))} className="w-7 h-7 rounded bg-[#232731] border border-[#2e3440] text-[#ff8c2a] font-bold">−5</button>
                <button onClick={() => upd("liquidTime", 0)} className="px-2 h-7 rounded bg-[#232731] border border-[#2e3440] text-xs text-[#8b92a8]">{tr("reset")}</button>
                <button onClick={() => upd("liquidTime", Math.min(60, state.liquidTime + 5))} className="w-7 h-7 rounded bg-[#ff8c2a] text-[#111] font-black">+5</button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-3">
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">{tr("FOCUS")} <InfoButton size="sm" onClick={() => setInfoKey("Monitor")} /></div>
                <HSlider low="1st order" high="2nd order" value={state.focusOrder} onChange={(v) => upd("focusOrder", v)} />
                <div className="text-[10px] text-[#8b92a8] leading-tight">{state.focusOrder < 40 ? L("Observi ce se întâmplă", "You observe what's happening") : L("Interpretezi ce înseamnă", "You interpret what it means")}</div>
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">{tr("FUEL")} <InfoButton size="sm" onClick={() => setInfoKey("Monitor")} /></div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[9px] text-[#8b92a8] text-center">{L("TU", "YOU")}</div>
                    <div className="h-16 bg-[#1a1d24] rounded-full border border-[#1e222b] relative overflow-hidden mx-auto w-6">
                      <div className="absolute bottom-0 left-0 right-0 rounded-full" style={{ height: `${state.fuelFacilitator}%`, background: state.fuelFacilitator < 30 ? "#ef4444" : state.fuelFacilitator < 60 ? "#f59e0b" : "#22c55e" }} />
                    </div>
                    <input type="range" min={0} max={100} value={state.fuelFacilitator} onChange={(e) => upd("fuelFacilitator", parseInt(e.target.value))} aria-label={L("Energie facilitator", "Facilitator fuel")} className="w-full mt-2 h-4" />
                    <div className="text-[9px] text-center font-bold" style={{ color: state.fuelFacilitator < 30 ? "#ef4444" : "#8b92a8" }}>{state.fuelFacilitator}%</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-[#8b92a8] text-center">{L("GRUP", "GROUP")}</div>
                    <div className="h-16 bg-[#1a1d24] rounded-full border border-[#1e222b] relative overflow-hidden mx-auto w-6">
                      <div className="absolute bottom-0 left-0 right-0 rounded-full" style={{ height: `${state.fuelParticipants}%`, background: state.fuelParticipants < 30 ? "#ef4444" : state.fuelParticipants < 60 ? "#f59e0b" : "#22c55e" }} />
                    </div>
                    <input type="range" min={0} max={100} value={state.fuelParticipants} onChange={(e) => upd("fuelParticipants", parseInt(e.target.value))} aria-label={L("Energie grup", "Group fuel")} className="w-full mt-2 h-4" />
                    <div className="text-[9px] text-center font-bold" style={{ color: state.fuelParticipants < 30 ? "#ef4444" : "#8b92a8" }}>{state.fuelParticipants}%</div>
                  </div>
                </div>
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">{tr("SAFE SPACE / STAKES")} <InfoButton size="sm" onClick={() => setInfoKey("Monitor")} /></div>
                <HSlider low="safe low" high="safe high" value={state.safeSpace} onChange={(v) => upd("safeSpace", v)} />
                <HSlider low="stakes low" high="stakes high" value={state.stakes} onChange={(v) => upd("stakes", v)} />
                {state.safeSpace < 40 && state.stakes > 60 && <div className="text-[10px] font-bold text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/30 rounded px-1.5 py-1">{L("⚠️ Tăcere probabilă", "⚠️ Silence likely")}</div>}
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-2">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">{tr("ENGAGEMENT MAP")} <InfoButton size="sm" onClick={() => setInfoKey("Engagement Map")} /></div>
                <EngagementMap points={state.engagementPoints} onChange={(pts) => upd("engagementPoints", pts)} />
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-2">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8]">{tr("HARMONY · PROGRESS")}</div>
                <HSlider low="harmony low" high="high" value={state.harmony} onChange={(v) => upd("harmony", v)} />
                <HSlider low="progress low" high="high" value={state.progress} onChange={(v) => upd("progress", v)} />
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 flex flex-col items-center justify-center gap-1">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8]">{tr("CLOCK")}</div>
                <div className="font-mono text-xl font-black tracking-widest bg-black border border-[#22c55e]/30 text-[#22c55e] rounded px-3 py-1">{now}</div>
                <div className="text-[10px] text-[#8b92a8]">{tr("Liquid")} {state.liquidTime > 0 ? `+${state.liquidTime}` : state.liquidTime} min · {state.liquidTime < -10 ? L("în urmă", "behind") : state.liquidTime > 10 ? tr("buffer") : L("la timp", "on time")}</div>
                <div className="text-[9px] text-[#8b92a8] text-center leading-tight">{L("Timpul anunțat vs real.", "Announced vs actual time.")}</div>
              </div>
              <div className="bg-[#0f1115] rounded-lg border border-[#1e222b] p-2.5 space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#8b92a8] flex items-center justify-between">{L("INTERVENȚIE", "INTERVENTION")} <InfoButton size="sm" onClick={() => setInfoKey("Intervention Strategies")} /></div>
                <div className={`text-xs font-black px-2 py-1 rounded text-center border ${interventionLabel.includes("Collaborating") ? "bg-[#22c55e] text-white border-[#22c55e]" : interventionLabel === "Competing" ? "bg-[#ef4444] text-white border-[#ef4444]" : "bg-[#1a1d24] text-[#ffd166] border-[#2e3440]"}`}>{tr(interventionLabel)}</div>
                <div className="text-[10px] text-[#8b92a8] leading-tight">{tr("Assert")} {state.assertiveness} · {tr("Coop")} {state.cooperativeness}</div>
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
            <span className="text-xs font-bold tracking-wide">{risks.length ? `${risks.length} ${t.risks}` : warns.length ? `${warns.length} ${t.warnings}` : t.coherent} {warns.length ? `· ${warns.length} ${tr("warn")}` : ""} · {tips.length} {tr("tips")} {isPro ? t.proChecks : ""}</span>
            <span className="text-xs text-[#8b92a8] hidden sm:inline">{tr("— live")}</span>
            <button onClick={() => setShowCheck(!showCheck)} className="ml-auto text-xs font-bold px-3 py-1.5 rounded-lg bg-[#232731] border border-[#2e3440] hover:border-[#ff8c2a]/50">{showCheck ? t.hide : t.checklistMethods}</button>
          </div>
          <div className="lg:col-span-4 rounded-xl bg-[#232731] border border-[#2e3440] p-3 flex items-center gap-3">
            <div className="text-[11px] leading-tight"><div className="font-bold tracking-wide">{t.methodsNow}</div><div className="text-[#8b92a8]">{methods.map((m) => m.name).join(" · ")}</div></div>
            <div className="ml-auto text-[11px] px-2 py-1 rounded-full bg-[#ff8c2a] text-[#111] font-black">{methods.length}</div>
          </div>
        </div>
        {showCheck && (
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 rounded-xl bg-[#1a1d24] border border-[#2e3440] p-4 space-y-2">
              <div className="text-xs font-black tracking-[0.08em] text-[#ff8c2a]">{t.fullDiagnostic} {isPro && "— PRO"}</div>
              {diagnostics.map((d, i) => (
                <div key={i} className={`rounded-lg border p-3 text-sm ${d.type === "risk" ? "bg-[#2a1212] border-[#ef4444]/30" : d.type === "warn" ? "bg-[#2a1f0f] border-[#f59e0b]/30" : d.type === "check" ? "bg-[#121a2a] border-[#3b82f6]/30" : "bg-[#0f1a14] border-[#22c55e]/20"}`}>
                  <div className="font-bold text-xs flex gap-2 items-center"><span className={`w-1.5 h-1.5 rounded-full ${d.type === "risk" ? "bg-[#ef4444]" : d.type === "warn" ? "bg-[#f59e0b]" : d.type === "check" ? "bg-[#3b82f6]" : "bg-[#22c55e]"}`} />{d.title}<span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-black/30 border border-white/10">{tr(d.type.toUpperCase())}</span></div>
                  <div className="text-xs text-[#8b92a8] mt-1 leading-relaxed">{d.detail}</div>
                  {d.fix && <div className="text-xs mt-1.5 font-semibold text-[#ffd166]">→ {d.fix}</div>}
                </div>
              ))}
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-xl bg-[#232731] border border-[#2e3440] p-4">
                <div className="text-xs font-black tracking-[0.08em]">{t.roomChecklist}</div>
                <ul className="mt-3 space-y-2">{checks.map((c, i) => <li key={i} className="flex gap-2 text-xs leading-relaxed"><input type="checkbox" className="mt-0.5 accent-[#ff8c2a]" /><span className="text-[#cbd5e1]">{c}</span></li>)}</ul>
              </div>
              <div className="rounded-xl bg-[#1a1d24] border border-[#2e3440] p-4">
                <div className="text-xs font-black tracking-[0.08em]">{t.matchingMethods}</div>
                <div className="mt-3 grid gap-2">{methods.map((m) => <div key={m.name} className="rounded-lg bg-[#0f1115] border border-[#1e222b] p-2.5"><div className="text-xs font-bold">{m.name}</div><div className="text-[11px] text-[#8b92a8]">{m.why} · <span className="text-[#ffd166]">{m.when}</span></div></div>)}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MIXER GRID */}
      <main className="max-w-[1680px] mx-auto w-full px-4 py-4 flex-1">
        <div className={isPro ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4 items-start" : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start"}>
          {/* COL 1 — ACTEUR */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">{tr("01 — ACTEUR")}</div>
            <Module title="Relative Status" infoKey="Relative Status" onInfo={setInfoKey}>
              <HSlider low="LOW" high="HIGH" value={state.relativeStatus} onChange={(v) => upd("relativeStatus", v)} />
              <div className="text-[11px] text-[#8b92a8] bg-[#0f1115] rounded-lg p-2 border border-[#1e222b]"><b className="text-[#e8eaf0]">{tr(state.relativeStatus < 35 ? "LOW" : state.relativeStatus > 65 ? "HIGH" : "MID")}</b> — {state.relativeStatus < 35 ? L("Aproape, cald", "Close, warm") : state.relativeStatus > 65 ? L("Autoritate, ții sala", "Authority, you hold the room") : L("Echilibrat", "Balanced")}</div>
            </Module>
            <Module title="Charisma Model" infoKey="Charisma Model" onInfo={setInfoKey}>
              <div className="grid grid-cols-2 gap-3">
                <div><div className="text-[10px] font-bold text-[#8b92a8]">{tr("CAT")}</div><HSlider low="low" high="hi" value={state.charismaCat} onChange={(v) => upd("charismaCat", v)} /></div>
                <div><div className="text-[10px] font-bold text-[#8b92a8]">{tr("DOG")}</div><HSlider low="low" high="hi" value={state.charismaDog} onChange={(v) => upd("charismaDog", v)} /></div>
              </div>
              <div className={`text-[11px] px-2 py-1 rounded-full border font-bold text-center ${state.charismaCat > 55 && state.charismaDog > 55 ? "bg-[#22c55e] text-white border-[#22c55e]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{state.charismaCat > 55 && state.charismaDog > 55 ? tr("CHARISMA ✓") : L("Calibrează", "Calibrate")}</div>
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
            {isPro && <Module title="Task Instruction" pro infoKey="Task Instruction" onInfo={setInfoKey}><HSlider low={L("VAGĂ — invită la interpretare", "FUZZY — invites interpretation")} high={L("PRECISĂ — invită la conformare", "PRECISE — invites compliance")} value={state.taskInstruction} onChange={(v) => upd("taskInstruction", v)} /></Module>}
          </div>

          {/* COL 2 — STAGE PHYSICAL */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">{tr("02 — STAGE : PHYSICAL")}</div>
            <Module title={isPro ? "Workspace (PRO)" : "Workspace"} infoKey="Workspace" onInfo={setInfoKey}>
              {isPro ? (
                <div className="space-y-2">
                  <div><div className="text-[10px] font-bold text-[#8b92a8]">{tr("Participants' space")}</div><ButtonGroup value={state.workspaceParticipants} onChange={(v) => upd("workspaceParticipants", v as Workspace)} options={[{ v: "offline", label: "PHYSICAL" }, { v: "mixed", label: "HYBRID" }, { v: "online", label: "DIGITAL" }]} /></div>
                  <div><div className="text-[10px] font-bold text-[#8b92a8]">{tr("Facilitator's location")}</div><ButtonGroup value={state.workspaceFacilitator} onChange={(v) => upd("workspaceFacilitator", v as Workspace)} options={[{ v: "offline", label: "PHYSICAL" }, { v: "mixed", label: "HYBRID" }, { v: "online", label: "DIGITAL" }]} /></div>
                  <div><div className="text-[10px] font-bold text-[#8b92a8]">{tr("Tools")}</div><ButtonGroup value={state.toolsMode} onChange={(v) => upd("toolsMode", v as Workspace)} options={[{ v: "offline", label: "PHYSICAL" }, { v: "mixed", label: "MIXED" }, { v: "online", label: "DIGITAL" }]} /></div>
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
                  <button onClick={() => upd("camerasOn", !state.camerasOn)} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.camerasOn ? "bg-[#22c55e] text-white border-[#22c55e]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr(state.camerasOn ? "● Cameras ON" : "○ Cameras OFF")}</button>
                  <button onClick={() => upd("micsOn", !state.micsOn)} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.micsOn ? "bg-[#22c55e] text-white border-[#22c55e]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr(state.micsOn ? "● Mics ON" : "○ Mics OFF")}</button>
                </div>
              </Module>
            )}
          </div>

          {/* COL 3 — STAGE TOOLS */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">{tr("03 — STAGE : TOOLS")}</div>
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
                <div className="flex gap-1.5 pt-2"><button onClick={() => upd("music", "relax")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "relax" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr("RELAX")}</button><button onClick={() => upd("music", "uplift")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "uplift" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr("UPLIFT")}</button><button onClick={() => upd("music", "motivate")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "motivate" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr("MOTIVATE")}</button></div>
                <HSlider low="unfamiliar" high="familiar" value={state.musicFamiliar} onChange={(v) => upd("musicFamiliar", v)} /><HSlider low="vol low" high="vol high" value={state.volume} onChange={(v) => upd("volume", v)} /></>
              )}
            </Module>
            {isPro && <Module title="Music" pro infoKey="Music" onInfo={setInfoKey}><div className="flex gap-1.5"><button onClick={() => upd("music", "relax")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "relax" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr("RELAX")}</button><button onClick={() => upd("music", "uplift")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "uplift" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr("UPLIFT")}</button><button onClick={() => upd("music", "motivate")} className={`flex-1 py-1.5 rounded text-[11px] font-bold border ${state.music === "motivate" ? "bg-[#ff8c2a] text-[#111] border-[#ff8c2a]" : "bg-[#0f1115] text-[#8b92a8] border-[#2e3440]"}`}>{tr("MOTIVATE")}</button></div><HSlider low="FAMILIAR" high="UNFAMILIAR" value={state.musicFamiliar} onChange={(v) => upd("musicFamiliar", v)} /><HSlider low="vol low" high="vol high" value={state.volume} onChange={(v) => upd("volume", v)} /></Module>}
            <Module title="PARC Model" infoKey="PARC Model" onInfo={setInfoKey}>
              <ButtonGroup value={state.parc} onChange={(v) => upd("parc", v as Parc)} options={[{ v: "plan", label: "P — PLAN" }, { v: "act", label: "A — ACT" }, { v: "reflect", label: "R — REFLECT" }, { v: "connect", label: "C — CONNECT" }]} />
            </Module>
            <Module title="Motivation Focus" infoKey="Motivation Focus" onInfo={setInfoKey}>
              <ButtonGroup value={state.motivation} onChange={(v) => upd("motivation", v as Motivation)} options={[{ v: "lizard", label: "🦎 LIZARD" }, { v: "monkey", label: "🐒 MONKEY" }, { v: "me", label: "🧑 ME" }]} />
              <div className="text-[11px] text-[#8b92a8]">{state.motivation === "lizard" ? L("Siguranță", "Safety") : state.motivation === "monkey" ? L("Apartenență", "Belonging") : L("Sens", "Meaning")}</div>
            </Module>
          </div>

          {/* COL 4 — SCRIPT CORE */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">{tr("04 — SCRIPT : CORE")}</div>
            <Module title="Work Dynamics" infoKey="Work Dynamics" onInfo={setInfoKey}>
              <div className="text-[10px] font-bold text-[#8b92a8]">{tr("GROUP SIZE")}</div><ButtonGroup value={state.groupSize} onChange={(v) => upd("groupSize", v as GroupSize)} options={[{ v: "solo", label: "1" }, { v: "pair", label: "2" }, { v: "small", label: "5-8" }, { v: "large", label: "9+" }]} />
              <div className="text-[10px] font-bold text-[#8b92a8] pt-1">{tr("ENERGY")}</div><ButtonGroup value={state.energy} onChange={(v) => upd("energy", v as Energy)} options={[{ v: "low", label: "LOW" }, { v: "mid", label: "MID" }, { v: "high", label: "HIGH" }]} />
            </Module>
            <Module title="Ways of Working" infoKey="Ways of Working" onInfo={setInfoKey}>
              <HSlider low="SLOW & SAFE" high="FAST & FAR" value={state.waysSpeed === "slow" ? 20 : 80} onChange={(v) => upd("waysSpeed", v < 50 ? "slow" : "fast")} />
              <ButtonGroup value={state.waysMode} onChange={(v) => upd("waysMode", v as WaysMode)} options={[{ v: "consensus", label: "CONSENSUS" }, { v: "cocreation", label: "CO-CREATION" }, { v: "diversity", label: "DIVERSITY" }]} />
            </Module>
            <Module title="Time + Content" accent infoKey="Time + Content" onInfo={setInfoKey}>
              <HSlider label="TIME BOX" low="generous" high="ambitious" value={state.timeBox} onChange={(v) => upd("timeBox", v)} />
              <HSlider label="CONTENT" low="breadth" high="depth" value={state.contentDepth} onChange={(v) => upd("contentDepth", v)} />
              <HSlider label={L("AUDIENȚĂ", "AUDIENCE")} low="extraversion" high="introversion" value={state.extraIntro} onChange={(v) => upd("extraIntro", v)} />
              <HSlider label="FOCUS" low="quantity" high="quality" value={state.qtyQuality} onChange={(v) => upd("qtyQuality", v)} />
              <HSlider label="ATTACHMENT" low="low" high="high" value={state.attachment} onChange={(v) => upd("attachment", v)} />
            </Module>
            <Module title="Group Mix" infoKey="Group Mix" onInfo={setInfoKey}>
              <HSlider low="HOMOGENOUS" high="HETEROGENOUS" value={state.groupMix} onChange={(v) => upd("groupMix", v)} />
              <div className="flex justify-between text-[10px]"><span className={state.groupMix < 40 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>{tr("SAFE / SLOW")}</span><span className={state.groupMix > 60 ? "text-[#ffd166] font-bold" : "text-[#8b92a8]"}>{tr("FAR / FAST")}</span></div>
            </Module>
          </div>

          {/* COL 5 — SCRIPT ACTIVITY */}
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">{tr("05 — SCRIPT : FLOW")}</div>
            <Module title="Freedom within Structure" accent={isPro} pro={isPro} infoKey="Freedom within Structure" onInfo={setInfoKey}>
              <HSlider low="FREEDOM" high="CONTROL" value={state.freedomControl} onChange={(v) => upd("freedomControl", v)} />
              {isPro && <div className="text-[10px] leading-relaxed bg-[#0f1115] rounded-lg p-2 border border-[#1e222b] text-[#8b92a8] space-y-0.5"><div className="flex justify-between"><span>{tr("Explore")}</span><span>{tr("Optimise")}</span></div><div className="text-[9px] opacity-70">{tr("Not take myself too seriously ↔ Be smart · Build on ideas ↔ Follow rules · See what happens ↔ Predict future")}</div></div>}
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
            {!isPro && (
              <div className="rounded-xl border border-dashed border-[#ff8c2a]/30 bg-[#1c1a16] p-4 space-y-2">
                <div className="text-xs font-black text-[#e8eaf0]">{t.proTeaserTitle} <span className="text-[8px] px-1 py-0.5 rounded bg-[#ff8c2a] text-[#111] font-black tracking-wider">PRO</span></div>
                <div className="text-xs text-[#8b92a8] leading-relaxed">{t.proTeaserText}</div>
                <button onClick={() => setIsPro(true)} className="px-3 py-1.5 rounded-lg bg-[#ff8c2a] text-[#111] text-xs font-black">{t.proTeaserCta}</button>
              </div>
            )}
            {isPro && <Module title="Activity Mode" pro infoKey="Activity Mode" onInfo={setInfoKey}><div className="text-[11px] text-[#8b92a8]">{L("Triunghi: Verbal · Kinestezic · Grafic", "Triangle: Verbal · Kinesthetic · Graphic")}</div><div className="flex gap-1"><span className="flex-1 text-center py-2 rounded bg-[#0f1115] border border-[#2e3440] text-[10px]">{tr("TALKING")}<br/>{tr("READING")}</span><span className="flex-1 text-center py-2 rounded bg-[#0f1115] border border-[#2e3440] text-[10px]">{tr("MOVING")}<br/>{tr("DOING")}</span><span className="flex-1 text-center py-2 rounded bg-[#ff8c2a]/20 border border-[#ff8c2a]/40 text-[10px]">{tr("DRAWING")}<br/>{tr("IMAGES")}</span></div></Module>}
          </div>

          {/* COL 6 — CONTRACT (PRO only) */}
          {isPro && (
          <div className="space-y-3">
            <div className="text-[11px] font-black tracking-[0.14em] text-[#ff8c2a] border-b border-[#1e222b] pb-2">06 — CONTRACT</div>
                <Module title="Maturity Model" pro infoKey="Maturity Model" onInfo={setInfoKey}>
                  <HSlider label="Session maturity" low="Culture / Strategy" high="Moment / Activity" value={state.maturityLevel} onChange={(v) => upd("maturityLevel", v)} />
                  <div className="text-[10px] text-[#8b92a8] text-center">{state.maturityLevel < 30 ? L("Cultură — schimbare sistemică", "Culture — systemic change") : state.maturityLevel < 60 ? tr("Project / Workshop") : L("Activitate / Moment — intervenție punctuală", "Activity / Moment — one-off intervention")}</div>
                </Module>
                <Module title="Intention" pro infoKey="Intention" onInfo={setInfoKey}><HSlider low="Focus on WORK" high="Focus on PEOPLE" value={state.intentionWorkPeople} onChange={(v) => upd("intentionWorkPeople", v)} /></Module>
                <Module title="Responsibility / Contract" pro accent infoKey="Responsibility / Contract" onInfo={setInfoKey}>
                  <div className="flex items-center gap-2 mb-1"><span className="text-[10px] text-[#8b92a8]">{tr("Sponsor influence")}</span><div className="flex-1"><HSlider low="low" high="high" value={state.sponsorInfluence} onChange={(v) => upd("sponsorInfluence", v)} /></div></div>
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
                  {state.anonymity > 60 && <div className="text-[11px] bg-[#22c55e]/10 border border-[#22c55e]/20 rounded px-2 py-1 text-[#22c55e]">{L("Anonimitate mare → pregătește instrumente anonime", "High anonymity → prepare anonymous tools")}</div>}
                </Module>
          </div>
          )}
        </div>
      </main>

      <footer className="border-t border-[#1e222b] mt-4 py-4">
        <div className="max-w-[1680px] mx-auto px-4 flex flex-wrap gap-3 items-center justify-between text-xs text-[#8b92a8]">
          <div>Facilitation Mixer {isPro ? "PRO 3.1" : "2.0"} · <a href="https://www.cocreationschool.com/facilitool" target="_blank" rel="noopener noreferrer" className="hover:text-[#cbd5e1] underline decoration-dotted" title="Facilitool — Co-Creation School · CC BY 4.0">{t.credits}</a></div>
          <div className="flex gap-2"><button onClick={exportPDF} className="px-3 py-1.5 rounded-lg bg-[#ff8c2a] text-[#111] font-bold">{t.exportPdf}</button><button onClick={save} className="px-3 py-1.5 rounded-lg bg-[#232731] border border-[#2e3440] font-semibold">{t.save}</button></div>
        </div>
      </footer>
    </div>
  );
}
