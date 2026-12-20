// ============================================================
//  I24 C2-RELECTURE-C2-ECRANS (compte 2, 19.12.2026) — relecture indépendante de « Verantwortlich festlegen » (concept 9.5,
//  lot F37). B-V1 ACCESSIBILITÉ : au CLAVIER, choisir une stelle (Entrée) fermait le groupe de boutons et retirait du DOM le
//  bouton qui avait le focus → le focus tombait sur <body> (le lecteur d'écran et la touche Tab repartent du haut de la
//  page). Corrigé dans KriseVerantwortlich.jsx (clé concept:v2_bestaetigung_verantwortlich_1219) : le focus revient sur
//  le bouton « Verantwortlich festlegen » de la même confirmation. Mêmes vrais blocs, même journée INVENTÉE (ch. 09).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { chronikBild } from "src/modules/v2/ansicht/krise/uebung.js";
import { BedingungenVerantwortlich, TeilstandVier } from "src/modules/v2/ansicht/verantwortlich/KriseVerantwortlich.jsx";
const KARTE = { "concept:v2_bestaetigung_verantwortlich_1219": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const c = chronikBild();
function Probe() {
  const [stellen, setStellen] = useState({}); const [n, setN] = useState(3);
  return h("div", { className: "v2e-karte", "data-anker": "v2.krise.chronik" },
    h(BedingungenVerantwortlich, { c, n, stellen, setzen: setStellen }),
    h("ol", null, c.schritte.map((x) => h("li", { key: x.i, "data-schritt": x.i }, h("button", { type: "button", onClick: () => setN(x.i) }, x.zeit)))),
    h("div", { className: "v2e-ergebnis" }, h(TeilstandVier, { c, n, stellen })));
}
window.__zeigen = () => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(h(Probe)); };
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
const CH = '[data-anker="v2.krise.chronik"]';

describe("B-V1 · concept 9.5 · le focus reste sur la confirmation après le choix au clavier", () => {
  for (const [breite, dunkel] of [[390, true], [1280, false]]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Entrée sur « Verantwortlich festlegen », focus sur « Einsatzleitung », Entrée : le focus n'est pas perdu · ${wo}`, async () => {
      expect(c.browser, c.grund).toBeTruthy();
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(CH).waitFor();
      const vl = page.locator(`${CH} [data-bedingung="V-L"]`);
      await vl.locator('[data-geste="v2-krise-verantwortlich"]').focus();
      await page.keyboard.press("Enter");
      await vl.locator('[data-stelle="Einsatzleitung"]').focus();
      await page.keyboard.press("Enter");
      expect(await vl.getAttribute("data-stand")).toBe("festgelegt");
      const wer = await page.evaluate(() => { const a = document.activeElement; return { tag: a && a.tagName, geste: a && a.getAttribute("data-geste"), bed: a && a.closest("[data-bedingung]") && a.closest("[data-bedingung]").getAttribute("data-bedingung") }; });
      expect(wer.tag, `${wo} : focus sur ${wer.tag}`).not.toBe("BODY");
      expect(wer).toEqual({ tag: "BUTTON", geste: "v2-krise-verantwortlich", bed: "V-L" });
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
