// ============================================================
//  K-KRISE-ECHT dans Chromium — l'écran de 16:40 sur des dossiers RÉELS (format v2_dossier_zeile, données inventées), par le
//  VRAI composant (lecture par la RPC injectée, garde du bureau), 390 et 1280, clair et sombre. Contrôles : les trois colonnes,
//  les deux coûts « Preis nicht festgelegt », aucun montant, aucun id technique, la chronique datée TT.MM.JJJJ HH:MM, le choix
//  du dossier par sa date ; pas de défilement en largeur, aucune requête réseau, aucune erreur. Sans profil du bureau : aucun
//  appel, « nicht freigegeben ». Captures si V2_CAPTURES=<dossier>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { KriseEcht1640 } from "src/modules/v2/ansicht/kriseEcht/KriseEcht1640.jsx";
import { ZEILEN } from "src/modules/v2/ansicht/kriseEcht/__tests__/_kriseEchtZeilen.js";
window.__aufrufe = 0;
window.__zeigen = (buero) => {
  const karte = { "concept:v2_krise_echt_1219": "an", "concept:v2_dossier_1218": "an" };
  schalterLeserSetzen(() => karte);
  const dienste = { rpc: async () => { window.__aufrufe += 1; return ZEILEN; }, buero: () => buero, jetzt: () => "2026-12-19T15:41:00.000Z" };
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h(KriseEcht1640, { dienste }));
};
`;
const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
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
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
const ID = /ent-[0-9a-f]{6,}|[0-9a-f]{8}-[0-9a-f]{4}-|v2·|p1-abc|p0-ab|p2-x|v2dossier:/;
const GELD = /\d\s*€|€\s*\d/;

describe("K-KRISE-ECHT · 16:40 sur un dossier réel dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`bureau : trois colonnes, coûts non fixés, chronique, choix par date, aucun id · ${wo}`, async () => {
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen(true));
      await page.locator('[data-v2-krise-echt][data-gelesen="ja"]').waitFor();
      expect(await page.locator("[data-spalte]").evaluateAll((l) => l.map((x) => x.getAttribute("data-spalte")))).toEqual(["erreicht", "offen", "rueckzug"]);
      const alles = await page.locator("#wurzel").innerText();
      expect(alles).toContain("Entschieden: C annehmen mit Verstärkung — Auftrag: Einspruchsfrist läuft.");
      expect(alles).toContain("Einspruchsfrist läuft bis 19.12.2026 18:00");
      expect(alles.split("Preis nicht festgelegt").length - 1).toBeGreaterThanOrEqual(3);
      expect(alles).toMatch(/19\.12\.2026 16:00 · Dossier angelegt: 3 Optionen/);
      expect(alles).toContain("Fällt weg: Mietwagen verfügbar");
      expect(alles, `${wo} : aucun id`).not.toMatch(ID);
      expect(alles, `${wo} : aucun montant`).not.toMatch(GELD);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `krise-echt-${wo}`);
      await page.locator('button[data-geste="v2-krise-echt-dossier"]', { hasText: "Dossier vom 18.12.2026 10:05" }).click();
      await page.locator("text=Entscheidung offen: 2 Optionen im Dossier, noch nichts ausgeführt.").waitFor();
      expect(await page.evaluate(() => window.__aufrufe)).toBe(1);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 180000);
  }
  it("sans profil du bureau : aucun appel, « nicht freigegeben », aucune colonne", async () => {
    const page = await seite({ breite: 390, dunkel: false });
    await page.evaluate(() => window.__zeigen(false));
    await page.locator("[data-v2-krise-echt]", { hasText: "nicht freigegeben" }).waitFor();
    expect(await page.locator("[data-v2-krise-echt]").innerText()).toBe("nicht freigegeben");
    expect(await page.locator("[data-spalte]").count()).toBe(0);
    expect(await page.evaluate(() => window.__aufrufe)).toBe(0);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 180000);
});
