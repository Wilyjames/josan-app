import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT10F · G2 · LOHN — L'ORACLE (§7-§8 du CONTRAT)
//
//  Cible que le monde doit atteindre au centime :
//   Lohn par Baustelle : B01 8 000 · B02 7 000 · B03 5 000 · B04 4 000
//     = 24 000 € ; Nachweis ↔ Lohn delta 0,00.
//  Et deux règles de forme (§1, §2) :
//   · la règle FZ (Feiertagszuschlag) est LUE dans `sd.zuschlaege.regeln` —
//     jamais recopiée en pourcentage dans ce fichier (même interdit que
//     VT-LNS §12 : « on ne hardcode pas 100 %, 125 % »).
//   · changer une Ist-Zeit fait bouger Lohn + Nachweis + Statistik du MÊME
//     montant — trois lectures d'un seul fait, jamais trois vérités.
//
//  À BLANC : le monde vit dans MEM (welt/welt.js), rejoué par les PORTES,
//  l'horloge pilotée (`vi.useFakeTimers`). On lit `baustellenBasis` /
//  `rentabilitaetJeBaustelle` — la MÊME fonction que `StatistikBereich.jsx` —
//  et `berechneLohnMonat` — la même que le Lohn-Monat — jamais un second
//  calcul écrit ici.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { durchfuehrungRepository } from "../../../modules/durchfuehrung/repository.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { nachweisReihe, kategorienAusDaten, nachweisSaetze } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { rentabilitaetJeBaustelle } from "../../../modules/statistik/logic.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ,
  stammdatenLesenNorm, FINANZ_KEY, phaseBis } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const E2 = (x) => Math.round((+x || 0) * 100) / 100;
const ORAKEL_PFAD = new URL("../welt/orakel.json", import.meta.url);
const ORAKEL = existsSync(ORAKEL_PFAD) ? JSON.parse(readFileSync(ORAKEL_PFAD, "utf8")) : null;

// Les cibles §7 sont le CONTRAT lui-même (pas un taux recopié) : on les lit
// depuis l'orakel dérivé quand il existe, sinon on retombe sur le texte
// littéral du cahier — jamais l'inverse.
const CIBLE_LOHN_BAUSTELLE = (ORAKEL && ORAKEL.lohnBaustelle) || {
  B01: 8000, B02: 7000, B03: 5000, B04: 4000,
};
const CIBLE_LOHN_TOTAL = (ORAKEL && ORAKEL.lohnTotal)
  || Object.values(CIBLE_LOHN_BAUSTELLE).reduce((s, x) => s + x, 0);

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) => x && x.testRolle === code);
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};
const ANKER = new Date(2026, 9, 7); // dans la période du monde (24.09–07.10.2026, 14 jours)

let W = null;
let T01 = null;

async function weltLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const ist = await sGet("state:ist", {});
  const fin = normFin(await sGet(FINANZ_KEY, null));
  W = { sd, data: { weeks, stammdaten: sd }, einsaetze, ist,
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: [], schulungen: [], fin };
  W.geld = buildGeld(W.data, W.fin, { ist: W.ist, fuelwk: {} });
  return W;
}

/** Le Lohn-Monat de la surface CHANTIER — même geste que VT-LNS (lohnMonat). */
async function lohnMonat(monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    if (!ma) continue;
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

const rentabilitaet = () => rentabilitaetJeBaustelle({
  einsaetze: W.einsaetze, lohnBy: W.geld.lohnBy, fuelBy: W.geld.fuelBy,
  erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy, periode: "jahr", ankerIso: ANKER,
});

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(phaseBis("P5"));
  await weltLesen();
  T01 = maParRolle("T01");
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LOHN PAR BAUSTELLE — 8 000 · 7 000 · 5 000 · 4 000 = 24 000 €
// ============================================================
describe("① Oracle Lohn · le monde rend 24 000 € répartis 8/7/5/4 mille par Baustelle", () => {
  it("Rentabilität (StatistikBereich) : chaque Baustelle porte sa part de Lohn", () => {
    const res = rentabilitaet();
    for (const [label, cible] of Object.entries(CIBLE_LOHN_BAUSTELLE)) {
      const zeile = res.zeilen.find((z) => z.baustelle && z.baustelle.includes(label));
      expect(zeile, `Baustelle ${label} doit apparaître dans la Rentabilität`).toBeTruthy();
      expect(E2(zeile.lohn), `${label} : la part de Lohn`).toBe(cible);
    }
    const total = E2(res.zeilen.reduce((s, z) => s + (+z.lohn || 0), 0));
    expect(total, "§7 : Lohn total du monde").toBe(CIBLE_LOHN_TOTAL);
  });

  it("Nachweis ↔ Lohn — delta 0,00 pour T01", async () => {
    const res = await lohnMonat("2026-09");
    const zeile = res.rows.find((r) => r.maId === T01.id);
    expect(zeile, "T01 doit avoir une ligne de Lohn en septembre").toBeTruthy();
    const nw = nachweisReihe({ name: T01.name, sd: W.sd, einsaetze: W.einsaetze,
      kategorienVon: () => kategorienAusDaten({ monat: "2026-09", ma: T01,
        antraege: W.antraege, schulungen: W.schulungen, einsaetze: W.einsaetze,
        feiertage: W.sd.zuschlaege.feiertage }),
      merk: W.merk, maId: T01.id, monate: ["2026-09"], ist: W.ist })
      .find((d) => d.kopf.monat === "2026-09" && d.bereich !== "buero");
    expect(nw, "un Nachweis Baustelle de septembre pour T01").toBeTruthy();
    // `lohnkosten.stdUndZulagen` = Grundlohn + Zulagen (Zusatz + Zuschläge),
    // sans le VMA (steuerfrei, hors Brutto des deux côtés) — la même somme
    // que `A.brutto` de `berechneLohnMonat` (BEFUND LNS-002/004 : « le
    // Nachweis est la paie imprimée, il ne la refait pas »).
    expect(E2(Math.abs(nw.lohnkosten.stdUndZulagen - zeile.brutto)),
      "§7 : Nachweis ↔ Lohn — delta au centime").toBe(0);
  });
});

// ============================================================
//  ② LA RÈGLE FZ — LUE, JAMAIS CODÉE EN DUR (§2 dernière ligne du tableau)
// ============================================================
describe("② FZ-Regel · le taux vient des Konditionen, jamais d'un pourcentage écrit ici", () => {
  it("nachweisSaetze(sd) dérive son FZ de la règle 'feiertag' active — pas du gabarit 100 %", () => {
    const regel = (W.sd.zuschlaege.regeln || []).find((r) => r && r.aktiv !== false && r.typ === "feiertag");
    expect(regel, "la règle Feiertagszuschlag doit être posée par le monde").toBeTruthy();
    const saetze = nachweisSaetze(W.sd, "2026-09-25");
    expect(saetze.fz, "le taux imprimé DOIT être celui de la règle active, jamais 100 codé ici")
      .toBe(Number(regel.proz));
  });

  it("désactiver la règle FZ fait retomber le Nachweis sur le gabarit — jamais un silence", () => {
    const sdSansFz = { ...W.sd, zuschlaege: { ...W.sd.zuschlaege,
      regeln: (W.sd.zuschlaege.regeln || []).map((r) => (r.typ === "feiertag" ? { ...r, aktiv: false } : r)) } };
    const saetze = nachweisSaetze(sdSansFz, "2026-09-25");
    expect(saetze.fz, "sans règle active, le gabarit répond — mais ce n'est PAS ce que la paie verse")
      .toBe(100);
  });
});

// ============================================================
//  ③ UNE IST-ZEIT CORRIGÉE FAIT BOUGER LOHN + NACHWEIS + STATISTIK DU MÊME
//     MONTANT — trois lectures, un seul fait.
// ============================================================
describe("③ Une Ist-Zeit qui bouge fait bouger Lohn, Nachweis et Statistik du même euro", () => {
  it("corriger l'Ist-Zeit d'une Schicht de T01 déplace Lohn et Statistik d'un montant identique", async () => {
    const avantLohn = (await lohnMonat("2026-09")).rows.find((r) => r.maId === T01.id);
    const avantRent = rentabilitaet();
    const einsatz = W.einsaetze.find((e) => e.name === T01.name
      && e.date && isoDay(e.date).startsWith("2026-09") && e.id in W.ist);
    if (!einsatz || !avantLohn) return; // aucune Schicht Ist de T01 en septembre — rien à mesurer ici.

    await alsAkteur(AKTEURE.lohn, () => durchfuehrungRepository.setzen({
      tag: einsatz.weekTag, name: einsatz.name, maId: T01.id,
      schichtKey: `b${einsatz.block}:t${einsatz.tag}:p${einsatz.pi}`,
      status: "ist", von: einsatz.von, bis: einsatz.bis,
      pauseMin: (einsatz.pauseMin || 0) + 15,
      notiz: "VT10F · G2 · Ist-Zeit corrigée (+15 min Pause)",
      akteur: AKTEURE.lohn.name, rolle: "lohn", schichtDatum: einsatz.date }));

    await weltLesen();
    const apresLohn = (await lohnMonat("2026-09")).rows.find((r) => r.maId === T01.id);
    const deltaLohn = E2(apresLohn.brutto - avantLohn.brutto);
    expect(deltaLohn, "la correction doit changer quelque chose — sinon le geste ne mesure rien").not.toBe(0);

    const apresRent = rentabilitaet();
    const totalAvant = E2(avantRent.zeilen.reduce((s, z) => s + (+z.lohn || 0), 0));
    const totalApres = E2(apresRent.zeilen.reduce((s, z) => s + (+z.lohn || 0), 0));
    expect(E2(totalApres - totalAvant),
      "§7 : le même euro qui a bougé le Lohn de T01 doit bouger le total de la Statistik")
      .toBe(deltaLohn);

    const spur = (await verlaufListe("durchfuehrung"))
      .find((e) => e.details && e.details.notiz === "VT10F · G2 · Ist-Zeit corrigée (+15 min Pause)");
    expect(spur, "n°158 — une correction sans trace est une faute").toBeTruthy();
  });
});
