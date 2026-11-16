// (copie sans changement de origin/a/parcours-025-1111 @2b093eaf31, vert après P025-F1) l'en-tête des Anträge de l'Einsatzleitung dit « Einsatzleiter-Zugriff: nur Urlaub / Abwesenheit und Krankmeldungen (inkl. AU-Download & Entscheidung). Vorschüsse und Gespräche bearbeitet die Chefin. » alors que ce profil NE décide PAS l'Urlaub, décide le Schicht-Tausch, et que le Vorschuss se décide par Geschäftsführung ET Lohnbuchhaltung — à verdir par la correction dans src/legacy/App.jsx l.13502.
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · Anträge.
//  JOUÉ EN LOCAL, 1366×768 et 390×844 : l'en-tête annonce « Urlaub /
//  Abwesenheit … Entscheidung » ; trois cartes plus bas, l'Urlaub ouvert
//  porte « ⏳ Entscheidung: Geschäftsführung · Administrator ·
//  Lohnbuchhaltung · Verwaltung » et AUCUN bouton. Le bloc Vorschuss dit
//  « die Entscheidung treffen Geschäftsführung und Lohnbuchhaltung » ;
//  l'en-tête dit « die Chefin » (code interne, pas le libellé du profil).
//
//  LE BANC LIT LES DROITS RÉELS (modules/antraege/logic.js, ce que le
//  bouton et la porte appliquent) et la phrase que la coque affiche à CE
//  profil (App.jsx, la ligne gardée par `limited&&darfEntscheiden("krank")`
//  — l'écran est un composant interne du monolithe, non exporté : la
//  phrase est lue là où elle est rendue). La phrase doit dire ce que le
//  profil décide, et seulement cela.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { kannBearbeiten, nurUrlaubKrank } from "../../modules/antraege/logic.js";
import { DROLE_LABEL } from "../../lib/roles.js";

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
/** La phrase rendue sous `limited&&darfEntscheiden("krank")` dans l'écran Anträge. */
function hinweis() {
  const z = APP.find((l) => l.includes('limited&&darfEntscheiden("krank")&&<div className="hint"'));
  expect(z, "la ligne du Hinweis de l'Einsatzleitung existe").toBeTruthy();
  const m = /tt\("([^"]+)"\)/.exec(z) || /className="hint"[^>]*>([^<{]+)</.exec(z);   // avec ou sans tt()
  return m[1];
}

describe("P025-F1 · le Hinweis de l'Einsatzleitung dit ce qu'elle décide", () => {
  it("le Hinweis est bien celui que voit l'Einsatzleitung (limited, décide Krank)", () => {
    expect(nurUrlaubKrank("einsatzleiter")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "krank")).toBe(true);
  });
  it("il ne revendique pas l'Urlaub, que ce profil ne décide pas", () => {
    expect(kannBearbeiten("einsatzleiter", "urlaub")).toBe(false);
    expect(hinweis()).not.toMatch(/nur Urlaub/);
  });
  it("il nomme le Schicht-Tausch, que ce profil décide", () => {
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(true);
    expect(hinweis()).toMatch(/Tausch/);
  });
  it("il nomme les décideurs du Vorschuss par leur libellé (Geschäftsführung, Lohnbuchhaltung), pas « die Chefin »", () => {
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(true);
    expect(hinweis()).not.toMatch(/Chefin/);
    expect(hinweis()).toContain(DROLE_LABEL.chefin);
    expect(hinweis()).toContain(DROLE_LABEL.lohn);
  });
});
