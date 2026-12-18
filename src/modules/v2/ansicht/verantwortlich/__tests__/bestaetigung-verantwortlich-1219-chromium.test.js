// ============================================================
//  V2 · KRISE · RESPONSABLE PAR CONFIRMATION dans Chromium (compte 2, lot F37 = audit P lot P-C, concept 9.5 l. 694 / l. 821) —
//  les vrais blocs de ansicht/verantwortlich/ sur la vraie journée (chronikBild), clé AN, 390 sombre et 1280 clair, vrais gestes
//  (KriseChronik est en zone interdite : son branchement est le patch docs/plan-1217/compte2/besoins/verantwortlich-kriseChronik.patch) :
//  ① « Verantwortlich festlegen » sur le Mietwagen → « Einsatzleitung » « festgelegt » (sur la copie) ;
//  ② 16:25 : « Gescheitert: Bett … » et « übernimmt Unterkunft (vorgeschlagen) » ; ③ 0 requête, 0 erreur, pas de défilement en largeur,
//  pas de <select>. DONNÉES INVENTÉES (ch. 09).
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

describe("V2 · Krise · Verantwortlich festlegen dans Chromium (clés AN)", () => {
  for (const [breite, dunkel] of [[390, true], [1280, false]]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`concept 9.5 · geste et « ohne Antwort »-Block · ${wo}`, async () => {
      expect(c.browser, c.grund).toBeTruthy();
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(CH).waitFor();
      // ① le geste, sur le Mietwagen
      const vl = page.locator(`${CH} [data-bedingung="V-L"]`);
      expect(await vl.getAttribute("data-stand")).toBe("vorgeschlagen");
      await vl.locator('[data-geste="v2-krise-verantwortlich"]').click();
      await vl.locator('[data-stelle="Einsatzleitung"]').click();
      expect(await vl.getAttribute("data-stand")).toBe("festgelegt");
      expect(await vl.innerText()).toContain("Einsatzleitung");
      expect(await page.locator(`${CH} [role="status"]`).first().innerText()).toContain("nichts wird gespeichert");
      // ② 16:25 : l'échec partiel et qui reprend
      await page.locator(`${CH} [data-schritt="5"] button`).click();
      expect(await page.locator(`${CH} [data-liste="gescheitert"]`).innerText()).toContain("Gescheitert");
      expect(await page.locator(`${CH} [data-reprise-stelle]`).innerText()).toContain("übernimmt Unterkunft (vorgeschlagen)");
      expect(await page.locator(`${CH} [data-bedingung="Bett-C"]`).getAttribute("data-zustand")).toBe("gescheitert");
      // ③ propre
      expect(await page.locator("select").count()).toBe(0);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
