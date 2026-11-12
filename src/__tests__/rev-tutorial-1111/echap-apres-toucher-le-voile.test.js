// ============================================================
//  rev-tutorial-1111 · R4 — ÉCHAP QUITTE LE LECTEUR MÊME APRÈS UN TOUCHER SUR LE VOILE.
//  TRANCHÉ selon la recommandation (délégation de le propriétaire, 11.11.2026).
//
//  Le lecteur écoute Échap sur sa carte (pas sur le document : la touche
//  reste aux fenêtres de l'app). Un toucher sur le voile sortait le focus de
//  la carte (vers le corps de la page) : Échap ne faisait plus rien. Le voile
//  et la vitre prennent maintenant le focus (tabIndex -1, jamais dans l'ordre
//  de tabulation) et portent le même écouteur que la carte.
// ============================================================
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { kapitelFuer } from "../../lib/tutorial/kapitel/index.js";
import { laufStart } from "../../lib/tutorial/lauf.js";
import { escapeVerlaesst } from "../../modules/tutorial/tasten.js";
import { Buehne } from "../../modules/tutorial/TutorialSpieler.jsx";

const alt = globalThis.window;
beforeAll(() => { globalThis.window = { innerWidth: 360, innerHeight: 740 }; });
afterAll(() => { globalThis.window = alt; });

const kapitel = kapitelFuer("mitarbeiter")[0];
const voiles = (html) => html.match(/<div class="tut-(schleier|vitre)[^"]*"[^>]*>/g) || [];

describe("R4 · le voile garde le focus, hors de l'ordre de tabulation", () => {
  it("à une étape et à la fin du chapitre, chaque voile est focalisable par toucher (tabindex -1)", () => {
    const etappe = renderToStaticMarkup(createElement(Buehne, { kapitel, lauf: laufStart(kapitel), setLauf: () => {} }));
    const ende = renderToStaticMarkup(createElement(Buehne, { kapitel, lauf: { ...laufStart(kapitel), fertig: true }, setLauf: () => {} }));
    for (const html of [etappe, ende]) {
      expect(voiles(html).length).toBeGreaterThan(0);
      for (const v of voiles(html)) expect(v).toContain('tabindex="-1"');
    }
  });
  it("Échap depuis le voile (un DIV) quitte ; pendant « Ich probiere es », non", () => {
    expect(escapeVerlaesst({ key: "Escape", target: { tagName: "DIV" } })).toBe(true);
    expect(escapeVerlaesst({ key: "Escape", target: { tagName: "DIV" } }, { probiert: true })).toBe(false);
  });
});
