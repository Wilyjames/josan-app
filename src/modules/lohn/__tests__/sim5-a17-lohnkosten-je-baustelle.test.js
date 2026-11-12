// ============================================================
//  A17 · exigence (2) — « TOUS LES COÛTS REMONTENT » : LA fonction du
//  calcul central « coût salarial par Baustelle et période ».
//
//  Règle de le propriétaire, 22.10 21 h 12 (CONSIGNES-SIM5.md §0 bis l.280-282,
//  sim5/kampagne) : « la somme des coûts par Baustelle = la somme des paies
//  + frais sur la période (banc de rapprochement, rouge d'abord) » —
//  correction nommée : « Istzeiten (calcul central) + O4 (lohn) + O5
//  (statistik/ln) ». Demande de la coordination (23 h 58) : « expose depuis
//  le calcul central UNE fonction coût salarial par Baustelle et période
//  (heures payées + suppléments, au centime), que le banc de rapprochement
//  de lot A lira au lieu de recalculer. »
//
//  LA FONCTION NE RECALCULE RIEN : `lohnkostenJeBaustelle` (logic.js) passe
//  chaque Einsatz par LES MÊMES arbitres que la paie — `zaehltMit`,
//  `lohnEinsatz` (donc la carte des Zeitbefunde : les heures CONSTATÉES),
//  `mindestJeTag`, `kategorienLohn` — et ne fait que GROUPER par
//  `e.baustelle` au lieu de grouper par homme. Ce que la paie verse sans
//  chantier (absences payées, plancher 8 h) sort dans des SEAUX NOMMÉS
//  (`ohneBaustelle`), jamais perdu, jamais réparti en silence : la clôture
//  « Σ Baustellen + seaux = Brutto du mois » est la clause ④.
//
//  LES ORACLES : WAGES-A/B/C de la campagne (SOLL-RECALCUL.json, dérivés à
//  la main, 56/56), sur la fixture financière 03-FIXTURE-5-MA.json — les
//  MÊMES fichiers que le banc d'O4 (3bc036eec). Un centime est un écart.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung, geldLinie, netMinutes, grundlohnAm } from "../../../lib/lohn.js";
import { berechneLohnMonat, lohnkostenJeBaustelle } from "../logic.js";

const BASIS = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21";
const lies = (p) => JSON.parse(readFileSync(`${BASIS}/${p}`, "utf8"));
const RECALCUL = lies("SOLL-RECALCUL.json");
const FIXTURE = lies("paket/03-FIXTURE-5-MA.json");

const oracle = (id) => {
  const l = (RECALCUL.lignes || []).find((x) => x.id === id);
  if (!l) throw new Error(`oracle absent de SOLL-RECALCUL.json : ${id}`);
  return l.soll_contrat;
};
const ct = (eur) => Number(eur) * 100;
const EXACT = 9;

// ---- la fixture financière, dans la forme de la maison (comme O4) ------
const MAS = FIXTURE.employees.map((e) => ({
  id: e.id, name: `P-A17K-${e.name}`, vertrag: "vollzeit_168", steuerklasse: "1",
}));
const nomDe = (id) => MAS.find((m) => m.id === id).name;
const loehne = {};
for (const e of FIXTURE.employees) {
  loehne[e.id] = { std: e.grundlohn_cents / 100 };
  if (e.function_bonus_mode === "individual") {
    loehne[e.id].zusaetze = { "150": e.function_bonus_cents / 100 };
  }
}
const SD = normSd({
  mitarbeiter: MAS, loehne,
  funktionsZusaetze: { "150": 2, "100": 1 },
  zuschlaege: { feiertage: [], regeln: [] }, // BASE : aucune majoration (fixture)
});
const KONFIG = { nurBestaetigt: false };
const STATUS = "Erfolgreich";
/** Une Schicht FINANCIÈRE de la fixture — elle porte son chantier (site). */
const schicht = (d) => ({
  id: `a17k-${d.id}`, name: nomDe(d.employee), funktion: d.function,
  date: new Date(`${d.date}T00:00:00.000Z`), von: d.start, bis: d.end,
  net: netMinutes(d.start, d.end), baustelle: `SIM-${d.site}`,
  status: STATUS, wirk: statusWirkung(STATUS), uhrzeit: `${d.start}-${d.end}`,
});
const EINSAETZE = FIXTURE.financial_shifts.map(schicht);
const MONAT = "2026-11";
const kosten = (zusatz = {}) => lohnkostenJeBaustelle({
  einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
  vonMonat: MONAT, bisMonat: MONAT, ...zusatz });

describe("A17 · coût salarial par Baustelle — ⓿ les oracles sont ceux de la campagne", () => {
  it("WAGES-A/B/C et la fixture financière se lisent, rien n'est recopié", () => {
    for (const id of ["WAGES-A", "WAGES-B", "WAGES-C"]) {
      expect(() => oracle(id), `oracle ${id}`).not.toThrow();
    }
    expect(FIXTURE.financial_shifts).toHaveLength(5);
    for (const s of EINSAETZE) expect(s.net, s.id).toBe(480);
  });
});

describe("A17 · ① les sites A et C tombent sur l'oracle, au centime", () => {
  it("SIM-A : M01 (22,00) + M02 (19,00) × 8 h = WAGES-A", () => {
    const r = kosten();
    expect(ct(r.baustellen["SIM-A"].gesamt)).toBeCloseTo(oracle("WAGES-A"), EXACT);
    expect(r.baustellen["SIM-A"].minuten, "les heures payées voyagent avec l'euro").toBe(960);
  });
  it("SIM-C : M05 à sa surcharge INDIVIDUELLE (23,00) = WAGES-C", () => {
    const r = kosten();
    expect(ct(r.baustellen["SIM-C"].gesamt)).toBeCloseTo(oracle("WAGES-C"), EXACT);
    expect(r.baustellen["SIM-C"].minuten).toBe(480);
  });
});

describe("A17 · ② le site B et la formation UP — l'attribution est NOMMÉE", () => {
  it("SIM-B (Einsätze) + UP du site B (fixture) = WAGES-B, sans trou ni doublon", () => {
    // La fixture attribue la formation payée de M03 au site B (training.site).
    // Dans la maison, une formation est une KATEGORIE sans chantier (décision
    // 29 / n°277) : la fonction la rend donc dans le seau `ohneBaustelle`,
    // au Grundlohn SEUL (UP-M03) — et c'est le banc de rapprochement qui
    // l'attribue par SA connaissance de la fixture. Rien n'est réparti en
    // silence, rien n'est perdu : B-Einsätze + UP = l'oracle.
    const t = FIXTURE.training;
    const kategorien = new Map([[nomDe(t.employee),
      [{ kuerzel: "UP", stunden: t.net_minutes / 60, datum: t.date }]]]);
    const r = kosten({ kategorienJeMa: kategorien });
    const b = ct(r.baustellen["SIM-B"].gesamt);
    const up = ct(r.ohneBaustelle.kategorien);
    expect(up, "l'UP au Grundlohn seul (UP-M03)").toBeCloseTo(oracle("UP-M03"), EXACT);
    expect(b + up, "WAGES-B = Einsätze du site + la formation que la fixture y attache")
      .toBeCloseTo(oracle("WAGES-B"), EXACT);
    // et la dérivation à la main se relit : 16800 + 14400 + 7600
    expect(b).toBeCloseTo(oracle("WAGES-B") - oracle("UP-M03"), EXACT);
  });
});

describe("A17 · ③ le plancher 8 h sort dans son seau — jamais réparti en silence", () => {
  it("une journée courte après le Stichtag : l'Aufstockung est au seau, pas sur un chantier", () => {
    // décision du volet 4 (concept) : l'Aufstockung n'est PAS attribuée par
    // Baustelle — la Statistik reste au réel tant que le propriétaire n'a pas tranché
    // l'attribution. La fonction rend l'euro dans `ohneBaustelle.mindest`.
    const kurz = { ...schicht(FIXTURE.financial_shifts[0]), id: "a17k-kurz",
      von: "08:00", bis: "13:30", net: netMinutes("08:00", "13:30"),
      uhrzeit: "08:00-13:30", date: new Date("2026-11-09T00:00:00.000Z") };
    const r = lohnkostenJeBaustelle({ einsaetze: [kurz], sd: SD, konfig: KONFIG,
      vonMonat: MONAT, bisMonat: MONAT });
    // 300 min payées à 22,00 €/h sur le chantier ; (480−300) min au seau
    expect(ct(r.baustellen["SIM-A"].gesamt)).toBeCloseTo(ct(300 / 60 * 22), EXACT);
    expect(r.ohneBaustelle.mindestMin).toBe(180);
    expect(ct(r.ohneBaustelle.mindest)).toBeCloseTo(ct(180 / 60 * 22), EXACT);
  });
});

describe("A17 · ④ LA CLÔTURE : Σ Baustellen + seaux = le Brutto de la paie", () => {
  it("la même somme que berechneLohnMonat, au centime — aucun trou, aucun doublon", () => {
    const t = FIXTURE.training;
    const kategorien = new Map([[nomDe(t.employee),
      [{ kuerzel: "UP", stunden: t.net_minutes / 60, datum: t.date }]]]);
    const r = kosten({ kategorienJeMa: kategorien });
    const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
      monat: MONAT, kategorienJeMa: kategorien });
    const paie = res.rows.reduce((s, A) => s + A.brutto, 0);
    const funktion = Object.values(r.baustellen).reduce((s, b) => s + b.gesamt, 0)
      + r.ohneBaustelle.kategorien + r.ohneBaustelle.mindest;
    expect(ct(funktion), "Σ chantiers + seaux = Σ paies").toBeCloseTo(ct(paie), EXACT);
    expect(ct(r.summe.gesamt), "et la fonction publie cette somme elle-même")
      .toBeCloseTo(ct(paie), EXACT);
  });
});

describe("A17 · ⑤ la PÉRIODE coupe, les arbitres de la paie arbitrent", () => {
  it("une Schicht hors période ne compte pas ; un statut qui ne compte pas non plus", () => {
    const dezember = { ...EINSAETZE[0], id: "a17k-dez",
      date: new Date("2026-12-01T00:00:00.000Z") };
    const storniert = { ...EINSAETZE[1], id: "a17k-storno",
      status: "Storniert", wirk: statusWirkung("Storniert") };
    const r = lohnkostenJeBaustelle({ einsaetze: [...EINSAETZE, dezember, storniert],
      sd: SD, konfig: KONFIG, vonMonat: MONAT, bisMonat: MONAT });
    // même totaux que sans les deux intrus : décembre coupé, storno arbitré
    expect(ct(r.baustellen["SIM-A"].gesamt)).toBeCloseTo(oracle("WAGES-A"), EXACT);
    expect(ct(r.baustellen["SIM-C"].gesamt)).toBeCloseTo(oracle("WAGES-C"), EXACT);
  });
  it("les heures CONSTATÉES commandent : un Ist plus court paie moins, ici aussi", () => {
    // n°275 / volet 1 : la carte des Zeitbefunde (`karteOder`, le MÊME arbitre
    // que la paie) commande les minutes. 480 min planifiées, Ist 08:00-12:30
    // constaté « ok » → 270 min (< 5 h : pas de pause retranchée).
    const e = EINSAETZE[4]; // SIM-C, M05, 23,00 €/h
    const r = lohnkostenJeBaustelle({ einsaetze: [e], sd: SD, konfig: KONFIG,
      vonMonat: MONAT, bisMonat: MONAT,
      ist: { [e.id]: { st: "ok", von: "08:00", bis: "12:30" } } });
    expect(ct(r.baustellen["SIM-C"].gesamt), "4 h 30 constatées × 23,00")
      .toBeCloseTo(ct(270 / 60 * 23), EXACT);
    expect(r.baustellen["SIM-C"].minuten).toBe(270);
  });
});

describe("A17 · ⑧ un centime est un écart — la comparaison mord", () => {
  it("au centime et au dixième de centime, dans les deux sens", () => {
    const vrai = ct(kosten().baustellen["SIM-A"].gesamt);
    const soll = oracle("WAGES-A");
    expect(vrai).toBeCloseTo(soll, EXACT);
    expect(() => expect(vrai).toBeCloseTo(soll + 1, EXACT)).toThrow();
    expect(() => expect(vrai).toBeCloseTo(soll - 1, EXACT)).toThrow();
    expect(() => expect(vrai).toBeCloseTo(soll + 0.1, EXACT)).toThrow();
    // et le centime affiché (geldLinie) est le même entier
    expect(ct(geldLinie(kosten().baustellen["SIM-A"].gesamt))).toBeCloseTo(soll, EXACT);
  });
  it("le Grundlohn du jour de la fixture est bien celui que la maison lit", () => {
    expect(grundlohnAm(SD, "M03", FIXTURE.training.date)).toBe(19);
  });
});
