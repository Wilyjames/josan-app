// ============================================================
//  18.11.2026 · HOTFIX (R9 du propriétaire, Team › Alle à 390) — dans ses propres bulles courtes, le chevron
//  du menu (⌄, toujours affiché au toucher : blasenMenue.css) se posait SUR l'heure (« 03:5⌄ »).
//  Remède (CSS seul, blasenMenue.css, sous @media (hover:none)) : la bulle qui porte ⌄ lui garde sa colonne à
//  droite. Au survol (bureau), rien ne change.
//  Le banc ouvre l'app ENTIÈRE dans le harnais local de démo (`?dev=dispo&welt=komm`, comme la sonde P31),
//  envoie 3 messages courts dans « Alle Mitarbeiter », et mesure le TRAIT du chevron (son <path>) contre l'heure :
//    ① 390, toucher : écart ≥ 2 px pour chaque bulle courte à soi ; ⌄ y est bien visible ;
//    ② 1280, survol : la bulle garde son rembourrage d'hier (9 px à droite) — le bureau ne bouge pas.
//  Rouge sur 1b38179e1e (écart −27 px), vert avec (+7 px).
//  TEAM_CHEV_CAPTURES=<dossier> : pose aussi les captures du fil (team-<largeur>.png).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function alleMitKurzen(breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 820 }, reducedMotion: "reduce", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto("http://127.0.0.1:" + server.httpServer.address().port + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await page.waitForSelector("#komm-maquette #left .row", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  const da = await page.evaluate(() => { const r = [...document.querySelectorAll("#komm-maquette #left .row")].find((x) => /Alle Mitarbeiter/.test(x.textContent)); if (r) r.click(); return !!r; });
  expect(da, "le fil « Alle Mitarbeiter » existe dans la démo").toBe(true);
  await page.waitForTimeout(1200);
  for (const t of ["Ok", "Danke!", "Bin um 7 da"]) { await page.fill("#text", t); await page.keyboard.press("Enter"); await page.waitForTimeout(700); }
  await page.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight; });
  await page.waitForTimeout(500);
  return { ctx, page };
}

const messe = (page) => page.evaluate(() => [...document.querySelectorAll("#msgs .m.me .bub")].map((b) => {
  const c = b.querySelector(":scope>.chev"), t = b.querySelector(":scope>.meta"), tx = (b.querySelector(":scope>.txt") || b).textContent || "";
  if (!c || !t || !["Ok", "Danke!", "Bin um 7 da"].includes(tx.trim())) return null;
  const strich = (c.querySelector("svg path, svg polyline") || c).getBoundingClientRect(), z = t.getBoundingClientRect(), cs = getComputedStyle(c);
  return { text: tx.trim(), sichtbar: cs.display !== "none" && cs.visibility !== "hidden", luecke: Math.round((strich.left - z.right) * 10) / 10, rechts: getComputedStyle(b).paddingRight };
}).filter(Boolean));

const fang = async (page, breite) => { const d = process.env.TEAM_CHEV_CAPTURES; if (d) await (await page.$("#msgs")).screenshot({ path: path.join(d, `team-${breite}.png`) }); };

describe("Team › Alle : le chevron du menu ne se pose plus sur l'heure (Chromium, app entière en démo)", () => {
  it("① 390, toucher : ⌄ visible ET à ≥ 2 px de l'heure, dans chaque bulle courte à soi", async () => {
    const { ctx, page } = await alleMitKurzen(390);
    try {
      await fang(page, 390);
      const m = await messe(page);
      expect(m.map((x) => x.text).sort(), "les 3 bulles courtes envoyées").toEqual(["Bin um 7 da", "Danke!", "Ok"]);
      for (const x of m) {
        expect(x.sichtbar, `${x.text} : ⌄ reste affiché au toucher`).toBe(true);
        expect(x.luecke, `${x.text} : écart entre l'heure et ⌄ (px)`).toBeGreaterThanOrEqual(2);
      }
    } finally { await ctx.close(); }
  }, 300000);

  it("② 1280, survol : le rembourrage de la bulle est celui d'hier (le bureau ne change pas)", async () => {
    const { ctx, page } = await alleMitKurzen(1280);
    try {
      await fang(page, 1280);
      const m = await messe(page);
      expect(m.length).toBe(3);
      for (const x of m) expect(x.rechts, x.text).toBe("9px");
    } finally { await ctx.close(); }
  }, 300000);
});
