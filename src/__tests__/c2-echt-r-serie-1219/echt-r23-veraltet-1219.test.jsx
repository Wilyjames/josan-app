// ============================================================
//  C2-ECHT-R-SERIE (I161) — R23 §18.2 « Une source expire ou cesse de publier », sur les VRAIES données.
//  Le lecteur réel : anschluss/quellenZeit.js (6 états, dont « veraltet » quand l'âge dépasse maxAlter, clé
//  concept:v2_maxalter_1219). L'écran : le bandeau des sources (QuellenBand.jsx, monté par le Wochenplan).
//  CONSTAT (19.12) : QuellenBand.jsx:86 appelle quellenZeit SANS `jetzt` → l'âge vaut toujours 0 → « veraltet » n'apparaît
//  JAMAIS à l'écran. Correctif en zone interdite (v2/anschluss) : docs/plan-1217/compte2/besoins/I161/01-quellenband-jetzt.patch
//  (clé maxalter AUS → maxAlter = {} → aucun « veraltet » : écran identique). ECHT_R_STRENG=1 = le patch posé (arbre jetable).
//  Scènes : ECHT (source lue il y a 48 Std. → « veraltet » ; lue il y a 1 Std. → non), FEHLT (non lue → « nicht gelesen »,
//  0 [data-v2-kopie]), KOPIE (clé echte_daten absente → copie, aucun état « veraltet » : le contrôle est rouge).
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { zeigen, aufraeumen, kopieMarken, A61, faulImTor, karte } from "./_buehne.jsx";
import { quellenZeit } from "../../modules/v2/anschluss/quellenZeit.js";
import { anschlussLesen } from "../../modules/v2/anschluss/lesen.js";
import { MAX_ALTER } from "../../modules/v2/anschluss/maxAlter.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { aktuellerLeser } from "../../modules/v2/anschluss/sicht.js";

const STRENG = process.env.ECHT_R_STRENG === "1";
const JETZT = new Date("2026-12-16T09:00:00Z");
const min = (d) => Math.floor(Date.parse(d) / 60000);
const VOR_48 = min("2026-12-14T09:00:00Z"), VOR_1 = min("2026-12-16T08:00:00Z");
const veraltet = (html) => (html.match(/data-zustand="veraltet"[^>]*>[^<]*/g) || []).map((x) => x.replace(/^.*>/, ""));
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); aufraeumen(); });

describe("R23 · source périmée sur les vraies données (banc vert d'origine : src/modules/v2/recette/__tests__/rejeu-1218.test.js)", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect(zeigen("wochenplan", echtStand(), { gemeldet: VOR_48 }).text.length).toBeGreaterThan(100);
  });
  it("LECTEUR réel : Wochenplan lu il y a 48 Std. (maxAlter 1440 min) → « veraltet » ; lu il y a 1 Std. → « teilweise »", () => {
    expect(MAX_ALTER.Wochenplan).toBe(1440);
    alsProfil("chefin");
    const L = aktuellerLeser();
    const a = anschlussLesen(echtStand(), { von: "2026-12-13", bis: "2026-12-21" });
    const zeile = (t) => quellenZeit(a, { zeiten: { weeks: t, sd: t, verf: t, antraege: t, qualis: t }, L, jetzt: min(JETZT.toISOString()), maxAlter: MAX_ALTER }).zeilen.find((z) => z.quelle === "Wochenplan");
    expect(zeile(VOR_48).zustand).toBe("veraltet");
    expect(zeile(VOR_1).zustand).not.toBe("veraltet");
  });
  it(`ECRAN ${STRENG ? "(patch I161/01 posé)" : "(sans patch : BESOIN C1 I161/01)"} : bandeau des sources du Wochenplan`, () => {
    const alt = zeigen("wochenplan", echtStand(), { gemeldet: VOR_48 });
    const frisch = zeigen("wochenplan", echtStand(), { gemeldet: VOR_1 });
    expect(kopieMarken(alt.html)).toEqual([]);
    expect(veraltet(frisch.html)).toEqual([]);
    // K-R3 (compte 3) : le correctif I161/01 est livré sous concept:v2_quellen_zeit_voll_1219 (AUS ; karte() l'allume avec les autres) ;
    // clé AN → « veraltet » à l'écran ; clé absente → le constat d'avant (aucun « veraltet »).
    if (STRENG || karte()["concept:v2_quellen_zeit_voll_1219"] === "an") expect(veraltet(alt.html).some((t) => /^Wochenplan/.test(t))).toBe(true);
    else expect(veraltet(alt.html), "le constat a changé : retirer le BESOIN C1 I161/01 du rapport").toEqual([]);
  });
  it("FEHLT : Wochenplan non lu → « nicht gelesen », 0 [data-v2-kopie], aucun « veraltet » inventé", () => {
    const r = zeigen("wochenplan", { ...echtStand(), weeks: null, week: null }, { gemeldet: VOR_48 });
    expect(r.text).toMatch(/Wochenplan: nicht gelesen/);
    expect(r.html.includes("data-v2-kopie")).toBe(false);
    expect(veraltet(r.html).filter((t) => /^Wochenplan/.test(t))).toEqual([]);
  });
  it("KOPIE forcée (clé echte_daten absente) → la copie, aucun état de source : le contrôle R23 est rouge", () => {
    const r = zeigen("wochenplan", echtStand(), { an: false, gemeldet: VOR_48 });
    expect(kopieMarken(r.html).length).toBeGreaterThan(0);
    expect(veraltet(r.html)).toEqual([]);
  });
});
