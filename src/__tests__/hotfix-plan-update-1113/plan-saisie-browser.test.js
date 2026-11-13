// ============================================================
//  HOTFIX 13.11 · PLAN-UPDATE — BANC DE RENDU (navigateur). À jouer par M2.nav37 / M2.nav37b
//  SEULEMENT : par vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le
//  lanceur-piège v2. Monde local ?dev=dispo, aucune requête hors 127.0.0.1 (comptée, refusée).
//
//  Ce qu'il mesure (Einsatzleitung, Wochenplan, 1440 / 390, clair et sombre) :
//   ① trois à cinq noms posés d'affilée, vite, dans les cellules « Name … » libres d'un Kasten : ils restent à
//      l'écran 3 s plus tard (aucune relecture ne les retire) ;
//   ② aucun défilement de côté ; html[data-theme] suit le thème demandé.
//  LIMITE DITE : le monde local n'a ni temps réel ni serveur — la course « relecture pendant
//  l'écriture en vol » et le rechargement de mise à jour sont prouvés par le banc node
//  src/__tests__/hotfix-plan-update-1113.test.js. Ici : le geste réel et le contrôle visuel.
//  Captures : si RENDU_DIR est posé, plan-saisie-<breite>-<theme>.png.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIR = process.env.RENDU_DIR || "";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"),
    logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);

afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function oeffnen(breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 180000 });
  await page.waitForSelector('.side [data-view="plan"]', { state: "attached", timeout: 180000 });
  await page.evaluate(() => document.querySelector('.side [data-view="plan"]').click());
  await page.waitForSelector('[data-anker="wochenplan.karte"]:not(.wm-storniert)', { state: "attached", timeout: 120000 });
  await page.evaluate(() => document.querySelector('[data-anker="wochenplan.karte"]:not(.wm-storniert)').click());   // le Kasten s'ouvre (#k2-detail)
  await page.waitForSelector("#k2-detail input[data-anker='k2-gemeldet-feld']", { timeout: 60000 });
  await page.waitForTimeout(800);
  return { ctx, page };
}

/** Les champs « Name … » vides et modifiables, dans l'ordre de l'écran. */
const leere = (page) => page.evaluate(() => [...document.querySelectorAll("#k2-detail input[data-anker='k2-gemeldet-feld']")]
  .map((e, i) => ({ i, leer: !e.value, an: !e.disabled && e.getBoundingClientRect().width > 0 }))
  .filter((x) => x.leer && x.an).map((x) => x.i));

describe("hotfix PLAN-UPDATE 13.11 — saisie rapide au Wochenplan", () => {
  for (const breite of [1440, 390]) for (const theme of ["hell", "dunkel"]) {
    it(`plan ${breite} ${theme} : les noms posés d'affilée restent à l'écran`, async () => {
      const { ctx, page } = await oeffnen(breite, theme);
      try {
        for (let n = 0; n < 3; n++) {                      // trois lignes neuves : leurs cellules « Name … » sont vides
          await page.locator("#k2-detail button", { hasText: "+ Mitarbeiter" }).first().click();
          await page.waitForTimeout(250);
        }
        const frei = (await leere(page)).slice(0, 5);
        expect(frei.length, "au moins trois cellules « Name … » libres dans le Kasten").toBeGreaterThanOrEqual(3);
        const gesetzt = [];
        for (const [k, i] of frei.entries()) {
          const feld = page.locator("#k2-detail input[data-anker='k2-gemeldet-feld']").nth(i);
          await feld.scrollIntoViewIfNeeded();
          await feld.click();
          await feld.pressSequentially("a", { delay: 20 });
          for (let n = 0; n <= k; n++) await page.keyboard.press("ArrowDown");   // une proposition différente par cellule
          await page.keyboard.press("Enter");
          await page.waitForTimeout(150);                    // moins que le repos de 400 ms : la file vole encore
          gesetzt.push({ i, wert: await feld.inputValue() });
        }
        for (const g of gesetzt) expect(g.wert, `cellule ${g.i} remplie`).not.toBe("");
        await page.waitForTimeout(3000);                     // écritures parties, relectures passées
        const nachher = await page.evaluate((ix) => ix.map((i) => document.querySelectorAll("#k2-detail input[data-anker='k2-gemeldet-feld']")[i].value), gesetzt.map((g) => g.i));
        expect(nachher, "les noms posés sont toujours à l'écran").toEqual(gesetzt.map((g) => g.wert));
        const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, theme: document.documentElement.getAttribute("data-theme") || "" }));
        if (DIR) await page.screenshot({ path: path.join(DIR, `plan-saisie-${breite}-${theme}.png`), fullPage: false });
        expect(m.sw, "aucun défilement de côté").toBeLessThanOrEqual(breite);
        if (theme === "dunkel") expect(m.theme, "le thème sombre est posé").toMatch(/dark|dunkel/);
      } finally { await ctx.close(); }
    }, 300000);
  }
});
