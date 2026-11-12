// ============================================================
//  M3.css-cibles-app (12.11.2026, wagon W7-cibles-app) — cibles tactiles ≥ 44 px (WCAG 2.5.8, ordre du propriétaire).
//  ROUGE sur la prod 8ccb1e3112 (iPad 1180 × 820 TACTILE : hasTouch + isMobile, pointer:coarse) :
//   ① « Monat & Statistik » (view monat) : flèches ‹ › du mois (.mp) 34 × 34 ;
//   ② Stammdaten (view stamm) : champs .inp 38 à 41 px de haut, « + Mitarbeiter » / « + hinzufügen »
//      (.btn-addp) 38 et 33 px, bouton sombre (.btn-dark) 38 px.
//  VERT par abschluss/components/monatZiele.css et stammdaten/stammFelderZiele.css.
//  Le banc MESURE l'écran rendu : la ZONE réelle d'un bouton = la plus longue suite de points
//  (pas 0,5 px) où elementFromPoint rend le bouton, sur la colonne et la ligne de son centre.
//  Témoins : au bureau (souris, pointer:fine) les flèches suivent la loi du pouce 185 (44), le champ de recherche reste à 38 ; aucun défilement horizontal.
//  Monde de démonstration (?dev=dispo&welt=komm), réseau bloqué hors 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function oeffne(view, { breite = 1180, tactile = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 820 }, reducedMotion: "reduce",
    ...(tactile ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(800);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForSelector(view === "monat" ? ".co-monat .mp>button" : ".stamm-schirm .btn-addp", { state: "attached", timeout: 60000 });
  await page.waitForTimeout(1200);
  return { ctx, page };
}

// pour chaque cible : boîte visible et zone réelle (elementFromPoint)
const messe = (page, sel) => page.evaluate((sel) => {
  const L = [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0);
  return L.map((e) => {
    e.scrollIntoView({ block: "center", inline: "center" });
    const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
    const hit = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
    const lauf = (f, von, bis) => { let best = 0, cur = 0; for (let v = von; v <= bis; v += 0.5) { if (f(v)) { cur += 0.5; best = Math.max(best, cur); } else cur = 0; } return best; };
    return { name: (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.className).trim().slice(0, 30),
      tag: e.tagName, w: q.width, h: q.height,
      zoneH: lauf((y) => hit(cx, y), q.top - 20, q.bottom + 20), zoneW: lauf((x) => hit(x, cy), q.left - 20, q.right + 20) };
  });
}, sel);
const hScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const coarse = (page) => page.evaluate(() => matchMedia("(pointer:coarse)").matches);
const MIN = 43.5; // 44 px au demi-pixel près du pas de mesure

describe("css-cibles-app · cibles ≥ 44 px en tactile (iPad 1180)", () => {
  it("① Monat & Statistik : flèches ‹ › du mois, zone ≥ 44 × 44", async () => {
    const { ctx, page } = await oeffne("monat");
    expect(await coarse(page)).toBe(true);
    const m = await messe(page, ".co-monat .mp>button");
    expect(m.length).toBe(2);
    for (const b of m) {
      expect(b.zoneH, `${b.name} : hauteur de zone (boîte ${b.w}×${b.h})`).toBeGreaterThanOrEqual(MIN);
      expect(b.zoneW, `${b.name} : largeur de zone (boîte ${b.w}×${b.h})`).toBeGreaterThanOrEqual(MIN);
      // 12.11 (décision M3.chef-css, A.chef-train …8mzp) : la loi du pouce (Wortlaut 185, styles.js:138) pose déjà
      // min-height:44px sur TOUT bouton, à toutes les largeurs. La boîte visible n'est donc plus « inchangée sous 40 » :
      // elle fait 44 par la loi. Le témoin se réécrit, il ne se retire pas : il exige la loi, pas moins.
      expect(b.h, `${b.name} : hauteur visible = loi du pouce (185)`).toBeGreaterThanOrEqual(MIN);
    }
    expect(await hScroll(page)).toBeLessThanOrEqual(0);
    await ctx.close();
  }, 240000);

  it("② Stammdaten : champs .inp ≥ 44 px de haut, .btn-addp et .btn-dark zone ≥ 44", async () => {
    const { ctx, page } = await oeffne("stamm");
    expect(await coarse(page)).toBe(true);
    const champs = await messe(page, ".stamm-schirm .inp:not(textarea)");
    expect(champs.length).toBeGreaterThan(100);
    const bas = champs.filter((c) => c.h < MIN).map((c) => `${c.tag} « ${c.name} » ${c.w.toFixed(0)}×${c.h.toFixed(1)}`);
    expect(bas, "champs sous 44 px").toEqual([]);
    const boutons = await messe(page, ".stamm-schirm .btn-addp, .stamm-schirm .btn-dark");
    expect(boutons.length).toBeGreaterThanOrEqual(3);
    for (const b of boutons) {
      expect(b.zoneH, `« ${b.name} » : hauteur de zone (boîte ${b.w.toFixed(0)}×${b.h.toFixed(1)})`).toBeGreaterThanOrEqual(MIN);
      expect(b.zoneW, `« ${b.name} » : largeur de zone`).toBeGreaterThanOrEqual(MIN);
    }
    expect(await hScroll(page)).toBeLessThanOrEqual(0);
    await ctx.close();
  }, 240000);

  it("témoin : au bureau (souris, pointer:fine), les flèches suivent la loi du pouce (185 : 44 à toutes les largeurs), le champ de recherche ne bouge pas (38)", async () => {
    const { ctx, page } = await oeffne("monat", { tactile: false });
    expect(await coarse(page)).toBe(false);
    const m = await messe(page, ".co-monat .mp>button");
    // Réécriture déclarée (loi 185) : avant, « 34 px et zone < 40 au bureau ». Une flèche est une COMMANDE, la loi
    // la veut à 44 partout ; seules les cellules d'un tableau de saisie dense en sont exemptées.
    expect(m.length).toBe(2);
    for (const b of m) { expect(b.h, `${b.name} : 44 au bureau (loi 185)`).toBeGreaterThanOrEqual(MIN); expect(b.h).toBeLessThan(MIN + 2); }
    await page.evaluate(() => document.querySelector('.side [data-view="stamm"]').click());
    await page.waitForSelector('[data-anker="stammdaten.mitarbeiter-suche"]', { state: "attached", timeout: 60000 });
    const s = await messe(page, '[data-anker="stammdaten.mitarbeiter-suche"]');
    expect(Math.round(s[0].h)).toBe(38);
    await ctx.close();
  }, 240000);
});
