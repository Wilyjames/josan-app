// ============================================================
//  JUMEAU LIVE 1218 · E2 dans Chromium — la VRAIE porte « Mein Zwilling » (mitPlanspiel), clés concept:planspiel_1215 et
//  planspiel:jumeau_live_1218 AN, l'onglet « Planspiel » cliqué : le bandeau du pouls entre la barre d'onglets et la ville,
//  dans ses trois états (Live · Live unterbrochen seit hh:mm · Offline · Stand hh:mm), 390 et 1 440, clair et sombre.
//  Aucune requête réseau ; pas de défilement en largeur. Captures : seulement si PULS_CAPTURES=<dossier>
//  (docs/v2-1217/live/captures). DONNÉES INVENTÉES (la ville elle-même n'est pas chargée : la porte des bancs `starten`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".puls-1218-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:90rem;margin:0 auto}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { mitPlanspiel, FINITION_CSS } from "src/modules/planspiel1215/host/PlanspielTor.jsx";
import { pulsStarten } from "src/modules/planspiel1215/host/puls.js";
const karte = { "concept:planspiel_1215": "an", "planspiel:jumeau_live_1218": "an" };
_readFromFuerBank(karte); schalterLeserSetzen(() => karte);
const st = document.createElement("style"); st.id = "ps1215-finition"; st.textContent = FINITION_CSS; document.head.appendChild(st);
function Gestern() { return h("section", null, "Mein Zwilling (erfunden)"); }
const Tor = mitPlanspiel(Gestern, { akteur: () => ({ name: "Person A (erfunden)", drole: "chefin" }), starten: () => {}, laden: async () => ({}) });
createRoot(document.getElementById("wurzel")).render(h(Tor, null));
let melden = null;
pulsStarten({ an: () => true, laden: async () => ({ pulsLiveStarten: (o) => { melden = o.melden; return () => {}; } }) });
window.__zustand = (z) => { const t = Date.UTC(2026, 11, 18, 13, 5), s = Date.UTC(2026, 11, 18, 12, 58); melden({ zustand: z, seit: t, stand: s, zuletzt: ["Plan"] }); };
`;

const ZIEL = process.env.PULS_CAPTURES ? path.resolve(process.env.PULS_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 700 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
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

describe("JUMEAU LIVE · le bandeau du pouls dans Chromium (clés AN)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Live / Live unterbrochen / Offline · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.locator('[data-geste="planspiel-reiter-planspiel"]').click();
      const b = page.locator('[data-anker="planspiel-1215.puls"]');
      await b.waitFor();
      // la scène démarre son propre pouls : son morceau (pulsLive.js) n'est pas servi par ce banc → « unterbrochen », honnête
      await page.waitForFunction(() => { const e = document.querySelector('[data-anker="planspiel-1215.puls"]'); return e && e.getAttribute("data-puls") === "unterbrochen"; });
      const ordnung = await page.evaluate(() => { const t = document.querySelector('[role="tablist"]'), p = document.querySelector('[data-anker="planspiel-1215.puls"]'), s = document.querySelector('[data-anker="planspiel-1215"]');
        return !!(t && p && s && (t.compareDocumentPosition(p) & Node.DOCUMENT_POSITION_FOLLOWING) && (p.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING)); });
      expect(ordnung, `${wo} : onglets → bandeau → ville`).toBe(true);
      for (const [z, text] of [["live", /^●\s*Live$/], ["unterbrochen", /^⚠\s*Live unterbrochen seit 14:05$/], ["offline", /^⊘\s*Offline · Stand 13:58$/]]) {
        await page.evaluate((x) => window.__zustand(x), z);
        await page.waitForFunction((x) => document.querySelector('[data-anker="planspiel-1215.puls"]').getAttribute("data-puls") === x, z);
        expect((await b.innerText()).replace(/\s+/g, " ").trim(), `${wo} · ${z}`).toMatch(text);
        expect(await b.getAttribute("role")).toBe("status");
        const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        expect(sw, `${wo} · ${z} : pas de défilement en largeur`).toBeLessThanOrEqual(iw);
        const farbe = await b.evaluate((e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor]; });
        expect(farbe[0], `${wo} · ${z} : couleur posée`).not.toBe("");
        if (ZIEL) { fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `puls-${z}-${wo}.png`), fullPage: false }); }
      }
      expect(page.fehler, wo).toEqual([]);
      expect(page.anfragen, wo).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});
