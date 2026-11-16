// ============================================================
//  REV-COMPONENTS 2 (11.11.2026) — APRÈS UNE IMPRESSION, PLUS AUCUNE LISTE
//  N'ÉTAIT FENÊTRÉE.
//
//  `sichtbarDruck.js` lève `druckt` à `beforeprint` (EXT-08b : le PDF porte
//  la table entière) — et ne le baissait jamais. `druckLaeuft()` restait vrai
//  pour toute la session : chaque SichtbarZeilen / SichtbarBlock monté ENSUITE
//  (un autre mois de Lohn, une autre liste) posait toutes ses lignes d'un
//  coup — le fenêtrage, mesuré à 170 ms pour 100 lignes à CPU×4, disparaissait
//  après la première impression.
//
//  Banc de COMPORTEMENT : beforeprint → tout se pose (inchangé) ;
//  afterprint → un gabarit monté ensuite redevient un gabarit.
// ============================================================
import { it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

it("afterprint baisse le drapeau : ce qui se monte ensuite se fenêtre de nouveau", async () => {
  vi.resetModules();
  const hoerer = {};
  vi.stubGlobal("window", { addEventListener: (t, f) => { hoerer[t] = f; } });
  vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
  const { druckLaeuft } = await import("../../components/sichtbarDruck.js");
  const { default: Block } = await import("../../components/SichtbarBlock.jsx");
  const block = () => renderToStaticMarkup(h(Block, { hoehe: 100 }, h("p", null, "Inhalt")));

  expect(druckLaeuft()).toBe(false);
  expect(block()).not.toContain("Inhalt");
  hoerer.beforeprint();
  expect(druckLaeuft()).toBe(true);
  expect(block(), "pendant l'impression : entier (EXT-08b)").toContain("Inhalt");
  expect(typeof hoerer.afterprint, "un écouteur afterprint existe").toBe("function");
  hoerer.afterprint();
  expect(druckLaeuft()).toBe(false);
  expect(block(), "après l'impression : de nouveau un gabarit").not.toContain("Inhalt");
  vi.unstubAllGlobals();
});
