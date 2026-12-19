// ============================================================
//  V2 · KRISE COMPLÈTE dans Chromium (plan 1217, V2-TERRAIN LOT 4 / D1-4) — le vrai V2Krise, clés AN, 390, 768, 1280 ×
//  clair, sombre, avec les vrais gestes :
//   ① l'écran 16:40 sous la copie d'aujourd'hui (titre, 480 €, trois colonnes) ; ② l'hypothèse « 90 € dus » → 410 € / 70 € ;
//   ③ les quatre commandes s'ouvrent SUR LA COPIE (« niemand wird benachrichtigt ») ; ④ chronologie : « Zusage erfasst » avance
//   d'une étape ; ⑤ Belastungsprobe : « Der Mietwagen fällt weg » → P1 / P2 nicht anwendbar ;
//   ⑥ 0 requête, 0 erreur, pas de défilement en largeur, focus visible. Captures : seulement si V2_CAPTURES=<dossier>.
//  DONNÉES INVENTÉES (ch. 09), prix « Testdaten ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
const KARTE = { "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
window.__zeigen = () => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(h(V2Krise)); };
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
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
async function knipsen(page, name, sel = null) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  if (sel) await page.locator(sel).screenshot({ path: path.join(ZIEL, `${name}.png`) });
  else await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
const K = '[data-anker="v2.krise.1640"]';

describe("V2 · Krise complète dans Chromium (clés AN)", () => {
  for (const breite of [390, 768, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Krise 16:40 · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(K).waitFor();
      // ① sous la copie d'aujourd'hui
      const reihe = await page.evaluate(() => { const a = document.querySelector('[data-anker="v2.krise.plaene"]'); const b = document.querySelector('[data-anker="v2.krise.1640"]'); return !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      expect(reihe).toBe(true);
      expect(await page.locator(`${K} [data-titel]`).innerText()).toBe("A und B bleiben geschützt. Für C fehlt noch: ein Bett und eine neue Freigabe.");
      expect(await page.locator(`${K} [data-anker="v2.krise.1640.plan"]`).innerText()).toContain("480 €");
      const spalten = await page.locator(`${K} [data-spalte]`).evaluateAll((l) => l.map((x) => Math.round(x.getBoundingClientRect().top)));
      expect(spalten.length).toBe(3);
      if (breite >= 1280) expect(new Set(spalten).size, "trois colonnes côte à côte").toBe(1);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `krise-1640-${wo}`, K);
      // ② l'hypothèse « 90 € dus »
      await page.locator(`${K} [data-storno="faellig"]`).click();
      const doppelt = await page.locator(`${K} [data-anker="v2.krise.1640.doppelt"]`).innerText();
      expect(doppelt).toContain("410 €"); expect(doppelt).toContain("70 €");
      // ③ les quatre commandes, sur la copie
      for (const g of ["kosten", "freigabe", "p2", "rueckzug"]) {
        await page.locator(`${K} [data-geste="v2-krise-${g}"]`).click();
        await page.locator(`${K} [data-befehl="${g}"]`).waitFor();
      }
      expect(await page.locator(`${K} [data-befehl="rueckzug"]`).innerText()).toContain("niemand wird benachrichtigt");
      // ④ chronologie : 16:40 → « Weiter » → 17:00
      const vorher = await page.locator('[data-anker="v2.krise.chronik"] [aria-current="step"]').innerText();
      await page.locator('[data-anker="v2.krise.chronik"] [data-geste="v2-krise-weiter"]').click();
      expect(await page.locator('[data-anker="v2.krise.chronik"] [aria-current="step"]').innerText()).not.toBe(vorher);
      expect(await page.locator('[data-anker="v2.krise.chronik"] [data-schritt-art]').getAttribute("data-schritt-art")).toBe("alle_bestaetigt");
      // ⑤ Belastungsprobe
      await page.locator('[data-anker="v2.krise.belastung"] [data-stoerung="vl-weg"]').click();
      expect(await page.locator('[data-anker="v2.krise.belastung"] [data-plan="P1"]').innerText()).toContain("nicht anwendbar");
      // ⑥ focus visible au clavier
      await page.locator(`${K} [data-storno="unbekannt"]`).focus();
      await page.keyboard.press("Tab");
      const fokus = await page.evaluate(() => { const e = document.activeElement; const s = e && getComputedStyle(e); return !!(e && e.matches(":focus-visible") && s.outlineStyle !== "none"); });
      expect(fokus, "focus visible").toBe(true);
      await knipsen(page, `krise-voll-${wo}`);
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
