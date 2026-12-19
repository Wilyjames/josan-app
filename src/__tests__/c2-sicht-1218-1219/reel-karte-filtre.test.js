// ============================================================
//  C2-SICHT-1218 (I160b, compte 2, 19.12.2026) — bilan I154b lot 4, anschluss/sicht-1218 ④ « une seule porte ».
//  zwilling/reel.js (COMPTE2 ffbf90b2dc / fdea72c851) lit anschluss/echt.js : unternehmenEcht passe chaque verdict par
//  verdiktFuerLeser, karteEcht NON (anzeigeEcht(…).zustand nu). Correctif derrière la clé NEUVE fix:sicht_reel_leser_1219
//  (livrée AUS, fiche docs/schalter/fix-sicht-reel-leser-1219.md) : AN → la Karte passe le même filtre (refusé →
//  « zu_bestaetigen ») ; AUS → la Karte d'avant, à l'octet (renvoi C1 P-61 du 19.12, 06:04Z).
//  ① AUS (absente, « aus », « AN », « true », « ») : karteEcht = la Karte calculée comme à la tête (anzeigeEcht nu), objet
//    profondément égal, pour 4 lecteurs ; verdiktFuerLeser n'est PAS appelé par karteEcht ; source : l'expression d'avant
//    est gardée à l'octet derrière sichtReelLeserAn().
//  ② AN : chaque état = celui de verdiktFuerLeser pour CE lecteur ; un verdict que le filtre refuse → « zu_bestaetigen ».
//  ③ contre-épreuve : un filtre qui marque son passage — AN : chaque Schicht marquée ; AUS : aucune.
//  Le nom de reel.js dans LAUF_LESER (sicht.js, zone C1) : patch docs/plan-1217/compte2/besoins/I160/.
//  Données INVENTÉES (_echtWelt.js). Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const filtre = { verweigern: false, marke: false, aufrufe: 0 };
vi.mock("../../modules/v2/anschluss/sicht.js", async (orig) => {
  const m = await orig();
  return { ...m, verdiktFuerLeser: (v, L) => { filtre.aufrufe += 1; return filtre.verweigern ? null : filtre.marke ? { ...v, zustand: "GEFILTERT" } : m.verdiktFuerLeser(v, L); } };
});
const { karteEcht, SICHT_REEL_LESER, sichtReelLeserAn } = await import("../../modules/v2/ansicht/zwilling/reel.js");
const { echtStand } = await import("../../modules/v2/anschluss/__tests__/_echtWelt.js");
const { lauf, anzeigeEcht, _laufLeeren } = await import("../../modules/v2/anschluss/echt.js");
const sicht = await import("../../modules/v2/anschluss/sicht.js");

const WURZEL = path.resolve(__dirname, "../../..");
const QUELLE = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/zwilling/reel.js"), "utf8");
const ALLE = { plan: true, antraege: true, verwaltung: true, personalakte: true, fuhrpark: true, unterkunft: true, material: true };
const leser = (weg = []) => Object.freeze({ profil: "disponent", gelesen: true, darf: Object.freeze(Object.fromEntries(Object.entries(ALLE).map(([k, v]) => [k, weg.includes(k) ? false : v]))) });
const LESER = [leser(), leser(["fuhrpark"]), leser(["unterkunft"]), leser(["fuhrpark", "unterkunft", "material", "verwaltung"])];
const HEUTE = "2026-12-15";
/** La semaine inventée avec deux indisponibilités (MA-03, MA-06 « nein » les 15. et 16.12.) : des états ≠ « zu_bestaetigen ». */
const stand = () => { const s = echtStand(); for (const id of ["e03", "e06"]) s.verf[id] = { ...s.verf[id], "2026-12-15": "nein", "2026-12-16": "nein" }; return s; };
const karte = (k) => schalterLeserSetzen(() => k);
const zustaende = (k) => k.orte.flatMap((o) => o.schichten.map((s) => [s.id, s.zustand]));
const roh = () => { const l = lauf({ ...stand(), week: null }, { heute: HEUTE }); return { l, z: new Map(l.r.verdikte.map((v) => [v.engagementId, anzeigeEcht(v, l.a, null, l).zustand])) }; };
beforeEach(() => { _laufLeeren(); filtre.verweigern = false; filtre.marke = false; filtre.aufrufe = 0; });
afterEach(() => schalterLeserSetzen(null));

describe("① clé fix:sicht_reel_leser_1219 AUS : la Karte d'avant, à l'octet", () => {
  it.each([[{}], [{ [SICHT_REEL_LESER]: "aus" }], [{ [SICHT_REEL_LESER]: "AN" }], [{ [SICHT_REEL_LESER]: "true" }], [{ [SICHT_REEL_LESER]: "" }]])("carte %j", (k) => {
    karte(k);
    expect(sichtReelLeserAn()).toBe(false);
    for (const L of LESER) {
      filtre.aufrufe = 0;
      const k1 = karteEcht(stand(), { heute: HEUTE, leser: L });
      expect(filtre.aufrufe).toBe(0);
      const { z } = roh();
      expect(zustaende(k1).length).toBeGreaterThan(0);
      for (const [id, s] of zustaende(k1)) expect(s, id).toBe(z.get(id) || "zu_bestaetigen");
    }
  });
  it("source : l'expression de la tête (anzeigeEcht(v, l.a, null, l).zustand) est gardée telle quelle sous la clé AUS", () => {
    const k = QUELLE.slice(QUELLE.indexOf("export function karteEcht"));
    expect(k).toMatch(/sichtReelLeserAn\(\) \? \(verdiktFuerLeser\(anzeigeEcht\(v, l\.a, null, l\), leser\) \|\| \{\}\)\.zustand : anzeigeEcht\(v, l\.a, null, l\)\.zustand/);
    expect(SICHT_REEL_LESER).toBe("fix:sicht_reel_leser_1219");
  });
});

describe("② clé AN : l'état de la Karte vient du filtre du lecteur", () => {
  it.each(LESER.map((L) => [L.darf]))("lecteur %j : chaque état = verdiktFuerLeser", (darf) => {
    karte({ [SICHT_REEL_LESER]: "an" });
    const L = LESER.find((x) => x.darf === darf);
    const k1 = karteEcht(stand(), { heute: HEUTE, leser: L });
    expect(filtre.aufrufe).toBeGreaterThan(0);
    const { l } = roh();
    const soll = new Map(l.r.verdikte.map((v) => [v.engagementId, (sicht.verdiktFuerLeser(anzeigeEcht(v, l.a, null, l), L) || {}).zustand]));
    for (const [id, s] of zustaende(k1)) expect(s, id).toBe(soll.get(id) || "zu_bestaetigen");
  });
  it("le filtre refuse tout → chaque Schicht « zu_bestaetigen », aucun état réel ne passe", () => {
    karte({ [SICHT_REEL_LESER]: "an" });
    filtre.verweigern = true;
    const z = zustaende(karteEcht(stand(), { heute: HEUTE, leser: LESER[0] }));
    expect(z.length).toBeGreaterThan(0);
    expect(z.every(([, s]) => s === "zu_bestaetigen")).toBe(true);
  });
});

describe("③ contre-épreuve : un filtre qui marque son passage (« GEFILTERT »)", () => {
  // Les données inventées ne lisent pas toutes les sources : tout est « zu_bestaetigen » des deux côtés. On marque donc le
  // passage par le filtre : AN → chaque Schicht porte la marque ; AUS → aucune (le filtre n'est même pas consulté).
  it("clé AN : toutes les Schichten marquées", () => {
    karte({ [SICHT_REEL_LESER]: "an" }); filtre.marke = true;
    const z = zustaende(karteEcht(stand(), { heute: HEUTE, leser: LESER[0] }));
    expect(z.length).toBeGreaterThan(0);
    expect(z.every(([, s]) => s === "GEFILTERT")).toBe(true);
  });
  it("clé AUS : aucune marque (la Karte d'avant, sans le filtre)", () => {
    karte({}); filtre.marke = true;
    const z = zustaende(karteEcht(stand(), { heute: HEUTE, leser: LESER[0] }));
    expect(z.length).toBeGreaterThan(0);
    expect(z.some(([, s]) => s === "GEFILTERT")).toBe(false);
  });
});
