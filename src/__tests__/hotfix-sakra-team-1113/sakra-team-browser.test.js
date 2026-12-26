// ============================================================
//  HOTFIX 13.11 · SAKRA-KANAL DANS LE TEAM BUREAU — BANC DE RENDU (navigateur). À jouer par M2.nav37 / M2.nav37b
//  SEULEMENT : par vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le lanceur-piège v2.
//  Monde local ?dev=dispo ; toute requête hors 127.0.0.1 est refusée et comptée (afterAll : 0).
//  Ce qu'il mesure, Kommunikation › Team, à 390 et 1440, clair et sombre (html[data-theme] vérifié) :
//   ① Geschäftsführung, Einsatzleitung, Teamleiter : la ligne « Sakra-Kanal » est dans la liste ;
//   ② le fil s'ouvre DANS Team (data-anker team.sakra), un message envoyé apparaît à droite (bulle « me ») ;
//   ③ la saisie est entière dans la fenêtre, « Zurück » visible à 390, aucun défilement de côté ;
//   ④ Lohnbuchhaltung (hors domaine « sakra ») : pas de ligne.
//  Captures : si RENDU_DIR est posé — sakra-<rolle>-<breite>-<theme>-liste.png et -faden.png.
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

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const ZEILE = "[data-anker='team.zeile.sakra-kanal']";

async function team(rolle, breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 620 ? 844 : 900 }, reducedMotion: "reduce" });
  // Sombre : l'app remet le thème depuis ses réglages ; on le tient à « dark » pendant tout le test.
  if (theme === "dunkel") await ctx.addInitScript(() => {
    const halten = () => { const r = document.documentElement; if (r && r.dataset.theme !== "dark") r.dataset.theme = "dark"; };
    try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ }
    new MutationObserver(halten).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-theme"], childList: true });
    halten();
  });
  await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  const page = await ctx.newPage();
  await page.goto(basis + "/?dev=dispo");
  await page.getByText(rolle, { exact: true }).first().click({ timeout: 180000 });
  await page.waitForFunction(() => /Kommunikation/.test(document.body.innerText), null, { timeout: 60000 });
  if (breite < 720) { await page.click("text=☰"); await warte(400); }
  await page.getByText("Kommunikation", { exact: true }).first().click();
  await page.waitForSelector("[data-anker='team.zeile.team']", { timeout: 60000 });
  await warte(800);
  return { ctx, page };
}

const thema = (page) => page.evaluate(() => document.documentElement.dataset.theme);

describe("hotfix Sakra-Kanal 13.11 — le fil dans le Team du bureau", () => {
  for (const [rolle, kurz] of [["Geschäftsführung", "chefin"], ["Einsatzleitung", "einsatzleiter"], ["Teamleiter", "teamleiter"]])
    for (const breite of [390, 1440]) for (const theme of ["hell", "dunkel"]) {
      it(`${kurz} ${breite} ${theme}`, async () => {
        const { ctx, page } = await team(rolle, breite, theme);
        try {
          expect(await thema(page)).toBe(theme === "dunkel" ? "dark" : "light");
          await page.waitForSelector(ZEILE, { timeout: 30000 });
          await page.locator(ZEILE).scrollIntoViewIfNeeded();
          if (DIR) await page.screenshot({ path: path.join(DIR, `sakra-${kurz}-${breite}-${theme}-liste.png`) });
          expect(await page.locator(ZEILE).innerText()).toContain("Sakra-Kanal");
          await page.click(ZEILE);
          await page.waitForSelector("[data-anker='team.sakra'] .mx-chat", { timeout: 30000 });
          const text = "Rendu " + kurz + " " + breite + " " + theme;
          const feld = page.locator("[data-anker='team.sakra'] textarea[aria-label='Nachricht']");
          await feld.fill(text);
          await feld.press("Enter");
          await page.waitForFunction((t) => [...document.querySelectorAll("[data-anker='team.sakra'] .mx-bm.me")].some((e) => e.textContent.includes(t)), text, { timeout: 30000 });
          await warte(500);
          if (DIR) await page.screenshot({ path: path.join(DIR, `sakra-${kurz}-${breite}-${theme}-faden.png`) });
          const m = await page.evaluate(() => {
            const box = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height }; };
            return { feld: box("[data-anker='team.sakra'] .mx-comp"), zurueck: box("[data-anker='team.sakra'] .mx-ch-h button[aria-label='Zurück']"),
              h: window.innerHeight, sw: document.documentElement.scrollWidth, theme: document.documentElement.dataset.theme };
          });
          expect(m.theme).toBe(theme === "dunkel" ? "dark" : "light");
          expect(m.feld, "la saisie est là").not.toBe(null);
          expect(m.feld.b, "la saisie est entière dans la fenêtre").toBeLessThanOrEqual(m.h + 1);
          expect(m.feld.h).toBeGreaterThan(0);
          if (breite <= 620) { expect(m.zurueck, "« Zurück » à 390").not.toBe(null); expect(m.zurueck.t).toBeGreaterThanOrEqual(0); expect(m.zurueck.w).toBeGreaterThan(0); }
          expect(m.sw, "aucun défilement de côté").toBeLessThanOrEqual(breite);
        } finally { await ctx.close(); }
      }, 300000);
    }
  it("Lohnbuchhaltung (hors domaine « sakra ») : pas de ligne Sakra-Kanal", async () => {
    const { ctx, page } = await team("Lohnbuchhaltung", 1440, "hell");
    try {
      await warte(2500);
      if (DIR) await page.screenshot({ path: path.join(DIR, "sakra-lohn-1440-hell-liste.png") });
      expect(await page.locator(ZEILE).count()).toBe(0);
    } finally { await ctx.close(); }
  }, 300000);
});
