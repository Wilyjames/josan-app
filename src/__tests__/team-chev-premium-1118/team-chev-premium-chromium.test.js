// ============================================================
//  18.11.2026 · R9 (M6, staging cand2, Kommunikation › groupe Team à 390 ; captures ch-T390*.png) — chaque bulle à soi
//  montrait une BANDE VERTE avec ⌄ au bord droit, qui coupait l'heure (« 10… »).
//  Cause : la clé ui:teamdispo_premium_chats (HF6.2, AN au staging) pose teamPremium.css — bulle à soi menthe et
//  « padding 8px 12px 6px » (7 identifiants + :has) : la colonne de ⌄ (blasenMenue.css, 9006 / 713d) tombait ; l'heure
//  passait sous ⌄, dont le dégradé restait VERT (--wa-aus, kommRahmen.css) et débordait sous la bulle d'une ligne.
//  Remède (CSS seul) : au toucher, la colonne tient aussi sous le premium et ⌄ n'a plus de fond (blasenMenue.css) ; au
//  survol, le dégradé de ⌄ prend la couleur de la bulle premium (teamPremium.css, sous sa clé).
//  Le banc ouvre l'app ENTIÈRE en démo (`?dev=dispo&welt=komm`), groupe « Einsatzleitung », envoie 3 messages courts ;
//  la clé premium est émulée par ses attributs (teamPremiumAttribute : data-tp-basis + data-tp-chats). Il mesure :
//    ① 390 toucher, premium AN : l'heure entière (aucun « … »), ⌄ après l'heure (≥ 2 px), ⌄ sans fond ; la bulle reçue :
//       son texte s'arrête avant ⌄ ;
//    ② 390 toucher, premium AUS : la même chose (rien ne régresse) ;
//    ③ 1280 survol, premium AN : le dégradé de ⌄ finit sur la couleur de la bulle (pas de vert sur menthe) ;
//       AUS : la bulle garde son rembourrage d'hier (9px).
//  Rouge sur d5e9dc30ec (① heure sous ⌄, dégradé vert ; ③ vert sur menthe), vert avec. Rien ne sort de 127.0.0.1.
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

async function gruppe(breite, premium) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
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
  expect(await page.locator('#rail [data-anker="team.rail.chats"][aria-current="true"]').count(), "la vue Chats est active (portée des règles premium)").toBe(1);
  for (const t of TEXTE) { await page.fill("#text", t); await page.keyboard.press("Enter"); await page.waitForTimeout(500); }
  await page.evaluate(() => { const b = document.querySelector("#msgs"); b.scrollTop = b.scrollHeight; });
  await page.waitForTimeout(400);
  return { ctx, page };
}
const messe = (page) => page.evaluate((texte) => {
  const pfad = (c) => (c.querySelector("svg path, svg polyline") || c).getBoundingClientRect();
  const eigene = [...document.querySelectorAll("#msgs .m.me .bub")].filter((b) => texte.includes(((b.querySelector(":scope>.txt") || {}).textContent || "").trim())).map((b) => {
    const c = b.querySelector(":scope>.chev"), t = b.querySelector(":scope>.meta"), cs = getComputedStyle(c);
    return { text: b.querySelector(":scope>.txt").textContent.trim(), heuteVoll: t.scrollWidth <= t.clientWidth + 1, luecke: Math.round((pfad(c).left - t.getBoundingClientRect().right) * 10) / 10,
      chevFond: cs.backgroundImage, bubFond: getComputedStyle(b).backgroundColor, rechts: getComputedStyle(b).paddingRight };
  });
  const fremdB = [...document.querySelectorAll("#msgs .m:not(.me) .bub")].filter((b) => b.querySelector(":scope>.chev") && b.querySelector(":scope>.txt")).map((b) => {
    const rg = document.createRange(); rg.selectNodeContents(b.querySelector(":scope>.txt"));
    const rechts = Math.max(...[...rg.getClientRects()].map((x) => x.right));
    return { luecke: Math.round((pfad(b.querySelector(":scope>.chev")).left - rechts) * 10) / 10 };
  });
  return { eigene, fremdB };
}, TEXTE);

describe("Kommunikation › groupe Team : ⌄ ne coupe plus l'heure, sans bande, avec ou sans la clé premium (Chromium, démo)", () => {
  for (const premium of [true, false]) {
    it(`390 toucher, premium ${premium ? "AN" : "AUS"} : heure entière, ⌄ après l'heure et sans fond ; bulle reçue : texte avant ⌄`, async () => {
      const { ctx, page } = await gruppe(390, premium);
      try {
        const m = await messe(page);
        expect(m.eigene.map((x) => x.text).sort(), "les 3 bulles envoyées").toEqual([...TEXTE].sort());
        for (const x of m.eigene) {
          expect(x.heuteVoll, `${x.text} : l'heure entière`).toBe(true);
          expect(x.luecke, `${x.text} : écart heure → ⌄ (px)`).toBeGreaterThanOrEqual(2);
          expect(x.chevFond, `${x.text} : ⌄ sans fond (pas de bande)`).toBe("none");
        }
        expect(m.fremdB.length, "une bulle reçue avec ⌄").toBeGreaterThan(0);
        for (const f of m.fremdB) expect(f.luecke, "bulle reçue : le texte s'arrête avant ⌄").toBeGreaterThanOrEqual(0);
      } finally { await ctx.close(); }
    }, 300000);
  }

  it("1280 survol : premium AN, le dégradé de ⌄ finit sur la couleur de la bulle ; AUS, rembourrage d'hier", async () => {
    let { ctx, page } = await gruppe(1280, true);
    try {
      for (const x of (await messe(page)).eigene) expect(x.chevFond, `${x.text} : dégradé de ⌄ = couleur de la bulle`).toContain(x.bubFond);
    } finally { await ctx.close(); }
    ({ ctx, page } = await gruppe(1280, false));
    try { for (const x of (await messe(page)).eigene) expect(x.rechts, x.text).toBe("9px"); } finally { await ctx.close(); }
  }, 400000);
});
