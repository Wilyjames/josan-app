// ============================================================
//  rev-tutorial-1111 · R1 — « VORLESEN » RESTE ALLUMÉ D'UNE ÉTAPE À L'AUTRE.
//
//  Le lecteur remonte sa scène (`Buehne`) à chaque étape (clé « s<n> ») : tout
//  l'état d'UNE étape y repart de zéro. La voix y vivait aussi : la personne
//  touchait 🔈 à l'étape 1, l'étape 2 se taisait et le bouton revenait à
//  « éteint ». La voix vit maintenant chez le parent ; la scène la reçoit.
//  Banc de comportement : la scène rendue avec la voix allumée la montre
//  allumée (aria-pressed), quelle que soit l'étape montée.
// ============================================================
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { kapitelFuer } from "../../lib/tutorial/kapitel/index.js";
import { laufStart, laufWeiter } from "../../lib/tutorial/lauf.js";
import { Buehne } from "../../modules/tutorial/TutorialSpieler.jsx";

const alt = globalThis.window;
beforeAll(() => {
  globalThis.window = { speechSynthesis: {}, SpeechSynthesisUtterance: function U() {}, innerWidth: 360, innerHeight: 740 };
});
afterAll(() => { globalThis.window = alt; });

const kapitel = kapitelFuer("mitarbeiter").find((k) => k.schritte.length >= 2);
const knopf = (html) => (html.match(/<button[^>]*data-anker="tutorial\.stimme"[^>]*>/) || [""])[0];

describe("R1 · la voix appartient au chapitre, pas à une étape", () => {
  it("la scène d'une étape montre la voix ALLUMÉE quand le chapitre l'a allumée", () => {
    for (const lauf of [laufStart(kapitel), laufWeiter(laufStart(kapitel))]) {
      const html = renderToStaticMarkup(createElement(Buehne, { kapitel, lauf, setLauf: () => {}, stimme: true, setStimme: () => {} }));
      expect(knopf(html)).toContain('aria-pressed="true"');
      expect(knopf(html)).toContain("Vorlesen ausschalten");
    }
  });
  it("éteinte, elle est dite éteinte", () => {
    const html = renderToStaticMarkup(createElement(Buehne, { kapitel, lauf: laufWeiter(laufStart(kapitel)), setLauf: () => {}, stimme: false }));
    expect(knopf(html)).toContain('aria-pressed="false"');
  });
});
