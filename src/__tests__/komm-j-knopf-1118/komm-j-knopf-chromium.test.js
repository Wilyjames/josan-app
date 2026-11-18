// ============================================================
//  18.11.2026 · 1129i (b) (M6, Kommunikation plein écran à 1280) — le rond « J » de l'assistant (.jd-knopf, fixe,
//  bottom 140 / right 22, 48 px) se posait SUR l'heure de l'avant-dernière bulle à soi, même sans survol : les bulles
//  allaient jusqu'au bord droit du fil.
//  Remède (CSS seul, kommRahmen.css) : au bureau, en plein écran, le fil garde à droite la place du rond.
//  Le banc ouvre l'app ENTIÈRE en démo (`?dev=dispo&welt=komm`), groupe « Einsatzleitung », envoie 14 messages
//  et mesure, avec et sans la clé premium (attributs émulés) :
//    ① le rond « J » est là (plein écran) ; CHAQUE bulle à soi finit au moins 4 px avant son bord gauche ;
//    ② la bulle qui est à la hauteur du rond (avant-dernière) garde son heure visible : le point au centre de
//       l'heure est bien l'heure (pas le rond).
//  Rouge sur f89a34820a, vert avec. Rien ne sort de 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];
const TEXTE = Array.from({ length: 14 }, (_, i) => `VT Nachricht ${i + 1}/14`);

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

async function gruppe(premium) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 844 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto("http://127.0.0.1:" + server.httpServer.address().port + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.querySelector('[data-anker="menue-eintrag-showroom"]').click());
  await page.waitForSelector("#komm-maquette #left .row", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1200);
  const da = await page.evaluate(() => { const r = [...document.querySelectorAll("#komm-maquette #left .row")].find((x) => x.textContent.trim().startsWith("Einsatzleitung")); if (r) r.click(); return !!r; });
  expect(da, "le groupe « Einsatzleitung » existe dans la démo").toBe(true);
  await page.waitForSelector("#komm-maquette #text", { timeout: 60000 }); await page.waitForTimeout(600);
  if (premium) await page.evaluate(() => { const k = document.querySelector("#komm-maquette"); k.setAttribute("data-tp-basis", ""); k.setAttribute("data-tp-chats", ""); });
  expect(await page.locator('#rail [data-anker="team.rail.chats"][aria-current="true"]').count(), "la vue Chats est active").toBe(1);
  for (const t of TEXTE) { await page.fill("#text", t); await page.keyboard.press("Enter"); await page.waitForTimeout(500); }
  await page.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight; });
  await page.waitForTimeout(400);
  return { ctx, page };
}

describe("Kommunikation plein écran à 1280 : le rond « J » ne couvre plus les bulles (Chromium, démo)", () => {
  for (const premium of [true, false]) {
    it(`premium ${premium ? "AN" : "AUS"} : chaque bulle à soi finit avant le rond ; l'heure de l'avant-dernière est visible`, async () => {
      const { ctx, page } = await gruppe(premium);
      try {
        const m = await page.evaluate(() => {
          const j = document.querySelector(".jd-knopf"); if (!j) return null;
          const jr = j.getBoundingClientRect();
          const bubs = [...document.querySelectorAll("#msgs .m.me .bub")].filter((b) => /^VT Nachricht/.test(((b.querySelector(":scope>.txt") || {}).textContent || "").trim()));
          const vor = bubs[bubs.length - 2].querySelector(":scope>.meta").getBoundingClientRect();
          const e = document.elementFromPoint((vor.left + vor.right) / 2, (vor.top + vor.bottom) / 2);
          return { voll: document.documentElement.hasAttribute("data-komm-voll"), jLinks: jr.left, n: bubs.length,
            rechts: bubs.map((b) => Math.round(b.getBoundingClientRect().right)), heuteOben: !!(e && e.closest("#msgs .m.me .bub>.meta")) };
        });
        expect(m, "le rond « J » est affiché").not.toBeNull();
        expect(m.voll, "Kommunikation en plein écran").toBe(true);
        expect(m.n, "les 14 bulles envoyées").toBe(TEXTE.length);
        for (const r of m.rechts) expect(r, "bord droit de la bulle ≤ bord gauche du rond − 4").toBeLessThanOrEqual(m.jLinks - 4);
        expect(m.heuteOben, "l'heure de l'avant-dernière bulle est au premier plan").toBe(true);
      } finally { await ctx.close(); }
    }, 300000);
  }
});
