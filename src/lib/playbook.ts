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
      "1 min SILENT: fiecare scrie singur 1 idee / răspuns pe post-it (fără vorbit)",
      "2 min PERECHI: confruntați ideile, alegeți 1-2 comune",
      "4 min CVARTET: 2 perechi fuzionează, alegeți top 2",
      "5 min ALL: fiecare cvartet pune top 2 pe perete, facilitatorul clusterează rapid",
    ],
    facilitationTip: "Nu sări etapa de scris silent. E cheia pentru introvertiți. Pe online: folosește Miro + timer vizibil.",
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
      "Top 3-5 idei → intră în Groan Zone pentru rafinare",
    ],
    facilitationTip: "Forțează mișcarea fizică — energia crește. Nu lăsa oameni să-și evalueze propria idee (dă cartonașul mai departe).",
  },
  {
    name: "TRIZ — Distruge tot",
    tag: "Groan Zone",
    when: "Grup blocat pe 'nu se poate', cinism, rezistență",
    time: "20 min",
    group: "4-30",
    materials: "Flipchart, 2 culori markere",
    steps: [
      "Întrebare inversă (5 min): 'Ce am face ca să garantăm eșecul total pe tema X?' — listați tot (râsete garantat)",
      "Alegeți 3 comportamente care apar deja azi (5 min) — tăcere grea, insight",
      "Întrebați: 'Ce oprim chiar mâine?' → 15% Solutions (10 min)",
    ],
    facilitationTip: "TRIZ funcționează pentru că dă voie să spui adevărul prin umor. Normalizează: 'E normal să fim aici, asta e Groan Zone'.",
  },
  {
    name: "What / So What / Now What",
    tag: "Groan → Convergent",
    when: "Exact în groan zone, când ai date/idei și nu știi ce înseamnă",
    time: "18 min (6+6+6)",
    group: "4-30",
    materials: "3 coloane pe perete sau Miro",
    steps: [
      "What (6 min): 'Ce am observat / auzit?' — doar fapte, fără interpretare",
      "So What (6 min): 'Ce înseamnă? Ce model apare?' — interpretare",
      "Now What (6 min): 'Ce facem concret luni dimineață?' — 1 acțiune / persoană",
    ],
    facilitationTip: "Ține-i strict pe coloana corectă. Majoritatea sar la Now What prea devreme. Folosește timer vizibil.",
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
    facilitationTip: "Regula de aur: cei din centru vorbesc între ei, nu cu exteriorul. Side-coach dacă se adresează publicului.",
  },
  {
    name: "World Café",
    tag: "Versatil / Co-creation",
    when: "Default safe — merge pe aproape orice scop, mai ales explorare colectivă",
    time: "30-45 min (3 runde x 10 min)",
    group: "8-40",
    materials: "Mese rotunde, hârtie mare, markere, 1 host / masă",
    steps: [
      "3 mese cu întrebări diferite, grupuri mixte la fiecare masă (4-5 pers)",
      "Runda 1 (10 min): discutați + desenați pe hârtie",
      "Rotiți: 1 host rămâne, restul migrează cu ideile; host rezumă",
      "Runda 3: harvest — fiecare masă prezintă top 2 insight-uri",
    ],
    facilitationTip: "Muzica la rotație ridică energia. Host-ul nu conduce, doar rezumă ce-au lăsat ceilalți.",
  },
  {
    name: "Impromptu Networking",
    tag: "Energie / Conectare",
    when: "Primele 10 min, energie low, grup care nu se cunoaște",
    time: "10 min (3 runde x 3 min)",
    group: "6-100",
    materials: "Doar cronometru",
    steps: [
      "Perechi rapide: 'Ce provocare te aduce aici azi?' — 2 min fiecare",
      "Sună clopoțelul, schimbă partenerul, întrebare nouă",
      "După 3 runde: 'Ce model ați auzit?' — 2 min harvest",
    ],
    facilitationTip: "Nu e small talk. Întrebarea trebuie să fie cu miză mică dar personală. Evită 'Cu ce te ocupi?'",
  },
  {
    name: "Conversation Café",
    tag: "Siguranță / Miză mare",
    when: "Subiect sensibil, safe space low, ai nevoie de dialog profund",
    time: "30 min",
    group: "6-20",
    materials: "Obiect de vorbit (talking piece), timer",
    steps: [
      "Runda 1: fiecare 1 min neîntrerupt (restul ascultă, fără replici)",
      "Runda 2: dialog deschis, dar cu regula 'vorbește doar când ții obiectul'",
      "Runda 3: reflecție — 'Ce s-a schimbat în perspectiva ta?'",
    ],
    facilitationTip: "Tu taci 80%. Intervii doar să protejezi timpul. Siguranța vine din structură, nu din cuvinte frumoase.",
  },
  {
    name: "15% Solutions",
    tag: "Închidere / Commitment",
    when: "Ultimele 15 min — transformi insight-ul în acțiune",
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
    steps: ["1 min fiecare scrie singur", "2 min în perechi alegeți top 1", "4 min în patrulater alegeți top 2", "5 min puneți pe perete și votați"],
    facilitationTip: "Ca manager, nu interveni în primele 7 min. Lasă grupul să producă. Intervii doar la harvest.",
  },
  {
    name: "DACI — clarifică decizia",
    tag: "Decizie",
    when: "Înainte de orice discuție de decizie, ca să nu existe confuzie 'cine decide?'",
    time: "3 min",
    group: "3-10",
    materials: "Un slide / tablă",
    steps: ["Scrie: Driver (cine propune), Approver (cine decide), Contributors (cine e consultat), Informed (cine află după)", "Verifică cu grupul: 'Suntem aliniați că X decide după ce îi consultă pe Y?'"],
    facilitationTip: "90% din frustrarea de la decizii vine din D neclar. Fă-l vizibil în primele 3 min.",
  },
  {
    name: "Silent Brainstorm + Dot Voting",
    tag: "Prioritizare",
    when: "Ai 10+ idei și 10 min să alegi",
    time: "10 min",
    group: "4-20",
    materials: "Post-it, buline",
    steps: ["3 min fiecare scrie 2 idei silent", "Pune pe perete, clusterează 2 min", "Fiecare are 3 buline, votează silent (3 min)", "Top 2-3 → discuție focusată"],
    facilitationTip: "Votul silent scoate ierarhia din cameră. Șeful votează ultimul.",
  },
  {
    name: "Round Robin + Timebox",
    tag: "Structură simplă",
    when: "Ședință de status / informare cu mulți oameni",
    time: "1 min / persoană",
    group: "3-10",
    materials: "Timer vizibil",
    steps: ["Fiecare 60 sec: 'Ce am făcut / Ce fac / Ce blocaj am' — fără întreruperi", "Notează blocajele pe tablă, nu le rezolva acum", "La final: alege 1 blocaj de rezolvat azi"],
    facilitationTip: "Ține timpul strict. Când tai un vorbăreț cu blândețe ('mulțumesc, notat'), dai curaj celor tăcuți.",
  },
  {
    name: "Check-in 1 cuvânt",
    tag: "Energie",
    when: "Energie low, început de ședință",
    time: "3 min",
    group: "3-12",
    materials: "Nimic",
    steps: ["Fiecare spune 1 cuvânt cum vine azi + 1 propoziție de ce", "Tu începi primul, vulnerabil", "Nu comenta, doar 'mulțumesc'"],
    facilitationTip: "1 cuvânt e suficient. Nu face terapie. Scopul e să aduci oamenii în cameră.",
  },
];

// Helper: alege 2-3 activități personalizate în funcție de state
export function getFacilitationPlaybook(state: any): PlaybookActivity[] {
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
  return uniq.slice(0,3);
}

export function getManagerPlaybook(state: any): PlaybookActivity[] {
  const picks: PlaybookActivity[] = [];
  const s = state;
  if (s.purpose==="decizie") picks.push(MANAGER_LIBRARY.find(a=>a.name==="DACI — clarifică decizia")!);
  if (s.purpose==="consultare" || s.purpose==="cocreare") picks.push(MANAGER_LIBRARY.find(a=>a.name==="1-2-4-All (varianta manager)")!);
  if (s.groupSize==="large" || s.timeBox>65) picks.push(MANAGER_LIBRARY.find(a=>a.name==="Silent Brainstorm + Dot Voting")!);
  if (s.energy==="low") picks.push(MANAGER_LIBRARY.find(a=>a.name==="Check-in 1 cuvânt")!);
  if (s.groupMix>60 && s.format==="discutie") picks.push(MANAGER_LIBRARY.find(a=>a.name==="1-2-4-All (varianta manager)")!);
  if (picks.length===0) picks.push(MANAGER_LIBRARY.find(a=>a.name==="Round Robin + Timebox")!);
  const uniq = Array.from(new Map(picks.map(p=>[p.name,p])).values()).slice(0,3);
  return uniq.slice(0,3);
}

// Sfaturi personalizate scurte în funcție de stare (pentru PDF)
export function getPersonalTips(state: any, isManager=false): string[] {
  const tips: string[] = [];
  if (isManager) {
    const s = state;
    if (s.stakes>65 && s.safeSpace<55) tips.push("Miza e mare dar siguranța e medie — începe cu un check-in anonim (poll 1-5: 'Cât de safe te simți să spui ce gândești?'). Dacă scorul <3, nu forța decizia azi.");
    if (s.purpose==="decizie" && s.groupSize==="large") tips.push("Decizie cu 10+ oameni? Nu decide în plen. Folosește subgrupuri + DACI: grupurile propun, 1-2 decidenți aleg.");
    if (s.leaderRole==="facilitator" && s.status>65) tips.push("Vrei să facilitezi dar stai High. Coboară: stai jos, ton mai cald, întreabă 'Ce părere aveți?' în loc de 'Eu cred că...'.");
    if (s.timeBox>70) tips.push("Timp ambițios: taie dinainte 1 punct de pe agendă și anunță 'Punctul X îl mutăm async pe email'. Protejezi închiderea.");
    if (s.energy==="low") tips.push("Energie low la început e normal. Nu începe cu status update — începe cu o întrebare umană ('Ce v-a energizat săptămâna asta?').");
    if (s.anonymity>60) tips.push("Ai anonimitate mare — profită: folosește Menti/Slido anonim pentru întrebarea sensibilă, apoi discutați rezultatele.");
  } else {
    const s = state;
    if (s.safeSpace<45) tips.push("Safe Space scăzut — nu deschide cu o întrebare sensibilă. Începe cu un check-in lejer + reguli co-create ('Ce ne ajută să fim sinceri azi?').");
    if (s.fuelParticipants<40) tips.push("Fuel participanți low — scurtează prima activitate cu 10 min și adaugă pauză reală (nu 'lucrați în pauză').");
    if (s.liquidTime<-10) tips.push(`Ești în urmă cu ${Math.abs(s.liquidTime)} min — nu comprima Debrief-ul. Taie o secțiune din mijloc și păstrează închiderea cu Now What.`);
    if (s.stakes>70 && s.anonymity<40) tips.push("Miză mare fără anonimitate = răspunsuri de complezență. Adaugă 5 min Silent Brainstorm anonim înainte de discuție.");
    if (s.groupMix>70 && s.waysMode==="consensus") tips.push("Grup eterogen + Consens = consens fals. Schimbă pe Consent ('pot trăi cu asta?') sau Co-creation.");
  }
  return tips.slice(0,3);
}
