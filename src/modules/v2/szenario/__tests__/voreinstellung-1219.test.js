// C2-EINSTELLEN-A (lot 22) — concept 9.3 : la référence des plans est « eingestellt » (§2bis).
// Prouve : (1) valeur par défaut = sa source ; (2) donnée à la main = l'ancien résultat exact (P0 320 €, +145, +225) ;
// (3) une référence donnée n'est jamais remplacée ; (4) clé AUS : aucun fichier de l'app n'importe voreinstellung.js.
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, resolve } from "node:path";
import { VOREINSTELLUNG, planeVergleichenEingestellt } from "../voreinstellung.js";
import { guenstigsterPlan, planBild, planeVergleichen } from "../krise.js";
import { welt09, OPTIONEN, PLAENE } from "./_welt09.js";

const SRC = resolve(__dirname, "../../../..");
const zeile = (p, n) => readFileSync(join(SRC, p), "utf8").split("\n")[n - 1];
const plaene = (w) => Object.entries(PLAENE).map(([id, p]) => planBild(id, guenstigsterPlan(w, { ...p, optionen: OPTIONEN }), p.engagements));

describe("concept 9.3 — source de la valeur par défaut (szenario)", () => {
  it("Referenz P0 = stresstest (krise.js:123)", () => {
    expect(zeile("modules/v2/szenario/krise.js", 123)).toMatch(/referenz = "P0"/);
    expect(VOREINSTELLUNG.referenz.wert).toBe("P0");
  });
  it("bereits gesetzt: Frist = Schichtbeginn (nachweis.js:64), wochenende = false (neueBaustelle.js:23)", () => {
    expect(zeile("modules/v2/szenario/nachweis.js", 64)).toMatch(/: x\.segment\.von;/);
    expect(zeile("modules/v2/szenario/neueBaustelle.js", 23)).toMatch(/wochenende = false/);
  });
});

describe("concept 9.3 — planeVergleichen eingestellt", () => {
  const p = plaene(welt09());
  it("vorher ohne Referenz: kein Abstand berechnet", () => {
    expect(planeVergleichen(p).zeilen.map((z) => z.gegenReferenz)).toEqual([null, null, null]);
  });
  it("eingestellt = von Hand P0 = altes Ergebnis exakt (0, +145, +225)", () => {
    const { voreingestellt, ...r } = planeVergleichenEingestellt(p);
    expect(voreingestellt).toEqual(["referenz"]);
    expect(r).toEqual(planeVergleichen(p, { referenz: "P0" }));
    expect(r.zeilen.map((z) => z.gegenReferenz)).toEqual([0, 145, 225]);
  });
  it("gegebene Referenz bleibt", () => {
    expect(planeVergleichenEingestellt(p, { referenz: "P1" })).toEqual({ ...planeVergleichen(p, { referenz: "P1" }), voreingestellt: [] });
  });
});

describe("Schlüssel AUS — App identisch", () => {
  const dateien = [];
  const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === "__tests__" || f === "node_modules") continue; const s = statSync(p); if (s.isDirectory()) lauf(p); else if (/\.(jsx?|mjs)$/.test(f)) dateien.push(p); } };
  lauf(SRC);
  it("kein Quellfile importiert szenario/voreinstellung.js", () => {
    const hier = join(SRC, "modules/v2/szenario");
    const treffer = dateien.filter((p) => p !== join(hier, "voreinstellung.js")).filter((p) => {
      const t = readFileSync(p, "utf8");
      return /szenario\/voreinstellung(\.js)?["']/.test(t) || (p.startsWith(hier + "/") && /\.\/voreinstellung(\.js)?["']/.test(t));
    });
    expect(treffer).toEqual([]);
  });
});
