// ============================================================
//  rev-tutorial-1111 · R3 — L'OFFRE DE REPRISE RESTE POUR SON ÉCRAN.
//
//  Une visite coupée par une nouvelle version se propose UNE fois, sur le
//  bouton d'aide de l'écran où elle a été coupée (« Weiter »). Cas : visite
//  coupée sur « dispo », l'app recharge sur « kompass ». La personne touche
//  l'aide de « kompass » (rien n'y est proposé) puis va sur « dispo ». Avant :
//  l'offre était jetée par le premier toucher, « dispo » ne proposait plus
//  rien. Après : elle n'est consommée que par le toucher qui la prend.
// ============================================================
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { besuchMerken } from "../../lib/tutorial/fortsetzen.js";

const lager = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const alt = globalThis.window;
let mod, reprise;
beforeAll(async () => {
  const tab = lager();
  besuchMerken(tab, { profil: "master", sicht: "dispo", index: 2, offen: true });
  globalThis.window = { sessionStorage: tab, localStorage: lager(), location: { search: "" } };
  vi.resetModules();
  mod = await import("../../modules/tutorial-integriert/TutorialAnstoss.jsx");
  reprise = await import("../../modules/tutorial-integriert/reprise.js");
});
afterAll(() => { globalThis.window = alt; });

const zeigt = (sicht) => renderToStaticMarkup(createElement(mod.default, { profil: "master", sicht, onOeffnen: () => {} }));

describe("R3 · l'offre de reprise n'est consommée que sur son écran", () => {
  it("le bouton d'aide passe la décision à angebotNachKlick(weiterHier)", async () => {
    const fs = await import("node:fs");
    expect(fs.readFileSync("src/modules/tutorial-integriert/TutorialAnstoss.jsx", "utf8")).toMatch(/angebotNachKlick\(weiterHier\);/);
  });
  it("sur un autre écran, rien n'est proposé ; sur le sien, « Weiter »", () => {
    expect(zeigt("kompass")).not.toContain("tutorial.anstoss-fortsetzen");
    expect(zeigt("dispo")).toContain("tutorial.anstoss-fortsetzen");
  });
  it("toucher l'aide d'un AUTRE écran garde l'offre ; la prendre la consomme", () => {
    reprise.angebotNachKlick(false);
    expect(zeigt("dispo")).toContain("tutorial.anstoss-fortsetzen");
    reprise.angebotNachKlick(true);
    expect(zeigt("dispo")).not.toContain("tutorial.anstoss-fortsetzen");
  });
});
