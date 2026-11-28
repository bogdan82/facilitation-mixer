// Playbook library — personalizat în funcție de Mixer state
// Folosit pentru PDF + secțiunea "Activități recomandate"

export interface PlaybookActivity {
  name: string;
  tag: string; // Divergent / Groan / Convergent / Energie / Incluziune etc.
  when: string; // când o folosești
  time: string;
  group: string;
  materials: string;
  steps: string[];
  facilitationTip: string;
  whyForYou?: string; // propoziție personalizată de ce ți se potrivește ție
}

// ── FACILITARE ───────────────────────────────────────────────
export const FACILITATION_LIBRARY: PlaybookActivity[] = [
  {
    name: "1-2-4-All",
    tag: "Divergent / Incluziune",
    when: "Startul oricărei generări de idei, mai ales cu grup eterogen sau introvertit",
    time: "12 min (1+2+4+5)",
    group: "3 → ∞ (ideal 8-30)",
    materials: "Post-it, markere groase, perete",
    steps: [
      "1 min ÎN LINIȘTE: fiecare scrie singur 1 idee / răspuns pe post-it (fără vorbit)",
      "2 min PERECHI: confruntați ideile, alegeți 1-2 comune",
      "4 min GRUPE DE PATRU: 2 perechi se unesc, alegeți top 2",
      "5 min TOȚI: fiecare grupă pune top 2 pe perete, facilitatorul grupează rapid pe teme",
    ],
    facilitationTip: "Nu sări etapa de scris în liniște. E cheia pentru introvertiți. Online: folosește Miro + cronometru vizibil.",
  },
  {
    name: "25/10 Crowd Sourcing",
    tag: "Convergent rapid",
    when: "După divergență, când ai 20+ idei și trebuie să prioritizezi în 15 min",
    time: "15 min",
    group: "5-40",
    materials: "Cartonașe A5, carioci",
    steps: [
      "Fiecare scrie 1 idee mare pe cartonaș (1 min)",
      "Plimbă cartonașele 5 runde: citești, notezi 1-5 pe spate (5 = genial)",
      "Adună scorurile, sortează descrescător",
      "Top 3-5 idei → intră în zona de tensiune pentru rafinare",
    ],
    facilitationTip: "Forțează mișcarea fizică — energia crește. Nu lăsa oameni să-și evalueze propria idee (dă cartonașul mai departe).",
  },
  {
    name: "TRIZ — Distruge tot",
    tag: "Zona de tensiune",
    when: "Grup blocat pe 'nu se poate', cinism, rezistență",
    time: "20 min",
    group: "4-30",
    materials: "Flipchart, 2 culori markere",
    steps: [
      "Întrebare inversă (5 min): 'Ce am face ca să garantăm eșecul total pe tema X?' — listați tot (râsete garantat)",
      "Alegeți 3 comportamente care apar deja azi (5 min) — tăcere grea, insight",
      "Întrebați: 'Ce oprim chiar mâine?' → 15% Solutions (10 min)",
    ],
    facilitationTip: "TRIZ funcționează pentru că dă voie să spui adevărul prin umor. Normalizează: 'E normal să fim aici, asta e zona de tensiune'.",
  },
  {
    name: "What / So What / Now What",
    tag: "Tensiune → Convergent",
    when: "Exact în zona de tensiune, când ai date/idei și nu știi ce înseamnă",
    time: "18 min (6+6+6)",
    group: "4-30",
    materials: "3 coloane pe perete sau Miro",
    steps: [
      "What (6 min): 'Ce am observat / auzit?' — doar fapte, fără interpretare",
      "So What (6 min): 'Ce înseamnă? Ce tipar apare?' — interpretare",
      "Now What (6 min): 'Ce facem concret luni dimineață?' — 1 acțiune / persoană",
    ],
    facilitationTip: "Ține-i strict pe coloana corectă. Majoritatea sar la Now What prea devreme. Folosește un cronometru vizibil.",
  },
  {
    name: "Fishbowl",
    tag: "Dialog sensibil / Diversitate",
    when: "Subiect cu tensiune, heterogen mare, vrei să faci vizibilă diversitatea fără haos",
    time: "25 min",
    group: "8-30 (4-6 în centru)",
    materials: "Cerc interior (3-5 scaune) + cerc exterior",
    steps: [
      "4-5 voluntari în centru discută 10 min, restul doar ascultă (fără comentarii)",
      "Scaun gol mereu liber: oricine din exterior poate intra, cineva iese",
      "10 min reflecție exterior: 'Ce ați auzit? Ce v-a surprins?'",
      "5 min whole group: ce luăm mai departe?",
    ],
    facilitationTip: "Regula de aur: cei din centru vorbesc între ei, nu cu exteriorul. Ghidează din mers dacă se adresează publicului.",
  },
  {
    name: "World Café",
    tag: "Versatil / Co-creation",
    when: "Alegere sigură — merge pe aproape orice scop, mai ales explorare colectivă",
    time: "30-45 min (3 runde x 10 min)",
    group: "8-40",
    materials: "Mese rotunde, hârtie mare, markere, 1 gazdă / masă",
    steps: [
      "3 mese cu întrebări diferite, grupuri mixte la fiecare masă (4-5 pers)",
      "Runda 1 (10 min): discutați + desenați pe hârtie",
      "Rotiți: gazda rămâne, restul se mută cu ideile; gazda rezumă",
      "Runda 3: recoltă — fiecare masă prezintă top 2 idei descoperite",
    ],
    facilitationTip: "Muzica la rotație ridică energia. Gazda nu conduce, doar rezumă ce-au lăsat ceilalți.",
  },
  {
    name: "Impromptu Networking",
    tag: "Energie / Conectare",
    when: "Primele 10 min, energie scăzută, grup care nu se cunoaște",
    time: "10 min (3 runde x 3 min)",
    group: "6-100",
    materials: "Doar cronometru",
    steps: [
      "Perechi rapide: 'Ce provocare te aduce aici azi?' — 2 min fiecare",
      "Sună clopoțelul, schimbă partenerul, întrebare nouă",
      "După 3 runde: 'Ce tipar ați auzit?' — 2 min de recoltă",
    ],
    facilitationTip: "Nu e small talk. Întrebarea trebuie să fie cu miză mică dar personală. Evită 'Cu ce te ocupi?'",
  },
  {
    name: "Conversation Café",
    tag: "Siguranță / Miză mare",
    when: "Subiect sensibil, spațiu puțin sigur, ai nevoie de dialog profund",
    time: "30 min",
    group: "6-20",
    materials: "Obiect de vorbit (talking piece), cronometru",
    steps: [
      "Runda 1: fiecare 1 min neîntrerupt (restul ascultă, fără replici)",
      "Runda 2: dialog deschis, dar cu regula 'vorbește doar când ții obiectul'",
      "Runda 3: reflecție — 'Ce s-a schimbat în perspectiva ta?'",
    ],
    facilitationTip: "Tu taci 80%. Intervii doar să protejezi timpul. Siguranța vine din structură, nu din cuvinte frumoase.",
  },
  {
    name: "15% Solutions",
    tag: "Închidere / Angajament",
    when: "Ultimele 15 min — transformi ideea descoperită în acțiune",
    time: "12 min",
    group: "3-∞",
    materials: "Post-it mic",
    steps: [
      "Întrebare: 'Fără resurse extra, fără aprobare, ce poți face TU luni dimineață? (15% din soluție)'",
      "2 min scris individual",
      "Împărtășește în perechi (4 min), apoi 1 angajament / persoană pe perete",
      "Fotografiază peretele — devine follow-up",
    ],
    facilitationTip: "Forțează 'eu' nu 'noi'. Responsabilitatea colectivă = nimeni nu face nimic.",
  },
];

// ── MANAGER ──────────────────────────────────────────────────
export const MANAGER_LIBRARY: PlaybookActivity[] = [
  {
    name: "1-2-4-All (varianta manager)",
    tag: "Co-creare rapidă",
    when: "Ai 6-9 oameni și vrei idei de la toți, nu doar de la vocali",
    time: "12 min",
    group: "4-12",
    materials: "Post-it sau Miro",
    steps: ["1 min fiecare scrie singur", "2 min în perechi alegeți top 1", "4 min în grupe de patru alegeți top 2", "5 min puneți pe perete și votați"],
    facilitationTip: "Ca manager, nu interveni în primele 7 min. Lasă grupul să producă. Intervii doar la recoltă.",
  },
  {
    name: "DACI — clarifică decizia",
    tag: "Decizie",
    when: "Înainte de orice discuție de decizie, ca să nu existe confuzie 'cine decide?'",
    time: "3 min",
    group: "3-10",
    materials: "Un slide / tablă",
    steps: ["Scrie: Driver = cine propune, Approver = cine decide, Contributors = cine e consultat, Informed = cine află după", "Verifică cu grupul: 'Suntem aliniați că X decide după ce îi consultă pe Y?'"],
    facilitationTip: "90% din frustrarea de la decizii vine din D neclar. Fă-l vizibil în primele 3 min.",
  },
  {
    name: "Silent Brainstorm + Dot Voting",
    tag: "Prioritizare",
    when: "Ai 10+ idei și 10 min să alegi",
    time: "10 min",
    group: "4-20",
    materials: "Post-it, buline",
    steps: ["3 min fiecare scrie în liniște 2 idei", "Pune pe perete, grupează 2 min", "Fiecare are 3 buline, votează în liniște (3 min)", "Top 2-3 → discuție concentrată"],
    facilitationTip: "Votul în liniște scoate ierarhia din cameră. Șeful votează ultimul.",
  },
  {
    name: "Round Robin + Timebox",
    tag: "Structură simplă",
    when: "Ședință de status / informare cu mulți oameni",
    time: "1 min / persoană",
    group: "3-10",
    materials: "Cronometru vizibil",
    steps: ["Fiecare 60 sec: 'Ce am făcut / Ce fac / Ce blocaj am' — fără întreruperi", "Notează blocajele pe tablă, nu le rezolva acum", "La final: alege 1 blocaj de rezolvat azi"],
    facilitationTip: "Ține timpul strict. Când tai un vorbăreț cu blândețe ('mulțumesc, notat'), dai curaj celor tăcuți.",
  },
  {
    name: "Check-in 1 cuvânt",
    tag: "Energie",
    when: "Energie scăzută, început de ședință",
    time: "3 min",
    group: "3-12",
    materials: "Nimic",
    steps: ["Fiecare spune 1 cuvânt cum vine azi + 1 propoziție de ce", "Tu începi primul, vulnerabil", "Nu comenta, doar 'mulțumesc'"],
    facilitationTip: "1 cuvânt e suficient. Nu face terapie. Scopul e să aduci oamenii în cameră.",
  },
];


// ── ENGLISH (same order as the Romanian libraries) ───────────
export const FACILITATION_LIBRARY_EN: PlaybookActivity[] = [
  {
    name: "1-2-4-All",
    tag: "Divergent / Inclusion",
    when: "The start of any idea generation, especially with a mixed or introverted group",
    time: "12 min (1+2+4+5)",
    group: "3 → ∞ (ideally 8-30)",
    materials: "Post-its, thick markers, a wall",
    steps: [
      "1 min SILENT: everyone writes 1 idea / answer on a post-it alone (no talking)",
      "2 min PAIRS: compare ideas, pick 1-2 you share",
      "4 min FOURS: two pairs merge and pick their top 2",
      "5 min ALL: each group of four puts its top 2 on the wall, the facilitator clusters quickly",
    ],
    facilitationTip: "Don't skip the silent writing step. It's the key for introverts. Online: use Miro + a visible timer.",
  },
  {
    name: "25/10 Crowd Sourcing",
    tag: "Fast convergence",
    when: "After divergence, when you have 20+ ideas and need to prioritise in 15 min",
    time: "15 min",
    group: "5-40",
    materials: "A5 cards, felt pens",
    steps: [
      "Everyone writes 1 bold idea on a card (1 min)",
      "Pass the cards around for 5 rounds: read, score 1-5 on the back (5 = brilliant)",
      "Add up the scores and sort from highest to lowest",
      "Top 3-5 ideas → go into the Groan Zone for refinement",
    ],
    facilitationTip: "Get people physically moving — energy goes up. Don't let anyone score their own idea (pass the card on).",
  },
  {
    name: "TRIZ — Destroy everything",
    tag: "Zona de tensiune",
    when: "A group stuck on 'it can't be done', cynicism, resistance",
    time: "20 min",
    group: "4-30",
    materials: "Flipchart, markers in 2 colours",
    steps: [
      "Reverse question (5 min): 'What would we do to guarantee total failure on X?' — list everything (laughter guaranteed)",
      "Pick 3 behaviours that already happen today (5 min) — heavy silence, insight",
      "Ask: 'What do we stop doing tomorrow?' → 15% Solutions (10 min)",
    ],
    facilitationTip: "TRIZ works because it lets people tell the truth through humour. Normalise it: 'It's normal to be here, this is the Groan Zone'.",
  },
  {
    name: "What / So What / Now What",
    tag: "Tensiune → Convergent",
    when: "Right in the groan zone, when you have data/ideas and don't know what they mean",
    time: "18 min (6+6+6)",
    group: "4-30",
    materials: "3 columns on a wall or in Miro",
    steps: [
      "What (6 min): 'What did we notice / hear?' — facts only, no interpretation",
      "So What (6 min): 'What does it mean? What pattern shows up?' — interpretation",
      "Now What (6 min): 'What do we actually do on Monday morning?' — 1 action per person",
    ],
    facilitationTip: "Keep them strictly in the right column. Most groups jump to Now What too early. Use a visible timer.",
  },
  {
    name: "Fishbowl",
    tag: "Sensitive dialogue / Diversity",
    when: "A tense topic, a very mixed group, when you want diversity visible without chaos",
    time: "25 min",
    group: "8-30 (4-6 in the centre)",
    materials: "Inner circle (3-5 chairs) + outer circle",
    steps: [
      "4-5 volunteers in the centre talk for 10 min, everyone else only listens (no comments)",
      "One empty chair always free: anyone from outside can step in, someone steps out",
      "10 min reflection from the outer circle: 'What did you hear? What surprised you?'",
      "5 min whole group: what do we take forward?",
    ],
    facilitationTip: "Golden rule: people in the centre talk to each other, not to the audience. Side-coach if they turn to the outer circle.",
  },
  {
    name: "World Café",
    tag: "Versatile / Co-creation",
    when: "The safe default — works for almost any goal, especially collective exploration",
    time: "30-45 min (3 rounds x 10 min)",
    group: "8-40",
    materials: "Round tables, large paper, markers, 1 host per table",
    steps: [
      "3 tables with different questions, mixed groups at each table (4-5 people)",
      "Round 1 (10 min): talk + draw on the paper",
      "Rotate: 1 host stays, the rest move on with their ideas; the host summarises",
      "Round 3: harvest — each table presents its top 2 insights",
    ],
    facilitationTip: "Music during rotations lifts the energy. The host doesn't lead, just summarises what the others left behind.",
  },
  {
    name: "Impromptu Networking",
    tag: "Energy / Connection",
    when: "The first 10 min, low energy, a group that doesn't know each other",
    time: "10 min (3 rounds x 3 min)",
    group: "6-100",
    materials: "Just a timer",
    steps: [
      "Quick pairs: 'What challenge brings you here today?' — 2 min each",
      "Ring the bell, switch partners, new question",
      "After 3 rounds: 'What pattern did you hear?' — 2 min harvest",
    ],
    facilitationTip: "This isn't small talk. The question should be low-stakes but personal. Avoid 'What do you do?'",
  },
  {
    name: "Conversation Café",
    tag: "Safety / High stakes",
    when: "A sensitive topic, low safe space, when you need deep dialogue",
    time: "30 min",
    group: "6-20",
    materials: "A talking piece, a timer",
    steps: [
      "Round 1: everyone speaks 1 min uninterrupted (the rest listen, no replies)",
      "Round 2: open dialogue, with the rule 'speak only when you hold the object'",
      "Round 3: reflection — 'What changed in your perspective?'",
    ],
    facilitationTip: "You stay silent 80% of the time. Step in only to protect the time. Safety comes from structure, not nice words.",
  },
  {
    name: "15% Solutions",
    tag: "Closing / Commitment",
    when: "The last 15 min — turn insight into action",
    time: "12 min",
    group: "3-∞",
    materials: "Small post-its",
    steps: [
      "Question: 'With no extra resources and no approval, what can YOU do on Monday morning? (15% of the solution)'",
      "2 min individual writing",
      "Share in pairs (4 min), then 1 commitment per person on the wall",
      "Photograph the wall — it becomes the follow-up",
    ],
    facilitationTip: "Push for 'I', not 'we'. Collective responsibility = nobody does anything.",
  },
];

export const MANAGER_LIBRARY_EN: PlaybookActivity[] = [
  {
    name: "1-2-4-All (manager version)",
    tag: "Fast co-creation",
    when: "You have 6-9 people and want ideas from everyone, not just the vocal ones",
    time: "12 min",
    group: "4-12",
    materials: "Post-its or Miro",
    steps: ["1 min everyone writes alone", "2 min in pairs pick your top 1", "4 min in fours pick your top 2", "5 min put them on the wall and vote"],
    facilitationTip: "As the manager, don't step in during the first 7 min. Let the group produce. Join only at the harvest.",
  },
  {
    name: "DACI — clarify the decision",
    tag: "Decision",
    when: "Before any decision discussion, so there's no confusion about 'who decides?'",
    time: "3 min",
    group: "3-10",
    materials: "A slide / whiteboard",
    steps: ["Write: Driver (who proposes), Approver (who decides), Contributors (who is consulted), Informed (who finds out afterwards)", "Check with the group: 'Are we aligned that X decides after consulting Y?'"],
    facilitationTip: "90% of decision frustration comes from an unclear D. Make it visible in the first 3 min.",
  },
  {
    name: "Silent Brainstorm + Dot Voting",
    tag: "Prioritisation",
    when: "You have 10+ ideas and 10 min to choose",
    time: "10 min",
    group: "4-20",
    materials: "Post-its, dot stickers",
    steps: ["3 min everyone writes 2 ideas in silence", "Put them on the wall, cluster for 2 min", "Everyone gets 3 dots and votes in silence (3 min)", "Top 2-3 → focused discussion"],
    facilitationTip: "Silent voting takes hierarchy out of the room. The boss votes last.",
  },
  {
    name: "Round Robin + Timebox",
    tag: "Simple structure",
    when: "A status / update meeting with many people",
    time: "1 min / person",
    group: "3-10",
    materials: "A visible timer",
    steps: ["Everyone gets 60 sec: 'What I did / What I'm doing / What's blocking me' — no interruptions", "Write the blockers on the board, don't solve them now", "At the end: pick 1 blocker to solve today"],
    facilitationTip: "Keep time strictly. When you gently cut off a talker ('thanks, noted'), you give courage to the quiet ones.",
  },
  {
    name: "One-word check-in",
    tag: "Energy",
    when: "Low energy, start of the meeting",
    time: "3 min",
    group: "3-12",
    materials: "Nothing",
    steps: ["Everyone says 1 word for how they arrive today + 1 sentence why", "You go first, openly", "Don't comment, just 'thank you'"],
    facilitationTip: "1 word is enough. Don't turn it into therapy. The point is to bring people into the room.",
  },
];

export type PlaybookLang = "ro" | "en";
function localize(picks: PlaybookActivity[], ro: PlaybookActivity[], en: PlaybookActivity[], lang: PlaybookLang) {
  if (lang === "ro") return picks;
  return picks.map((p) => en[ro.indexOf(p)] ?? p);
}

// Helper: alege 2-3 activități personalizate în funcție de state
export function getFacilitationPlaybook(state: any, lang: PlaybookLang = "ro"): PlaybookActivity[] {
  const picks: PlaybookActivity[] = [];
  const s = state;
  // Divergent
  if (s.activityGoal === "divergent") picks.push(FACILITATION_LIBRARY.find(a=>a.name==="1-2-4-All")!);
  if (s.activityGoal === "groan") {
    picks.push(FACILITATION_LIBRARY.find(a=>a.name==="TRIZ — Distruge tot")!);
    picks.push(FACILITATION_LIBRARY.find(a=>a.name==="What / So What / Now What")!);
  }
  if (s.activityGoal === "convergent") picks.push(FACILITATION_LIBRARY.find(a=>a.name==="25/10 Crowd Sourcing")!);
  if (s.energy === "low") picks.push(FACILITATION_LIBRARY.find(a=>a.name==="Impromptu Networking")!);
  if (s.bodyBrain > 60) picks.push(FACILITATION_LIBRARY.find(a=>a.name==="1-2-4-All")!);
  if (s.groupMix > 65) picks.push(FACILITATION_LIBRARY.find(a=>a.name==="Fishbowl")!);
  if (s.safeSpace < 50) picks.push(FACILITATION_LIBRARY.find(a=>a.name==="Conversation Café")!);
  // fallback
  if (picks.length===0) picks.push(FACILITATION_LIBRARY.find(a=>a.name==="World Café")!);
  // unique + max 3
  const uniq = Array.from(new Map(picks.map(p=>[p.name,p])).values()).slice(0,3);
  // add closing always if not already
  if (!uniq.some(u=>u.name==="15% Solutions") && uniq.length<3) uniq.push(FACILITATION_LIBRARY.find(a=>a.name==="15% Solutions")!);
  return localize(uniq.slice(0,3), FACILITATION_LIBRARY, FACILITATION_LIBRARY_EN, lang);
}

export function getManagerPlaybook(state: any, lang: PlaybookLang = "ro"): PlaybookActivity[] {
  const picks: PlaybookActivity[] = [];
  const s = state;
  if (s.purpose==="decizie") picks.push(MANAGER_LIBRARY.find(a=>a.name==="DACI — clarifică decizia")!);
  if (s.purpose==="consultare" || s.purpose==="cocreare") picks.push(MANAGER_LIBRARY.find(a=>a.name==="1-2-4-All (varianta manager)")!);
  if (s.groupSize==="large" || s.timeBox>65) picks.push(MANAGER_LIBRARY.find(a=>a.name==="Silent Brainstorm + Dot Voting")!);
  if (s.energy==="low") picks.push(MANAGER_LIBRARY.find(a=>a.name==="Check-in 1 cuvânt")!);
  if (s.groupMix>60 && s.format==="discutie") picks.push(MANAGER_LIBRARY.find(a=>a.name==="1-2-4-All (varianta manager)")!);
  if (picks.length===0) picks.push(MANAGER_LIBRARY.find(a=>a.name==="Round Robin + Timebox")!);
  const uniq = Array.from(new Map(picks.map(p=>[p.name,p])).values()).slice(0,3);
  return localize(uniq, MANAGER_LIBRARY, MANAGER_LIBRARY_EN, lang);
}

// Sfaturi personalizate scurte în funcție de stare (pentru PDF)
export function getPersonalTips(state: any, isManager=false, lang: PlaybookLang = "ro"): string[] {
  const L = (ro: string, en: string) => (lang === "en" ? en : ro);
  const tips: string[] = [];
  const s = state;
  if (isManager) {
    if (s.stakes>65 && s.safeSpace<55) tips.push(L("Miza e mare dar siguranța e medie — începe cu un check-in anonim (poll 1-5: 'Cât de sigur te simți să spui ce gândești?'). Dacă scorul <3, nu forța decizia azi.", "Stakes are high but safety is only medium — start with an anonymous check-in (poll 1-5: 'How safe do you feel saying what you think?'). If the score is <3, don't force the decision today."));
    if (s.purpose==="decizie" && s.groupSize==="large") tips.push(L("Decizie cu 10+ oameni? Nu decide în plen. Folosește subgrupuri + DACI: grupurile propun, 1-2 decidenți aleg.", "Deciding with 10+ people? Don't decide in plenary. Use subgroups + DACI: groups propose, 1-2 deciders choose."));
    if (s.leaderRole==="facilitator" && s.status>65) tips.push(L("Vrei să facilitezi, dar ai status ridicat. Coboară: stai jos, ton mai cald, întreabă 'Ce părere aveți?' în loc de 'Eu cred că...'.", "You want to facilitate but you're playing High. Come down: sit, warmer tone, ask 'What do you think?' instead of 'I believe...'."));
    if (s.timeBox>70) tips.push(L("Timp ambițios: taie dinainte 1 punct de pe agendă și anunță 'Punctul X îl mutăm pe email'. Protejezi închiderea.", "Ambitious timing: cut 1 agenda item in advance and announce 'We're moving item X to email'. You protect the closing."));
    if (s.energy==="low") tips.push(L("Energia scăzută la început e normală. Nu începe cu raportare de status — începe cu o întrebare umană ('Ce v-a energizat săptămâna asta?').", "Low energy at the start is normal. Don't open with a status update — open with a human question ('What energised you this week?')."));
    if (s.anonymity>60) tips.push(L("Ai anonimitate mare — profită: folosește Menti/Slido anonim pentru întrebarea sensibilă, apoi discutați rezultatele.", "Anonymity is high — use it: run Menti/Slido anonymously for the sensitive question, then discuss the results."));
  } else {
    if (s.safeSpace<45) tips.push(L("Spațiu puțin sigur — nu deschide cu o întrebare sensibilă. Începe cu un check-in lejer + reguli create împreună ('Ce ne ajută să fim sinceri azi?').", "Low Safe Space — don't open with a sensitive question. Start with a light check-in + co-created rules ('What helps us be honest today?')."));
    if (s.fuelParticipants<40) tips.push(L("Energia participanților e scăzută — scurtează prima activitate cu 10 min și adaugă pauză reală (nu 'lucrați în pauză').", "Participant fuel is low — shorten the first activity by 10 min and add a real break (not 'work through the break')."));
    if (s.liquidTime<-10) tips.push(L(`Ești în urmă cu ${Math.abs(s.liquidTime)} min — nu comprima Debrief-ul. Taie o secțiune din mijloc și păstrează închiderea cu Now What.`, `You're ${Math.abs(s.liquidTime)} min behind — don't squeeze the Debrief. Cut a middle section and keep the Now What closing.`));
    if (s.stakes>70 && s.anonymity<40) tips.push(L("Miză mare fără anonimitate = răspunsuri de complezență. Adaugă 5 min Silent Brainstorm anonim înainte de discuție.", "High stakes without anonymity = polite answers. Add 5 min of anonymous Silent Brainstorm before the discussion."));
    if (s.groupMix>70 && s.waysMode==="consensus") tips.push(L("Grup eterogen + consens = consens fals. Treci pe consimțământ ('pot trăi cu asta?') sau pe co-creare.", "Mixed group + Consensus = false consensus. Switch to Consent ('can I live with this?') or Co-creation."));
  }
  return tips.slice(0,3);
}
