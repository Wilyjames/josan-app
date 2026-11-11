// ============================================================
//  rev-tutorial-1111 · R2 — LA VISITE SUR PLACE : « ZURÜCK » JAMAIS MORT,
//  ET LES FLÈCHES N'AVALENT PLUS ALT+← (page précédente du navigateur).
//
//  Cas chiffré : visite [s1 « zone A » (repliée), s2 « zone B » (visible)],
//  on est sur s2. Avant : « Zurück » actif (index ≠ 0) ; un toucher posait
//  l'index 0, invisible, que la surcouche sautait vers s2 : rien ne se
//  passait. Après : aucune étape visible avant → « Zurück » désactivé, et un
//  recul ne bouge pas l'index.
// ============================================================
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { zurueckZiel, pfeilRichtung } from "../../modules/tutorial-integriert/schrittWahl.js";

const schritte = [
  { id: "s1", anker: "zone.a" },
  { id: "s2", anker: "zone.b" },
  { id: "s3", anker: null },
  { id: "s4", anker: "zone.c" },
];
const sichtbar = (sicht) => (a) => sicht.includes(a);

describe("R2 · « Zurück » mène à l'étape visible précédente, ou nulle part", () => {
  it("rien de visible avant s2 : -1 (le bouton se désactive, l'index ne bouge pas)", () => {
    expect(zurueckZiel(schritte, 1, sichtbar(["zone.b", "zone.c"]))).toBe(-1);
  });
  it("une étape sans ancre compte toujours ; une zone visible aussi", () => {
    expect(zurueckZiel(schritte, 3, sichtbar(["zone.c"]))).toBe(2);
    expect(zurueckZiel(schritte, 2, sichtbar(["zone.a", "zone.b"]))).toBe(1);
    expect(zurueckZiel(schritte, 1, sichtbar(["zone.a"]))).toBe(0);
  });
  it("depuis la première étape : -1", () => {
    expect(zurueckZiel(schritte, 0, () => true)).toBe(-1);
  });
});

describe("R2 · seules les flèches nues avancent ou reculent", () => {
  const t = (key, mehr = {}, target = { tagName: "BUTTON" }) => ({ key, target, ...mehr });
  it("→ avance, ← recule", () => {
    expect(pfeilRichtung(t("ArrowRight"))).toBe(1);
    expect(pfeilRichtung(t("ArrowLeft"))).toBe(-1);
  });
  it("Alt+←, Ctrl/⌘+←, Maj+← appartiennent au navigateur ou à la saisie", () => {
    for (const m of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }, { shiftKey: true }]) {
      expect(pfeilRichtung(t("ArrowLeft", m)), JSON.stringify(m)).toBe(0);
      expect(pfeilRichtung(t("ArrowRight", m)), JSON.stringify(m)).toBe(0);
    }
  });
  it("depuis un champ ou une zone éditable : 0 ; une autre touche : 0", () => {
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) expect(pfeilRichtung(t("ArrowLeft", {}, { tagName }))).toBe(0);
    expect(pfeilRichtung(t("ArrowLeft", {}, { tagName: "DIV", isContentEditable: true }))).toBe(0);
    expect(pfeilRichtung(t("Enter"))).toBe(0);
    expect(pfeilRichtung(null)).toBe(0);
  });
});

describe("R2 · la visite passe par ces gestes", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tutorial-integriert/SeitenFuehrung.jsx"), "utf8");
  it("« Zurück » désactivé sans étape visible avant, et le recul ne force plus l'index 0", () => {
    expect(q).toMatch(/const erster = zurueckZiel\(tour\.schritte, index, ankerSichtbar\) < 0/);
    expect(q).not.toMatch(/setIndex\(j < 0 \? 0 : j\)/);
  });
  it("le clavier lit la direction par pfeilRichtung", () => {
    expect(q).toMatch(/const richtung = pfeilRichtung\(e\)/);
  });
});
