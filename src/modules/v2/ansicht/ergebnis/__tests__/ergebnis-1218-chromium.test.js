// ============================================================
//  V2 · R9.3 · « Ergebniskontrolle » dans Chromium (fenêtre V2, 18.12.2026) — le VRAI composant par son hôte, clé AN,
//  390 et 1280, clair et sombre : rendu complet, aucun défilement en largeur, aucune requête, aucune erreur, focus visible,
//  geste vers le Wochenplan. Captures : seulement si ERGEBNIS_CAPTURES=<dossier> (docs/v2-1217/ergebnis/captures).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".v2-ergebnis-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
window.__zeigen = () => {
  const karte = { "concept:v2_ergebnis_1218": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  window.__geh = [];
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(V2Ergebniskontrolle, { onGehZu: (z) => window.__geh.push(z) }));
};
`;

const ZIEL = process.env.ERGEBNIS_CAPTURES ? path.resolve(process.env.ERGEBNIS_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("V2 · Ergebniskontrolle dans Chromium (clé AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`rendu, largeur, geste, focus · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const kontext = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
      const anfragen = [];
      await kontext.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
      const page = await kontext.newPage();
      const fehler = [];
      page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
      await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      await page.evaluate(() => window.__zeigen());
      await page.locator('[data-anker="v2.ergebnis"]').waitFor();
      expect(await page.locator("[data-v2-satz]").innerText()).toBe("47 Std. besser · 28 Std. offen");
      expect(await page.locator("[data-stufe]").count()).toBe(6);
      expect(await page.locator('[data-stufe][data-erreicht="ja"]').count()).toBe(4);
      expect(await page.locator('[data-block="kette"] [data-glied="5"]').innerText()).toContain("Vorschlag prüfen");
      expect(await page.locator("[data-versatz]").innerText()).toContain("Annahme vor der Rechnung");
      expect(await page.locator("[data-gruppe]").count()).toBe(2);
      const breit = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(breit, `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      if (ZIEL) { fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `ergebnis-${wo}.png`), fullPage: true }); }
      await page.locator('[data-geste="v2-ergebnis-wochenplan"]').focus();
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      await page.locator('[data-geste="v2-ergebnis-wochenplan"]').click();
      expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "plan", anker: null }]);
      expect(anfragen, `${wo} : aucune requête`).toEqual([]);
      expect(fehler, `${wo} : aucune erreur`).toEqual([]);
      await kontext.close();
    }, 120000);
  }
});
