// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R4) — Plan, carte d'une Schicht passée sans LN : en vue empruntée (nurLesen), « digital ✓ »
//  est désactivé mais son infobulle disait encore « digital erfasst ✓ » — un bouton gris qui ne dit pas pourquoi (règle de
//  la maison, mq2-knopf-grund). Attendu : le motif de lecture seule, comme « hochladen » à côté. Monde palette inventé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lnDigitalAnSetzen } from "../../modules/maDesign2/plan/lnDigitalAn.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Karte } from "../../modules/maDesign2/plan/Plan.jsx";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { MA_ANSICHT_SPERRWORT } from "../../lib/roles.js";

const knoepfe = (nurLesen) => {
  const { week } = planPalette();
  const all = weekEinsaetze(week); const e = all.find((x) => x.name === PALETTE_ICH && x.block === 0 && x.tag === 0);
  const k = { week, data: { stammdaten: {}, weeks: [week] }, all, name: PALETTE_ICH, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {}, nurLesen, toast: () => {} };
  const html = renderToStaticMarkup(createElement(Karte, { e, d: e.tag, heute: false, vorbei: true, sel: false, k, bst: { st: "bestaetigt" }, m: {},
    abw: null, neu: false, gesperrt: "", onOpen: () => {}, antworte: () => {} }));
  return { digital: (/<button[^>]*aria-label="digital erfasst ✓"[^>]*>/.exec(html) || [""])[0], hoch: (/<button[^>]*data-anker="mitarbeiter-ln"[^>]*>/.exec(html) || [""])[0] };
};

describe("revue 11.11 · Plan : « hochladen » désactivé dit pourquoi ; « digital ✓ » n'existe plus (M3 08.12)", () => {
  beforeAll(() => lnDigitalAnSetzen(true)); afterAll(() => lnDigitalAnSetzen(null));
  it("nurLesen : « hochladen » porte le motif de lecture seule ; aucun bouton « digital »", () => {
    const { digital, hoch } = knoepfe(true);
    expect(digital).toBe("");
    expect(hoch).toContain(`title="${MA_ANSICHT_SPERRWORT}"`);
  });
  it("libre : aucun bouton « digital », « hochladen » reste", () => {
    const { digital, hoch } = knoepfe(false);
    expect(digital).toBe("");
    expect(hoch).not.toBe("");
  });
});
