// ============================================================
//  C2-MAQUETTE (lot 29) · écran V2Pilot (c2-pilot, concept 17.3 / 17.4) contre la maquette (MAQUETTE.md : règles
//  communes, Selbstständigkeit pour les tableaux au téléphone). Le VRAI relais V2PilotTor, clé concept:v2_pilot_1219 AN,
//  profil chefin (ich, comme ReglerSeite), carte réelle de la page (rien d'allumé de plus) : 390 et 1440, clair et sombre : cadre « neu · V2 »,
//  « nicht gemessen », volets « Schalter je Profil » au clavier, contrastes, pas de px, pas de <select>, pas de défilement
//  en largeur, tableaux en cartes empilées au téléphone, aucun réseau. Profil Disposition : rien. Lecture seule : aucun bouton d'action.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest"; import "../../../../lib/rechte.js"; import "../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)
import { BREITEN, vorbereiten, seite, pruefen, tastatur, quellePruefen } from "./_c2-maquette-gemeinsam.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";   import * as __torRechte from "src/lib/rechte.js"; import * as __torProfile from "src/lib/fixProfileSicht1216.js"; import * as __torFaul from "src/components/FaulerBildschirm.jsx";   // A61 : la scène remplit la porte appTor comme l'app (forme « from », seule réécrite par buendeln)
import { appTorSetzen as __torSetzen, appTorTeil as __torTeil } from "src/modules/v2/kern/appTor.js"; import { createElement as __torH } from "react"; __torSetzen({ faul: __torFaul.default, h: __torH, hatRecht: __torRechte.hatRecht, meineProfile: __torProfile.meineProfile }); window.__porteLeer = () => ["faul", "h", "hatRecht", "meineProfile"].filter((k) => typeof __torTeil(k) !== "function");   // I146b : porte A61 remplie EXPLICITEMENT (le dépôt en effet de bord peut ne pas s'exécuter dans l'iife)
window.__zeigen = (drole) => {
  const karte = { "concept:v2_pilot_1219": "an", "concept:v2_pilot_profil_1219": "an" };   // + carte « Pilot je Profil » (ProfilPilot, F10)
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ drole }));
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h("div", { "data-zone": "pilot" }, h(V2PilotTor, { ich: { drole } })));
};
`;
const Z = '[data-anker="v2.pilot"]';
let b;
beforeAll(async () => { b = await vorbereiten(BUEHNE); }, 180000);
afterAll(async () => { if (b && b.browser) await b.browser.close(); });

describe("C2-MAQUETTE · V2Pilot (concept 17.3, 17.4) contre la maquette", () => {
  it("sources : pas de <select>, pas de px, pas d'unité « h »", () => {
    expect(quellePruefen(["src/modules/v2/ansicht/pilot/V2Pilot.jsx", "src/modules/v2/ansicht/pilot/pilotHost.jsx", "src/modules/v2/pilot/plan.js"])).toEqual([]);
  });
  for (const breite of BREITEN) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`chefin · ${wo}`, async (ctx) => {
      if (!b.browser) return ctx.skip(b.grund);
      const page = await seite(b, { breite, dunkel });
      await page.evaluate(() => window.__zeigen("chefin"));
      expect(await page.evaluate(() => window.__porteLeer()), "porte A61 : faul, h, hatRecht, meineProfile sont des fonctions").toEqual([]);   // I146b
      await page.locator(Z).waitFor();
      expect((await page.locator(Z).innerText()).trim().length, "écran monté, non vide").toBeGreaterThan(0);   // I146b
      expect(await page.locator(`${Z} .v2e-neu .v2e-marke`).count(), wo).toBe(1);
      const text = await page.locator(Z).innerText();
      expect(text).toContain("nicht gemessen");
      expect(text).not.toMatch(/€/);
      // lecture seule : aucun bouton d'action (seuls les volets)
      expect(await page.locator(`${Z} button`).count()).toBe(0);
      // les tableaux : jamais plus larges que leur carte sans défilement propre ; au téléphone, pas de défilement latéral
      // aucun tableau plus large que sa carte ; au téléphone, cartes empilées (maquette), en-têtes masqués, libellés par ligne
      const breiter = await page.locator(`${Z} table`).evaluateAll((l) => l.map((t) => [t.getAttribute("data-tabelle"), Math.round(t.scrollWidth), Math.round(t.closest(".v2e-karte").clientWidth)]).filter(([, s, k]) => s > k));
      expect(breiter, `${wo} : tableau plus large que sa carte`).toEqual([]);
      if (breite < 600) {
        expect(await page.locator(`${Z} table thead`).evaluateAll((l) => l.map((x) => getComputedStyle(x).display)), wo).toSatisfy((l) => l.length >= 2 && l.every((x) => x === "none"));
        expect(await page.locator(`${Z} table td[data-label]`).count()).toBeGreaterThan(0);
      }
      expect(await page.locator(`${Z} [data-pilot=je-profil]`).count(), `${wo} : ProfilPilot monté`).toBe(1);
      expect(await page.locator(`${Z} code`).count(), `${wo} : aucune clé en <code>`).toBe(0);
      expect(await pruefen(page, Z, { breite }), wo).toEqual([]);
      expect(await tastatur(page, Z), wo).toEqual([]);
      for (const d of await page.locator(`${Z} details > summary`).all()) { await d.focus(); await page.keyboard.press("Enter"); }
      expect(await page.locator(`${Z} details`).evaluateAll((l) => l.every((d) => d.open))).toBe(true);
      expect(await pruefen(page, Z, { breite }), `${wo} · volet ouvert`).toEqual([]);
      expect(await page.locator(Z).innerText(), `${wo} : clés techniques à l'écran`).not.toMatch(/concept:|_12\d\d\b|\b12\d\d:/);
      expect(await page.locator(`${Z} code`).count()).toBe(0);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("profil Disposition : l'écran n'existe pas", async (ctx) => {
    if (!b.browser) return ctx.skip(b.grund);
    const page = await seite(b, { breite: 1440, dunkel: false });
    await page.evaluate(() => window.__zeigen("disposition"));
    expect(await page.evaluate(() => window.__porteLeer()), "porte A61 : faul, h, hatRecht, meineProfile sont des fonctions").toEqual([]);   // I146b
    await page.waitForTimeout(300);
    expect(await page.locator(Z).count()).toBe(0);
    await page.context().close();
  }, 60000);
});
