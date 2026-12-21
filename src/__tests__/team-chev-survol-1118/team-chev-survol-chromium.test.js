// ============================================================
//  18.11.2026 · 1129i (a) (M6, groupe Team à 1280, clé ui:teamdispo_premium_chats AN) — au SURVOL d'une bulle à soi,
//  le dégradé de ⌄ (opaque à 46 %) couvrait la fin de l'heure : sous le premium, la bulle n'avait que 12 px à droite.
//  Remède (CSS seul, sous la clé, teamPremium.css) : la bulle qui porte ⌄ garde aussi au survol sa colonne à droite,
//  comme au toucher (blasenMenue.css). Le dégradé garde la couleur de la bulle (banc team-chev-premium-1118 ③).
//  Le banc ouvre l'app ENTIÈRE en démo (`?dev=dispo&welt=komm`), groupe « Einsatzleitung », envoie 3 messages,
//  émule la clé (data-tp-basis + data-tp-chats), survole chaque bulle envoyée et mesure :
//    ① 1280 survol, premium AN : ⌄ visible ; l'heure entière ; l'heure finit avant la boîte de ⌄ (le dégradé ne la
//       touche pas) ; écart heure → trait de ⌄ ≥ 2 px ;
//    ② 1280, premium AUS : la bulle garde son rembourrage d'hier (9px) — rien ne change sans la clé.
//  Rouge sur f89a34820a (① l'heure passe sous le dégradé), vert avec. Rien ne sort de 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];
const TEXTE = ["VT Nachricht 1/3", "VT Nachricht 2/3", "VT Nachricht 3/3"];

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
const messeEine = (page, text) => page.evaluate((text) => {
  const b = [...document.querySelectorAll("#msgs .m.me .bub")].find((x) => ((x.querySelector(":scope>.txt") || {}).textContent || "").trim() === text);
  const c = b.querySelector(":scope>.chev"), t = b.querySelector(":scope>.meta");
  const pfad = (c.querySelector("svg path, svg polyline") || c).getBoundingClientRect();
  return { sichtbar: getComputedStyle(c).display !== "none" && c.getBoundingClientRect().width > 0, heuteVoll: t.scrollWidth <= t.clientWidth + 1,
    ueberBox: Math.round((c.getBoundingClientRect().left - t.getBoundingClientRect().right) * 10) / 10,
    luecke: Math.round((pfad.left - t.getBoundingClientRect().right) * 10) / 10, rechts: getComputedStyle(b).paddingRight };
}, text);
const bulle = (page, text) => page.locator("#msgs .m.me .bub").filter({ has: page.locator(":scope>.txt", { hasText: text }) }).last();

describe("Kommunikation › groupe Team premium à 1280 : au survol, ⌄ ne couvre plus l'heure (Chromium, démo)", () => {
  it("① 1280 survol, premium AN : l'heure entière, avant la boîte de ⌄ et son dégradé", async () => {
    const { ctx, page } = await gruppe(true);
    try {
      for (const t of TEXTE) {
        await bulle(page, t).hover(); await page.waitForTimeout(250);
        const m = await messeEine(page, t);
        expect(m.sichtbar, `${t} : ⌄ visible au survol`).toBe(true);
        expect(m.heuteVoll, `${t} : l'heure entière`).toBe(true);
        expect(m.ueberBox, `${t} : l'heure finit avant la boîte de ⌄ (px)`).toBeGreaterThanOrEqual(0);
        expect(m.luecke, `${t} : écart heure → trait de ⌄ (px)`).toBeGreaterThanOrEqual(2);
      }
    } finally { await ctx.close(); }
  }, 300000);

  it("② 1280, premium AUS : rembourrage d'hier (9px)", async () => {
    const { ctx, page } = await gruppe(false);
    try { for (const t of TEXTE) expect((await messeEine(page, t)).rechts, t).toBe("9px"); } finally { await ctx.close(); }
  }, 300000);
});
