// ============================================================
//  V2 · ANSCHLUSS · mess/grosseWelt.js (V2-RACCORD LOT 7, concept 16.4) — un état « déjà chargé » RÉALISTE et INVENTÉ,
//  à l'échelle d'une semaine pleine de l'entreprise, pour MESURER (aucune personne réelle : « MA-001 »…).
//  Déterministe (graine) : la même graine donne le même état, octet pour octet.
//  Forme : celle de l'app (weeks/blocks/days/pers.perDay, Stammdaten, Verfügbarkeit), comme le banc LOT 4 (_echtWelt.js).
// ============================================================
const FUNKTIONEN = ["SIPO", "SAKRA", "SIPO", "SIPO", "SAKRA"];
const UHR = ["22:00-06:00", "06:00-14:00", "14:00-22:00", "08:00-16:30", "21:00-05:00"];
const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];

function zufall(seed) {   // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * @param o { kaesten (Baustellen), personen, seed, offen (part de postes ouverts), doppelt (part de doubles) }
 * → l'état (weeks, week, sd, verf, antraege, qualis) + `masse` { kaesten, schichten, posten, personen }
 */
export function grosseWelt({ kaesten = 30, personen = 90, seed = 1217, offen = 0.04, doppelt = 0.02 } = {}) {
  const r = zufall(seed);
  const leute = Array.from({ length: personen }, (_, i) => { const k = `MA-${String(i + 1).padStart(3, "0")}`; return [k, `p${String(i + 1).padStart(3, "0")}`]; });
  let schichten = 0, posten = 0;
  // 1) les Kästen : jours, horaire, équipe
  const plan = Array.from({ length: kaesten }, (_, b) => {
    const uhr = UHR[Math.floor(r() * UHR.length)];
    const anzahlTage = 3 + Math.floor(r() * 5);           // 3 à 7 jours
    const start = Math.floor(r() * (8 - anzahlTage));
    const team = 2 + Math.floor(r() * 3);                 // 2 à 4 postes
    return { titel: `Baustelle ${String(b + 1).padStart(2, "0")}`, uhr, tage: Array.from({ length: anzahlTage }, (_, i) => start + i),
      funktionen: Array.from({ length: team }, (_, i) => FUNKTIONEN[(b + i) % FUNKTIONEN.length]) };
  });
  // 2) jour par jour, comme une Disposition : une personne au plus une fois par jour (rotation), sauf la part `doppelt`
  const zelle = plan.map((k) => k.funktionen.map(() => Array.from({ length: 7 }, () => ({}))));
  let zeiger = 0;
  for (let t = 0; t < 7; t += 1) {
    const heute = [];
    plan.forEach((k, b) => { if (!k.tage.includes(t)) return; k.funktionen.forEach((funktion, j) => {
      if (r() < offen) { zelle[b][j][t] = { funktion }; return; }
      const w = heute.length && r() < doppelt ? heute[Math.floor(r() * heute.length)] : leute[zeiger++ % personen];
      heute.push(w);
      zelle[b][j][t] = { gemeldet: w[0], maId: w[1], funktion };
    }); });
  }
  const blocks = plan.map((k, b) => {
    schichten += k.tage.length; posten += k.tage.length * k.funktionen.length;
    return {
      titles: Array.from({ length: 7 }, (_, i) => (k.tage.includes(i) ? k.titel : "")),
      days: Array.from({ length: 7 }, (_, i) => (k.tage.includes(i) ? { uhrzeit: k.uhr } : {})),
      soll: [...new Set(k.funktionen)].map((f) => ({ funktion: f, anzahl: k.funktionen.filter((x) => x === f).length })),
      pers: k.funktionen.map((_, j) => ({ perDay: zelle[b][j] })),
    };
  });
  const weeks = [{ tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks }];
  return {
    weeks, week: weeks[0], sd: { mitarbeiter: leute.map(([k, id]) => ({ id, name: `Person ${k}`, kuerzel: k })) },
    verf: Object.fromEntries(leute.map(([, id]) => [id, Object.fromEntries(TAGE.map((t) => [t, r() < 0.03 ? "nein" : "ja"]))])),
    antraege: [],
    // LOT 4b : registre des titres (juges sans paie) — chacun porte SIPO et SAKRA ; ~3 % expirés avant la semaine
    qualis: leute.flatMap(([, id]) => ["SIPO", "SAKRA"].map((n) => ({ maId: id, name: `Prüfungsschein ${n}`, ablauf: r() < 0.03 ? "2026-12-01" : "2027-06-30" }))),
    masse: { kaesten, schichten, posten, personen },
  };
}
