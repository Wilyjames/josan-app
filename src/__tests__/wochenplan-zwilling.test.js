// ============================================================
//  16.10.2026 · ORDRE DE WILFRID — LE ZWILLING DU KASTEN.
//  « le einsatzleiter veut pouvoir avoir un bouton de reprogrammation, un
//  zwilling, mais juste pour un baustelle precis soit pour un
//  baustellenkasten d'un jour ».
//
//  Ce banc garde la CHAÎNE, par propriétés (jamais un numéro de ligne) :
//  le bouton de la ligne et celui du jour existent et appellent la porte ;
//  l'hôte enregistre la porte que le panneau expose ; et le panneau joue le
//  MÊME brouillon (« Woche vorschlagen ») sur le périmètre demandé —
//  une Baustelle (sa ligne, Spuren comprises) ou un seul jour d'un Kasten.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const PANEL = readFileSync(new URL("../modules/einsatzsteuerung/components/PlanungsPanel.jsx", import.meta.url), "utf8");

describe("le Zwilling du Kasten (ordre de Wilfrid, 16.10.2026)", () => {
  it("① la ligne de la Baustelle porte son bouton, et il appelle la porte sans jour", () => {
    const i = APP.indexOf('data-anker="wochenplan.zwilling"');
    expect(i, "le bouton de la ligne a disparu").toBeGreaterThan(0);
    expect(APP.slice(i, i + 400)).toMatch(/onZwilling\(L\.kopf\.bi,null\)/);
  });

  it("② la carte du jour porte son bouton, et il appelle la porte avec SON jour", () => {
    const i = APP.indexOf('data-anker="wochenplan.zwilling-tag"');
    expect(i, "le bouton du jour a disparu").toBeGreaterThan(0);
    expect(APP.slice(i, i + 450)).toMatch(/onZwilling\(c\.bi,d\)/);
  });

  it("③ l'hôte relie le clic à la porte que le panneau enregistre", () => {
    expect(APP).toMatch(/const zwillingRef=useRef\(null\)/);
    expect(APP).toMatch(/onZwillingBereit=\{\(tor\)=>\{zwillingRef\.current=tor;\}\}/);
    const i = APP.indexOf("onZwilling={nurLesen?null:(bi,d)=>");
    expect(i, "le fil de la grille a disparu").toBeGreaterThan(0);
    expect(APP.slice(i, i + 600)).toMatch(/zwillingRef\.current/);
  });

  it("④ le panneau joue le MÊME brouillon sur le périmètre demandé : le jour seul, ou la ligne entière", () => {
    const i = PANEL.indexOf("onZwillingBereit((o) =>");
    expect(i, "la porte du panneau a disparu").toBeGreaterThan(0);
    const corps = PANEL.slice(i, i + 500);
    expect(corps).toMatch(/art: "schicht", tage: \[o\.d\], kaesten: \[o\.bi\]/);
    expect(corps).toMatch(/art: "baustelle", kaesten: linieVon\(o\.bi\)/);
  });

  it("⑤ rien ne s'écrit sans le oui : la porte ne fait que proposer (vorschlagen), jamais poser", () => {
    const i = PANEL.indexOf("onZwillingBereit((o) =>");
    const corps = PANEL.slice(i, i + 500);
    expect(corps).not.toMatch(/onUebernehmen|setP\(|mut\(/);
  });
});
