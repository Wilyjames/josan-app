// ============================================================
//  C2-MAQUETTE (lot 29) · MaOptionen (c2-ma-optionen, concept 10.5) contre la maquette (règles communes, carte MA au
//  téléphone). Le relais réel `maOptionenDazu`, clé concept:v2_ma_optionen_1219 AN, gestes de l'hôte (onTab, onChat) présents
//  ou absents ; 390 et 1440, clair et sombre : deux boutons mot + icône, cibles ≥ 2.75rem, désactivé = raison dite (title),
//  clavier, contrastes, pas de px, aucun motif demandé, aucun réseau. Vue empruntée (nurLesen) : rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { maOptionenDazu } from "src/modules/v2/ansicht/maoptionen/MaOptionen.jsx";
import { V2Stil } from "src/modules/v2/ansicht/Teile.jsx";
window.__zeigen = (art) => {
  const karte = { "concept:v2_ma_optionen_1219": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__geh = [];
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  const q = art === "ohne" ? {} : { onTab: (t) => window.__geh.push(["tab", t]), onChat: () => window.__geh.push(["chat"]), nurLesen: art === "geliehen" };
  window.__root.render(h("div", { className: "v2e" }, h(V2Stil), h("div", { className: "v2e-karte" }, maOptionenDazu({ q }))));
};
`;
const Z = '[data-anker="v2.ma.optionen"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · MaOptionen (concept 10.5) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/maoptionen/MaOptionen.jsx", "src/modules/v2/ansicht/maoptionen/schalter.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) for (const art of ["mit", "ohne"]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}-${art}`;
    it(wo, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate((a) => window.__zeigen(a), art);
      await page.locator(Z).waitFor();
      const k = await page.locator(`${Z} button`).evaluateAll((l) => l.map((x) => ({ svg: !!x.querySelector("svg"), t: x.innerText.trim(), hoch: x.getBoundingClientRect().height, aus: x.disabled, title: x.title })));
      expect(k.length).toBe(2);
      for (const x of k) { expect(x.svg).toBe(true); expect(x.hoch, wo).toBeGreaterThanOrEqual(44 - 0.5); expect(x.aus).toBe(art === "ohne"); if (x.aus) expect(x.title).toBe("Gerade nicht möglich"); }
      expect(await page.locator(Z).innerText()).not.toMatch(/krank|Urlaub|Grund/i);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      if (art === "mit") {
        expect(await tastatur(page, Z), wo).toEqual([]);
        for (const g of ["verhinderung", "rueckfrage"]) { await page.locator(`${Z} [data-geste=v2mao-${g}]`).focus(); await page.keyboard.press("Enter"); }
        expect(await page.evaluate(() => window.__geh)).toEqual([["tab", "antr"], ["chat"]]);
      }
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("vue empruntée (nurLesen) : rien", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const page = await seite(b, { breite: 390, dunkel: false });
    await page.evaluate(() => window.__zeigen("geliehen"));
    await page.waitForTimeout(200);
    expect(await page.locator(Z).count()).toBe(0);
    await page.context().close();
  }, 60000);
});
