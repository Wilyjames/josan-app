// V2 · Lot F2 (fenêtre V2, 18.12.2026) — UN SEUL SOLVEUR : banc d'équivalence ancien ↔ nouveau.
// Les témoins figés (./alt/*-alt.js) sont les trois moteurs tels qu'ils étaient avant le solveur commun (ziel/loeser.js).
// Sur des mondes tirés au hasard (graine fixe, petits : la recherche y est complète ou volontairement bornée), le nouveau
// code rend EXACTEMENT la même chose : affectations, couverture, coûts, nœuds visités, recherche interrompue ou non.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { durchsuchen } from "../loeser.js";
import * as neuSuche from "../suche.js";
import * as altSuche from "./alt/suche-alt.js";
import { personalPruefen as neuMotor } from "../../personal/motor.js";
import { personalPruefen as altMotor } from "./alt/motor-alt.js";
import { besteZuteilung as neuErsatz } from "../../resilienz/ersatz.js";
import { besteZuteilung as altErsatz } from "./alt/ersatz-alt.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const RUNDEN = 300;
function zufall(seed) {                                   // mulberry32 : déterministe, aucune horloge
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (n) => Math.floor(f() * n);
  f.wahl = (l) => l[f.int(l.length)];
  f.teil = (l) => l.filter(() => f() < 0.5);
  return f;
}
const T0 = 29_570_000;                                     // minutes epoch, décembre 2026
const seg = (h, d) => ({ von: T0 + h * 60, bis: T0 + (h + d) * 60 });
const FENSTER = [seg(0, 8), seg(4, 8), seg(8, 8), seg(20, 8), seg(9, 4)];
const FUNK = ["SI", "SA", "R"];
const ergebnis = (f) => { try { return { ok: f() }; } catch (e) { return { fehler: String(e && e.message) }; } };

describe("① le solveur commun lui-même", () => {
  it("pur, aucun import", () => {
    expect(reinheit(resolve(__dirname, "../loeser.js")).dateien).toHaveLength(1);
    expect(readFileSync(resolve(__dirname, "../loeser.js"), "utf8")).not.toMatch(/^import /m);
  });
  it("énumère, coupe, borne et s'arrête", () => {
    const loes = [];
    const wahl = [];
    const r = durchsuchen({ tiefe: 2, kandidaten: () => ["a", "b"], frei: (k, c) => !(k === 1 && wahl[0] === c),
      setzen: (k, c) => { wahl[k] = c; }, loesen: () => {}, blatt: () => loes.push(wahl.join("")) });
    expect(loes).toEqual(["ab", "ba"]);
    expect(r).toEqual({ knoten: 5, abgebrochen: false });   // racine, a, ab, b, ba
    const mitLeer = [];
    durchsuchen({ tiefe: 1, kandidaten: () => ["a"], frei: () => true, setzen: () => mitLeer.push("a"), loesen: () => {}, blatt: () => {}, leer: { rein: () => mitLeer.push("leer"), raus: () => {} } });
    expect(mitLeer).toEqual(["a", "leer"]);
    expect(durchsuchen({ tiefe: 5, kandidaten: () => [1, 2], frei: () => true, setzen() {}, loesen() {}, blatt() {}, grenze: 10 })).toEqual({ knoten: 11, abgebrochen: true });
    let n = 0;
    expect(durchsuchen({ tiefe: 3, kandidaten: () => [1, 2], frei: () => true, setzen() {}, loesen() {}, blatt: () => { n += 1; }, stopp: () => n >= 3 }).abgebrochen).toBe(true);
    expect(n).toBe(3);
    let schnitt = 0;
    durchsuchen({ tiefe: 3, kandidaten: () => [1, 2], frei: () => true, setzen() {}, loesen() {}, blatt: () => { schnitt += 1; }, schranke: (k) => k === 1 });
    expect(schnitt).toBe(0);
  });
  it("les trois moteurs passent par lui, plus aucune copie du parcours", () => {
    for (const f of ["../suche.js", "../../personal/motor.js", "../../resilienz/ersatz.js"]) {
      const s = readFileSync(resolve(__dirname, f), "utf8");
      expect(s, f).toMatch(/import \{ durchsuchen \} from "(\.\/|\.\.\/ziel\/)loeser\.js"/);
      expect(s, f).not.toMatch(/const (tief|tiefe|lauf) = \(/);
    }
  });
});

describe("② ziel/suche.js : alleLoesungen, blockade, engpass, komponenten identiques", () => {
  const welt = (z) => {
    const nE = 1 + z.int(3);
    const engagements = Array.from({ length: nE }, (_, i) => ({
      engagementId: `E${i}`, baustelle: z() < 0.3 ? "B0" : `B${i}`, segment: z.wahl(FENSTER),
      posten: z.teil(FUNK).slice(0, 2).map((funktion) => ({ funktion, anzahl: 1 + z.int(2) })).concat([{ funktion: z.wahl(FUNK), anzahl: 1 }]),
      fahrzeuge: z() < 0.3 ? 1 : 0,
      artikel: z() < 0.2 ? [{ artikel: "Leitbake", anzahl: 1 + z.int(2) }] : [],
    }));
    const ressourcen = [];
    for (let i = 0; i < 3 + z.int(5); i += 1) {
      ressourcen.push({ typ: "person", id: `P${i}`, verfuegbar: z() < 0.8 ? [seg(-2, 40)] : [z.wahl(FENSTER)],
        eigenschaften: { funktionen: z.teil(FUNK).length ? z.teil(FUNK) : [z.wahl(FUNK)], bestaetigt: z() < 0.7,
          ...(z() < 0.2 ? { zulaessig: [z.wahl(engagements).engagementId] } : {}), ...(z() < 0.2 ? { kosten: { betrag: 100 + z.int(300) } } : {}),
          hebel: z() < 0.2 ? "verstaerkung" : "intern" } });
    }
    for (let i = 0; i < z.int(3); i += 1) ressourcen.push({ typ: "fahrzeug", id: `F${i}`, verfuegbar: [seg(-2, 40)], eigenschaften: { plaetze: 2 + z.int(5) } });
    for (let i = 0; i < z.int(3); i += 1) ressourcen.push({ typ: "artikel", id: `M${i}`, verfuegbar: [seg(-2, 40)], eigenschaften: { artikel: "Leitbake" } });
    const reserviert = z() < 0.3 ? [{ ressourceId: z.wahl(ressourcen).id, segment: z.wahl(FENSTER) }] : [];
    const opt = { limit: z.wahl([1, 2, 5, 20000]), ruheMinuten: z.wahl([0, 0, 660]), reserviert, hebel: z() < 0.3 ? new Set(["intern"]) : null };
    return { engagements, ressourcen, opt };
  };
  it(`${RUNDEN} mondes`, () => {
    let mitLoesung = 0, unterbrochen = 0;
    for (let k = 0; k < RUNDEN; k += 1) {
      const { engagements, ressourcen, opt } = welt(zufall(1000 + k));
      const a = altSuche.alleLoesungen(engagements, ressourcen, { ...opt });
      const n = neuSuche.alleLoesungen(engagements, ressourcen, { ...opt });
      expect(n, `Welt ${k}`).toEqual(a);
      if (a.loesungen.length) mitLoesung += 1;
      if (!a.vollstaendig) unterbrochen += 1;
      expect(neuSuche.blockade(engagements, ressourcen, opt), `blockade ${k}`).toEqual(altSuche.blockade(engagements, ressourcen, opt));
      expect(neuSuche.engpass(engagements[0], engagements.slice(1), ressourcen, opt), `engpass ${k}`).toEqual(altSuche.engpass(engagements[0], engagements.slice(1), ressourcen, opt));
      expect(neuSuche.komponenten(engagements, ressourcen, opt), `komponenten ${k}`).toEqual(altSuche.komponenten(engagements, ressourcen, opt));
    }
    expect(mitLoesung).toBeGreaterThan(30);            // le banc couvre des mondes faisables…
    expect(mitLoesung).toBeLessThan(RUNDEN - 30);      // … et infaisables
    expect(unterbrochen).toBeGreaterThan(10);          // … et des recherches interrompues par `limit`
  });
});

describe("③ personal/motor.js : personalPruefen identique (verdicts, affectations, nœuds)", () => {
  const welt = (z) => {
    const nE = 1 + z.int(3);
    const bedarfe = Array.from({ length: nE }, (_, i) => ({
      engagementId: `E${i}`, baustelle: `B${i}`, segment: z.wahl(FENSTER), geschuetzt: z() < 0.4, teilbar: z() < 0.2,
      posten: z.teil(FUNK).slice(0, 2).map((funktion) => ({ funktion, anzahl: 1 + z.int(2), pflicht: true, ...(z() < 0.3 ? { team: "T1" } : {}) }))
        .concat([{ funktion: z.wahl(FUNK), anzahl: 1, pflicht: true }]),
    }));
    const ressourcen = [];
    for (let i = 0; i < 2 + z.int(5); i += 1) {
      const funktionen = z() < 0.1 ? null : Object.fromEntries((z.teil(FUNK).length ? z.teil(FUNK) : [z.wahl(FUNK)]).map((f) => [f, {
        gueltig: z() < 0.85 ? [seg(-48, 200)] : [seg(-48, 50)], ...(z() < 0.1 ? { offen: [seg(-48, 200)] } : {}) }]));
      ressourcen.push({ typ: "person", id: `P${i}`, verfuegbar: [], eigenschaften: { funktionen,
        sperren: z() < 0.15 ? [z.wahl(FENSTER)] : [], nein: z() < 0.1 ? [z.wahl(FENSTER)] : [], unsicher: z() < 0.2 ? [z.wahl(FENSTER)] : [],
        ...(z() < 0.15 ? { baustellen: [`B${z.int(nE)}`] } : {}), fiktiv: z() < 0.1, anzeige: `Person ${i}` } });
    }
    const zuteilungen = z() < 0.4 ? [{ ressourceId: z.wahl(ressourcen).id, engagementId: z() < 0.5 ? "E0" : "X", segment: z.wahl(FENSTER), rolle: z.wahl(FUNK) }] : [];
    const quellen = { personal: "gelesen", qualifikationen: z() < 0.15 ? "nicht gelesen" : "gelesen" };
    return { bedarfe, ressourcen, zuteilungen, quellen, regeln: { ruheMinuten: z.wahl([0, 660]) }, grenzeKnoten: z.wahl([5, 40, 200000, 200000]) };
  };
  it(`${RUNDEN} mondes`, () => {
    let unterbrochen = 0, fehlend = 0;
    for (let k = 0; k < RUNDEN; k += 1) {
      const w = welt(zufall(5000 + k));
      // 24.12. (ordre du Chef du 23.12., 14:00) : un titre « offen » ne demande plus de confirmation ; le témoin figé garde l'ancienne règle.
      // Ce banc-ci compare le SOLVEUR : ces titres en sortent, leur règle a son banc (personal/__tests__/nachweis-ohne-sperre-1224.test.js).
      for (const r of w.ressourcen) for (const q of Object.values(r.eigenschaften.funktionen || {})) delete q.offen;
      const a = ergebnis(() => altMotor(structuredClone(w)));
      const n = ergebnis(() => neuMotor(structuredClone(w)));
      expect(n, `Welt ${k}`).toEqual(a);
      if (a.ok && !a.ok.suche.vollstaendig) unterbrochen += 1;
      if (a.ok && a.ok.summe.postenFehlend > 0) fehlend += 1;
    }
    expect(unterbrochen).toBeGreaterThan(10);
    expect(fehlend).toBeGreaterThan(30);
  });
});

describe("④ resilienz/ersatz.js : besteZuteilung identique", () => {
  const welt = (z) => {
    const nE = 1 + z.int(3);
    const bedarfe = [];
    for (let i = 0; i < nE; i += 1) {
      for (let b = 0; b < (z() < 0.2 ? 2 : 1); b += 1) {
        bedarfe.push({ engagementId: `E${i}`, baustelle: `B${i}`, segment: z.wahl(FENSTER),
          posten: z.teil([...FUNK, "fahrzeug"]).slice(0, 2).map((funktion) => ({ funktion, anzahl: 1 + z.int(2) })).concat([{ funktion: z.wahl(FUNK), anzahl: 1 }]) });
      }
    }
    const ressourcen = [];
    for (let i = 0; i < 2 + z.int(5); i += 1) {
      ressourcen.push({ typ: "person", id: `P${i}`, verfuegbar: z() < 0.85 ? [seg(-2, 40)] : [z.wahl(FENSTER)], eigenschaften: {
        funktionen: z.teil(FUNK).length ? z.teil(FUNK) : [z.wahl(FUNK)],
        ...(z() < 0.2 ? { zulaessig: [`E${z.int(nE)}`] } : {}), ...(z() < 0.2 ? { haengtAn: ["F0"] } : {}),
        ...(z() < 0.25 ? { extern: true, ...(z() < 0.5 ? { preis: { betrag: 100 + z.int(400), quelle: "Testdaten" } } : {}) } : {}),
        ...(z() < 0.2 ? { bestaetigt: false } : {}) } });
    }
    for (let i = 0; i < z.int(3); i += 1) ressourcen.push({ typ: "fahrzeug", id: `F${i}`, verfuegbar: [seg(-2, 40)], eigenschaften: z() < 0.5 ? { nachlaufMin: 30 + z.int(120) } : {} });
    const ids = [...new Set(bedarfe.map((b) => b.engagementId))];
    const fest = z() < 0.3 ? [{ ressourceId: z.wahl(ressourcen).id, engagementId: "X", segment: z.wahl(FENSTER), rolle: "R" }] : [];
    const o = { engagements: z() < 0.3 ? z.teil(ids) : null, geschuetzt: z.teil(ids), ohne: z() < 0.3 ? [z.wahl(ressourcen).id] : [], fest,
      maxKnoten: z.wahl([10, 60, 200000, 200000]) };
    return { welt: { bedarfe, ressourcen, quellen: {} }, o };
  };
  it(`${RUNDEN} mondes`, () => {
    let unterbrochen = 0, offen = 0;
    for (let k = 0; k < RUNDEN; k += 1) {
      const { welt: w, o } = welt(zufall(9000 + k));
      const a = ergebnis(() => altErsatz(structuredClone(w), structuredClone(o)));
      const n = ergebnis(() => neuErsatz(structuredClone(w), structuredClone(o)));
      expect(n, `Welt ${k}`).toEqual(a);
      if (a.ok && a.ok.abgebrochen) unterbrochen += 1;
      if (a.ok && a.ok.offen.length) offen += 1;
    }
    expect(unterbrochen).toBeGreaterThan(10);
    expect(offen).toBeGreaterThan(30);
  });
});
