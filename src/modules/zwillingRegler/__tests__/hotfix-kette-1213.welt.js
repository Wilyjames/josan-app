// ============================================================
//  Z1 · HOTFIX HF1 (13.12.2026) — LE MONDE DE LA CAPTURE DE LA PROD, REPRODUIT (DONNÉES INVENTÉES, aucun nom réel).
//  Heute = dimanche 13.12.2026 ; fenêtre de la chaîne = KW 49 (30.11.) + KW 50 jusqu'à aujourd'hui.
//  Les chiffres de la capture, à l'heure près :
//    Beauftragt 1.052 h = 112 Schichten à 8 h + 8 à 8,6 h (bestätigt) + 8 à 8,4 h (non confirmées) + 4 à 5 h (storniert)
//    Geplant    1.032 h (− 20 h : les quatre Schichten stornierte du samedi)
//    Bestätigt    964,8 h (− 67,2 h : les huit Schichten que deux personnes n'ont pas confirmées)
//    Durchgeführt 0 h dans la vue d'hier : l'app a posé un état de Durchführung VIDE (`{}`) — la mesure se croyait « lue ».
//  Les magasins du constat (Ist-Zeiten, Anwesenheit, Durchführung) existent en deux variantes :
//    `prodLeer` : comme la prod de la capture — rien constaté, seuls des LN arrivés ;
//    `erfasst`  : une semaine réaliste — KW 49 relevée, KW 50 en partie, deux Schichten « nicht durchgeführt ».
// ============================================================
import { namensSchluessel } from "../../../lib/format.js";

export const HEUTE = "2026-12-13";
export const JETZT = "2026-12-13T07:14:00.000Z";   // 08:14 à Berlin, l'heure de la capture
export const W49 = "KW49-erfunden", W50 = "KW50-erfunden";

const UHR = { acht: "06:00-14:30 P30", achtSechs: "06:00-15:21 P45", achtVier: "06:00-14:54 P30", fuenf: "07:00-12:00" };
const person = (bst, i) => `Mitarbeiter ${bst}${String(i + 1).padStart(2, "0")} (erfunden)`;
const tagLeer = (sid) => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });

/** Un bloc (chantier) : `plan` = { [jour]: { uhr, personen:[index], status } }. */
function block(kuerzel, titel, plan, n, wTag) {
  const days = Array.from({ length: 7 }, (_, d) => {
    const t = tagLeer(`${wTag}-${kuerzel}-${d}`);
    if (plan[d]) { t.uhrzeit = plan[d].uhr; t.status = plan[d].status || ""; }
    return t;
  });
  const pers = Array.from({ length: n }, (_, i) => ({ perDay: Object.fromEntries(Object.entries(plan)
    .filter(([, p]) => (p.personen || [...Array(n).keys()]).includes(i)).map(([d]) => [d, { gemeldet: person(kuerzel, i), funktion: "150" }])) }));
  return { titles: Array.from({ length: 7 }, (_, d) => (plan[d] ? titel : "")), days, pers };
}
const tage = (von, bis, uhr, extra = {}) => Object.fromEntries(Array.from({ length: bis - von + 1 }, (_, k) => [von + k, { uhr, ...extra }]));

export const BAUSTELLEN = Object.freeze({ A: "Gleis 3 · Nordkopf", B: "Weiche 12 · Südbahnhof", C: "Brücke Kanalstraße", D: "Bahnübergang km 14,2", E: "Stellwerk West" });

export function wochen() {
  const kw49 = { tag: W49, monday: "2026-11-30", blocks: [
    block("A", BAUSTELLEN.A, { ...tage(0, 4, UHR.acht), 5: { uhr: UHR.fuenf, status: "Storniert" } }, 4, W49),   // 20 × 8 h + 4 × 5 h storniert
    block("B", BAUSTELLEN.B, tage(0, 4, UHR.acht), 3, W49),                                              // 15 × 8 h
    block("C", BAUSTELLEN.C, tage(0, 4, UHR.acht), 3, W49),                                              // 15 × 8 h
    block("D", BAUSTELLEN.D, tage(0, 3, UHR.achtSechs), 2, W49),                                         // 8 × 8,6 h
  ] };
  const kw50 = { tag: W50, monday: "2026-12-07", blocks: [
    block("A", BAUSTELLEN.A, { ...tage(0, 4, UHR.acht), 5: { uhr: UHR.acht, personen: [0, 1] } }, 4, W50),   // 20 + 2 × 8 h
    block("B", BAUSTELLEN.B, tage(0, 4, UHR.acht), 3, W50),                                              // 15 × 8 h
    block("C", BAUSTELLEN.C, tage(0, 4, UHR.acht), 3, W50),                                              // 15 × 8 h
    block("D", BAUSTELLEN.D, tage(0, 4, UHR.acht), 2, W50),                                              // 10 × 8 h
    block("E", BAUSTELLEN.E, tage(0, 3, UHR.achtVier), 2, W50),                                          // 8 × 8,4 h — non confirmées
  ] };
  return [kw49, kw50];
}

/** La porte de Bestätigung : tout le monde a confirmé sa semaine, sauf les deux personnes du chantier E. */
export function bestaetigungsTor() {
  const conf = {};
  for (const w of wochen()) for (const b of w.blocks) for (const p of b.pers) {
    const name = Object.values(p.perDay)[0]?.gemeldet;
    if (!name || name.includes("E0")) continue;
    conf[`${w.tag}_${namensSchluessel(name)}`] = "2026-11-28T10:00:00.000Z|erfunden";
  }
  return { conf, conf2: {}, ab: "2026-08-04" };
}

/** Les LN arrivés (par case chantier × jour) : KW 49 complète pour A, B, C ; KW 50 lundi–mercredi pour A. */
export function lnState() {
  const ln = {};
  for (const bi of [0, 1, 2]) for (let d = 0; d <= 4; d++) ln[`${W49}|${bi}|${d}`] = { st: d === 4 && bi === 2 ? "abgelehnt" : "akzeptiert" };
  for (let d = 0; d <= 2; d++) ln[`${W50}|0|${d}`] = { st: "unterschrieben" };
  return ln;
}

const eid = (w, bi, d, pi) => `${w}_${bi}_${d}_${pi}`;
/** Variante `erfasst` : KW 49 relevée (Ist-Zeiten) ; KW 50 lundi–jeudi relevée pour A, B, D ; vendredi « anwesend » pour A ;
 *  deux Schichten de B mardi constatées « nicht durchgeführt » (krank). */
export function erfasst() {
  const ist = {}, anwesen = {}, durch = {};
  const [kw49, kw50] = wochen();
  kw49.blocks.forEach((b, bi) => b.pers.forEach((p, pi) => Object.keys(p.perDay).forEach((d) => {
    if (bi === 0 && d === "5") return;   // storniert
    ist[eid(W49, bi, d, pi)] = { von: "06:00", bis: "14:30", pause: 30, ts: "2026-12-05T18:00:00Z" };
  })));
  kw50.blocks.forEach((b, bi) => b.pers.forEach((p, pi) => Object.keys(p.perDay).forEach((d) => {
    if (![0, 1, 3].includes(bi) || +d > 3) return;
    if (bi === 1 && d === "1" && pi < 2) return;
    ist[eid(W50, bi, d, pi)] = { von: "06:00", bis: "14:30", pause: 30, ts: "2026-12-11T18:00:00Z" };
  })));
  for (let pi = 0; pi < 4; pi++) anwesen[eid(W50, 0, 4, pi)] = { st: "anwesend", ts: "2026-12-11T06:05:00Z" };
  for (let pi = 0; pi < 2; pi++) {
    const k = `${W50}_${namensSchluessel(person("B", pi))}`;
    durch[k] = { schichten: { [`b1:t1:p${pi}`]: { st: "nicht_durchgefuehrt", grund: "krank" } } };
  }
  return { ist, anwesen, durch };
}

/** Le plan des 4 semaines à venir (14.12.–10.01.) : deux chantiers, des Schichten avec leurs sid. */
export function zukunft() {
  const ws = [];
  const mondays = ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04"];
  mondays.forEach((mo, k) => {
    const tag = `KW${51 + k > 53 ? 1 : 51 + k}-zukunft`;
    ws.push({ tag, monday: mo, blocks: [
      block("A", BAUSTELLEN.A, tage(0, 4, UHR.acht), 4, tag),
      block("C", BAUSTELLEN.C, tage(0, 3, UHR.acht), 3, tag),
    ] });
  });
  return ws;
}

/** La file du Kompass (Fälle) : une Einweisung qui manque à deux Schichten futures, un TÜV qui expire, trois Kraftstoff-Belege. */
export function faelle() {
  return [
    { regel: "einweisung_fehlt", sid: "KW51-zukunft-A-0" },
    { regel: "einweisung_fehlt", sid: "KW51-zukunft-A-1" },
    { regel: "fahrzeug_tuev_laeuft_ab", sid: "KW52-zukunft-C-2" },
    { regel: "kraftstoff_offen", anzahl: 3 },
  ];
}
