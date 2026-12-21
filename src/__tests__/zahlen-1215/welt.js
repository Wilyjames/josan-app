// ============================================================
//  Z · ZAHLEN 1215 (15.12.2026) — LE MONDE FIXE DU REGISTRE DES CHIFFRES (docs/zahlen/REGISTER-1215.json).
//  DONNÉES INVENTÉES « (erfunden) », aucun nom réel, aucun montant réel. Chaque chiffre du registre est calculé à la
//  main sur CE monde (la colonne « rechnung » du registre), puis le banc le fait calculer par le moteur de l'écran.
//  Les mondes qui existaient déjà sont repris tels quels (jamais copiés) :
//   · W1  = la Kette de la capture (hotfix-kette-1213.welt.js) — KW 49–50, heute dimanche 13.12.2026, 08:14 Berlin ;
//   · W1L = la lecture du Leitstand sur W1 (kette-im-leitstand-1214.welt.js) ;
//   · W2  = le Regler et les Abläufe (hotfix-regler-1213.welt.js) ;
//   · W4  = Musterstadt (src/lib/zwilling/__tests__/_musterstadt-welt.js) pour Unterkunft et Material.
//  Les mondes neufs, ici :
//   · W3  = la semaine KW 52 (Mo 21.12.2026) de la revue, point 1 et R39 : une seule personne X (SI + SA) ;
//   · W5  = Neue Baustelle (revue, point 2 ; R40) ;
//   · W6  = une Schicht de 8 Std. bloquée deux fois (revue, point 4 ; R44) ;
//   · W7  = les six semaines du ch. 15 (revue, point 5 ; R46) ;
//   · W8  = 16 personnes, 1.–15.12.2026, 43 Berichte sur 176 jours dus (R53) ;
//   · W9  = Mein Zwilling, quatre choses à faire au 15.12.2026 ;
//   · W10 = Kraftstoff, 7 Fahrten sans montant (R54) ;
//   · W11 = le lundi 14.12.2026 de la Lage (R51 : 280,5 Std. geplant, 211,5 Std. bestätigt) ;
//   · W12 = la frontière dimanche–lundi et le changement d'heure (R04, R05).
//  PUR : aucun import de React, aucune horloge (les bancs figent l'heure eux-mêmes).
// ============================================================
import { emptyBlock } from "../../lib/woche.js";
import { namensSchluessel } from "../../lib/format.js";

export * as W1 from "../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
export * as W1L from "../../modules/zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
export * as W2 from "../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
export { welt as musterstadt } from "../../lib/zwilling/__tests__/_musterstadt-welt.js";

/** L'heure figée de tous les bancs Zahlen (sauf W1/W1L/W2, qui portent la leur) : mardi 15.12.2026, 10:00 Berlin. */
export const JETZT = "2026-12-15T09:00:00.000Z";
export const HEUTE = "2026-12-15";

// ------------------------------------------------------------
//  W3 — Machbarkeit et Abdeckung, KW 52 (revue point 1, R37, R39)
// ------------------------------------------------------------
export const W3_MONTAG = "2026-12-21";
const W3_TAGE = ["2026-12-21", "2026-12-22", "2026-12-23"];
/** Un Kasten : ses postes ouverts (fonction posée, personne absente) un seul jour `d`. */
export function kasten(titel, d, uhrzeit, funktionen) {
  const b = emptyBlock();
  b.titles = Array(7).fill(titel);
  b.days[d] = { ...b.days[d], uhrzeit, kunde: "Musterkunde (erfunden)" };
  b.pers = funktionen.map((fn) => { const p = { perDay: Array(7).fill(null).map(() => ({})) }; p.perDay[d] = { funktion: fn, gemeldet: "" }; return p; });
  return b;
}
export const PERSON_X = Object.freeze({ id: "ma-x", name: "Person X (erfunden)", scheine: ["SiPo-Schein", "Sakra-Schein"] });
/** R38 : Y n'a que le Schein SI. */
export const PERSON_Y = Object.freeze({ id: "ma-y", name: "Person Y (erfunden)", scheine: ["SiPo-Schein"] });
/** La semaine et tout ce que wochePruefen et bedarfsprognose lisent. */
export function w3Woche(kaesten, personen = [PERSON_X], { monday = W3_MONTAG, tag = "21.12-27.12.26", tage = W3_TAGE } = {}) {
  const week = { tag, monday, blocks: kaesten };
  return {
    week, weeks: [week],
    sd: { mitarbeiter: personen.map(({ id, name }) => ({ id, name })) },
    verf: Object.fromEntries(personen.map((p) => [p.id, Object.fromEntries(tage.map((i) => [i, "ja"]))])),
    antraege: [],
    dokumente: { maDokumente: [], dokumentTypen: [], schulungen: [],
      qualis: personen.flatMap((p) => (p.scheine || []).map((n, i) => ({ id: `${p.id}-${i}`, maId: p.id, name: n, ablauf: "2028-01-01" }))) },
    jetzt: JETZT,
  };
}
const NACHT = "22:00-06:00";
export const W3 = Object.freeze({
  /** A et B, lundi 22:00–06:00, un SI chacun ; une seule personne X. */
  ab: () => w3Woche([kasten("Baustelle A (erfunden)", 0, NACHT, ["100 SI"]), kasten("Baustelle B (erfunden)", 0, NACHT, ["100 SI"])]),
  /** A demande un SI, B un SA, mêmes heures ; X a les deux Scheine. */
  siSa: () => w3Woche([kasten("Baustelle A (erfunden)", 0, NACHT, ["100 SI"]), kasten("Baustelle B (erfunden)", 0, NACHT, ["150 SA"])]),
  /** R39 : un Kasten de 3 SI. */
  einKastenDrei: () => w3Woche([kasten("Baustelle A (erfunden)", 0, NACHT, ["100 SI", "100 SI", "100 SI"])]),
  /** R39 : trois Kästen simultanés d'un SI. */
  dreiKaesten: () => w3Woche(["A", "B", "C"].map((x) => kasten(`Baustelle ${x} (erfunden)`, 0, NACHT, ["100 SI"]))),
  /** R38 : A (SI) et B (SA), X (SI + SA) et Y (SI seul), dans cet ordre… */
  siSaXY: () => w3Woche([kasten("Baustelle A (erfunden)", 0, NACHT, ["100 SI"]), kasten("Baustelle B (erfunden)", 0, NACHT, ["150 SA"])], [PERSON_X, PERSON_Y]),
  /** … puis chantiers et personnes dans l'ordre inverse. */
  siSaYXumgekehrt: () => w3Woche([kasten("Baustelle B (erfunden)", 0, NACHT, ["150 SA"]), kasten("Baustelle A (erfunden)", 0, NACHT, ["100 SI"])], [PERSON_Y, PERSON_X]),
});
/** Les entrées de bedarfsprognose pour une semaine W3 (horizon 2 KW depuis JETZT). */
export const w3Prognose = (w) => ({ weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
  qualis: w.dokumente.qualis, horizontKW: 2, jetzt: w.jetzt });
/** Les entrées de machbarkeitJeKw (VorausO2) pour une semaine W3. */
export const w3O2 = (w) => ({ wochen: [w.week], q: { weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: [], vw: { maDokumente: [], dokumentTypen: [], schulungen: [] },
  qualis: w.dokumente.qualis }, jetzt: w.jetzt });

// ------------------------------------------------------------
//  W12 — la frontière dimanche–lundi (R04) et le changement d'heure (R05)
// ------------------------------------------------------------
/** X tient A le dimanche 27.12. 22:00–06:00 (KW 52), puis B le lundi 28.12. 14:00–22:00 (KW 53) : 8 Std. de repos. */
export function w12Grenze() {
  const so = kasten("Baustelle A (erfunden)", 6, NACHT, ["100 SI"]); so.pers[0].perDay[6].gemeldet = PERSON_X.name;   // X arbeitet So 27.12. 22:00–Mo 06:00
  const kw52 = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [so] };
  const kw53 = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [kasten("Baustelle B (erfunden)", 0, "14:00-22:00", ["100 SI"])] };
  const tage = ["2026-12-27", "2026-12-28"];
  return { weeks: [kw52, kw53], kw53, sd: { mitarbeiter: [{ id: PERSON_X.id, name: PERSON_X.name }] },
    verf: { [PERSON_X.id]: Object.fromEntries(tage.map((i) => [i, "ja"])) }, antraege: [],
    dokumente: { maDokumente: [], dokumentTypen: [], schulungen: [], qualis: [{ id: "x-0", maId: PERSON_X.id, name: "SiPo-Schein", ablauf: "2028-01-01" }] },
    jetzt: JETZT };
}
/** Deux nuits de changement d'heure : 24./25.10.2026 (Winterzeit, 9 Std. réelles) et 27./28.03.2027 (Sommerzeit, 7 Std.). */
export const W12_DST = Object.freeze([
  { nacht: "2026-10-24", uhrzeit: NACHT, echt: 9, label: "Rückstellung auf Winterzeit" },
  { nacht: "2027-03-27", uhrzeit: NACHT, echt: 7, label: "Umstellung auf Sommerzeit" },
]);

// ------------------------------------------------------------
//  W5 — Neue Baustelle (revue point 2, R40)
// ------------------------------------------------------------
const leerTag = (i, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s-${i}` });
const w5Block = (titel, tage, wer, fn) => ({
  titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leerTag(`${wer}-${d}`, tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: [{ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: wer, funktion: fn }])) }],
});
/** La semaine du plan : chaque personne est planifiée les jours ouvrés où elle N'EST PAS libre. */
const w5Woche = (aBelegt, bBelegt) => ({ tag: "KW52-erfunden", monday: "2026-12-21",
  blocks: [w5Block("Baustelle A (erfunden)", aBelegt, "Person A (erfunden)", "100"), w5Block("Baustelle B (erfunden)", bBelegt, "Person B (erfunden)", "100")] });
export const W5 = Object.freeze({
  eingabe: Object.freeze({ personen: 2, tage: 1, stundenJeTag: 8, funktion: "100 SI" }),
  /** A libre seulement lundi, B seulement mardi. */
  revue: () => w5Woche([1, 2, 3, 4], [0, 2, 3, 4]),
  /** Témoin : A et B libres tous deux lundi. */
  zeuge: () => w5Woche([1, 2, 3, 4], [1, 2, 3, 4]),
});

// ------------------------------------------------------------
//  W6 — une Schicht de 8 Std. bloquée deux fois (revue point 4, R44)
// ------------------------------------------------------------
export const W6 = Object.freeze({
  schicht: Object.freeze({ sid: "sid-1", baustelle: "Baustelle Nord (erfunden)", iso: "2026-12-16", e: { id: "e1", name: "Person A (erfunden)" }, stunden: 8, geplant: true }),
  unterkunft: Object.freeze({ id: "f-u", regel: "unterkunft_fehlt", sid: "sid-1", text: "Unterkunft fehlt", aktion: { view: "unterkunft" } }),
  material: Object.freeze({ id: "f-m", regel: "material_nicht_bereit", sid: "sid-1", text: "Material nicht bereit", aktion: { view: "material" } }),
  unterkunft2: Object.freeze({ id: "f-u2", regel: "unterkunft_fehlt", sid: "sid-1", text: "Unterkunft fehlt (zweite Meldung)", aktion: { view: "unterkunft" } }),
  kette: Object.freeze({ luecke: 12, engpass: null, glieder: [] }),
});

// ------------------------------------------------------------
//  W7 — les six semaines du ch. 15 (revue point 5, R46)
// ------------------------------------------------------------
export const W7_MONTAGE = Object.freeze(["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"]);
export function w7Historie(umgekehrt = false) {
  const z = (montag, glied, stunden) => ({ montag, glied, stunden });
  const zeilen = [
    ...W7_MONTAGE.map((m) => z(m, 1, 100)),
    ...[75, 90, 75, 90, 75].map((v, i) => z(W7_MONTAGE[i], 3, v)),       // Bestätigt S1–S5 (S6 absente)
    ...[35, 60, 35, 60, 35].map((v, i) => z(W7_MONTAGE[i + 1], 5, v)),   // Nachgewiesen S2–S6 (S1 absente)
  ];
  return umgekehrt ? [...zeilen].reverse() : zeilen;
}

// ------------------------------------------------------------
//  W8 — 16 personnes, décembre jusqu'au 15.12.2026 : 43 Berichte sur 176 jours dus (R53)
// ------------------------------------------------------------
/** Les jours ouvrés du 01.12. au 15.12.2026 : mar. 1 → ven. 4, lun. 7 → ven. 11, lun. 14, mar. 15 = 11 jours. */
export const W8_TAGE = Object.freeze(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-14", "2026-12-15"]);
/** 16 personnes ; les 43 Berichte sont tous rendus AVANT aujourd'hui : 2 personnes × 10 jours + 23 personnes-jours le 1.12.–4.12. */
export function w8Team() {
  const personen = [];
  let rest = 43;
  for (let i = 0; i < 16; i++) {
    const n = i < 2 ? 10 : i < 2 + 5 ? 4 : i === 7 ? 3 : 0;   // 20 + 20 + 3 = 43
    const tage = W8_TAGE.slice(0, n).map((datum) => ({ datum, status: "einsatz", n_erledigt: 1, n_geplant: 0, n_ziel: 0 }));   // forme Team (tagesbericht_team)
    rest -= tage.length;
    personen.push({ profil_id: `p-${String(i + 1).padStart(2, "0")}`, email: null, tage,
      funktionen: [{ funktion_id: "f-1", gueltig_ab: "2026-11-01", gueltig_bis: null }] });
  }
  if (rest !== 0) throw new Error(`W8 : ${rest}`);
  return { personen };
}

// ------------------------------------------------------------
//  W9 — Mein Zwilling, mardi 15.12.2026 : quatre choses à faire
// ------------------------------------------------------------
export const W9 = Object.freeze({
  heute: HEUTE,
  schritte: Object.freeze([{ aufgabe_id: "a-1", name: "Abwesenheit: Ersatz finden", nr: 2, titel: "Ersatz bestätigen (erfunden)", frist: "2026-12-14", funktion: "Disposition Nord (erfunden)" }]),
  netz: Object.freeze([{ vorgang: "v-1", name: "Fahrzeug: TÜV (erfunden)", nr: 1, titel: "Termin vereinbaren", frist: "2026-12-15", funktion: "Fuhrpark (erfunden)" }]),
  katalog: Object.freeze([{ aufgabe_id: "k-1", name: "Materialrückgabe (erfunden)", nr: 3, titel: "Rückgabe prüfen", frist: "2026-12-18", funktion: "Material (erfunden)" }]),
  auftraege: Object.freeze([{ id: "t-1", titel: "Unterlagen nachreichen (erfunden)", frist: "2026-12-22", funktion: "Verwaltung (erfunden)" }]),
});

// ------------------------------------------------------------
//  W10 — Kraftstoff : la Wochenprognose d'une semaine (R54)
// ------------------------------------------------------------
/** La somme que rend wochenPrognose (kraftstoff/wochenPrognose.js#summen) : 7 Fahrten, aucune avec un montant. */
export const W10_OHNE_BETRAG = Object.freeze({ anzahl: 7, offen: 7, geschaetzt: 0, km: 120, liter: 10, eur: 0, vollstaendig: false });
/** R54, la suite : 7 sans montant, 1 vraie Fahrt à 0,00 €, 1 à 21,50 € (9 Fahrten). */
export const W10_GEMISCHT = Object.freeze({ anzahl: 9, offen: 7, geschaetzt: 0, km: 160, liter: 13, eur: 21.5, vollstaendig: false });
export const W10_SD = Object.freeze({ mitarbeiter: [], preis: "1.72" });
export const W10_WOCHE = Object.freeze({ tag: "KW52-erfunden", monday: "2026-12-21", blocks: [] });

// ------------------------------------------------------------
//  W11 — le lundi 14.12.2026 de la Lage (R51) : 280,5 Std. au plan, 211,5 Std. bestätigt, rien encore constaté
// ------------------------------------------------------------
export const W11_TAG = "KW51-erfunden";
const W11_KAESTEN = Object.freeze([
  { kuerzel: "G", titel: "Gleis 7 · Ostkopf (erfunden)", uhr: "06:00-15:00 P30", n: 15, offen: [9, 10, 11, 12, 13, 14] },   // 15 × 8,5 = 127,5 ; 6 × 8,5 = 51 non confirmées
  { kuerzel: "W", titel: "Weiche 4 · Hafen (erfunden)", uhr: "06:00-14:30 P30", n: 9, offen: [] },                          //  9 × 8   =  72
  { kuerzel: "B", titel: "Brücke Mühlweg (erfunden)", uhr: "06:00-15:45 P45", n: 9, offen: [7, 8] },                        //  9 × 9   =  81 ; 2 × 9 = 18 non confirmées (45 min : la pause légale au-delà de 9 Std.)
]);
const w11Person = (k, i) => `Mitarbeiter ${k}${String(i + 1).padStart(2, "0")} (erfunden)`;
/** La semaine KW 51 : chaque Kasten le lundi (0) ET le mardi (1) — le mardi est aujourd'hui : il n'est pas encore clos. */
export function w11Wochen() {
  const blocks = W11_KAESTEN.map((k) => ({
    titles: Array.from({ length: 7 }, (_, d) => (d <= 1 ? k.titel : "")),
    days: Array.from({ length: 7 }, (_, d) => ({ ...leerTag(`${W11_TAG}-${k.kuerzel}-${d}`, d <= 1 ? k.uhr : "") })),
    pers: Array.from({ length: k.n }, (_, i) => ({ perDay: { 0: { gemeldet: w11Person(k.kuerzel, i), funktion: "150" }, 1: { gemeldet: w11Person(k.kuerzel, i), funktion: "150" } } })),
  }));
  return [{ tag: W11_TAG, monday: "2026-12-14", blocks }];
}
/** La porte de Bestätigung : tout le monde a confirmé, sauf 6 personnes de G et 2 de B (69 Std. le lundi). */
export function w11Tor() {
  const conf = {};
  for (const k of W11_KAESTEN) for (let i = 0; i < k.n; i++) {
    if (k.offen.includes(i)) continue;
    conf[`${W11_TAG}_${namensSchluessel(w11Person(k.kuerzel, i))}`] = "2026-12-11T10:00:00.000Z|erfunden";
  }
  return { conf, conf2: {}, ab: "2026-08-04" };
}
/** La lecture du Leitstand (leitstandLesen) : rien encore constaté (Ist, Anwesenheit, Durchführung lus et vides), aucun LN. */
export const w11Daten = () => ({ weeks: w11Wochen(), lnState: {}, istState: {}, wahr: { ist: {}, anwesen: {}, durch: {} }, projekte: [], lvMeldungen: null,
  soll: null, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT, fakten: [] });
