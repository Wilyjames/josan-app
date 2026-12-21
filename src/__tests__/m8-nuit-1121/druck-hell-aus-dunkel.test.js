// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, lot « druck-hell », FILE n°299, OUI de M3 xcf4 point 1) — BANC ROUGE PUIS VERT.
//
//  Constat css-desktop 1uv2 (N2) : imprimer depuis le thème SOMBRE rend 66 vues sur 67 illisibles. Le papier
//  redevient blanc (styles.js : @media print remet les JETONS au clair), mais ~578 règles « [data-theme=dark] … »
//  à COULEUR FIXE restent actives sur le papier : textes 1,2–2,9:1 sur blanc. Le bloc de jetons existe déjà ;
//  il ne peut pas atteindre ces couleurs fixes.
//  Remède, SANS CLÉ (M3 rjmp) : à `beforeprint`, l'écouteur d'impression unique (components/sichtbarDruck.js) pose le
//  thème CLAIR ; à `afterprint` il rend le thème d'avant — et, si `afterprint` ne vient pas, au premier `focus` ou
//  `visibilitychange` (page visible) qui suit.
//
//  Mesure : Administrator, 1280 px, chaque vue du menu. Pour chaque vue :
//   · référence : thème clair, média « print » ;
//   · cas : thème sombre posé, `beforeprint` (ce que fait window.print()), média « print ».
//  ROUGE : le sombre imprimé a des textes sous le seuil (4,5:1 ; 3:1 pour le grand texte) que le clair imprimé n'a pas.
//  VERT  : aucun texte de plus sous le seuil que dans le clair imprimé, dans aucune vue.
//  TÉMOIN : après `afterprint`, le thème de l'écran est de nouveau « dark ».
//  SANS afterprint : le thème revient au sombre au premier focus, ou au premier visibilitychange visible.
//  Local seulement (réseau hors 127.0.0.1 bloqué), monde de démonstration, DONNÉES INVENTÉES.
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
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Les textes visibles sous le seuil WCAG AA : « balise « texte » ratio ». Fond : première couche opaque. */
const MESSEN = () => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
  const aus = new Set();
  for (const e of document.querySelectorAll("body *")) {
    if (!(e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))) continue;
    const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) continue;
    const s = getComputedStyle(e); if (s.visibility === "hidden" || +s.opacity === 0) continue;
    const f = rgb(s.color); if (f[3] < 0.5) continue; const b = fond(e); if (!b) continue;
    const k = (Math.max(lum(f), lum(b)) + 0.05) / (Math.min(lum(f), lum(b)) + 0.05);
    const px = parseFloat(s.fontSize), fett = +s.fontWeight >= 700;
    const schwelle = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    if (k < schwelle - 0.005) aus.add(`${e.tagName.toLowerCase()}.${String(e.className || "").split(" ")[0]} « ${e.textContent.trim().slice(0, 30)} »`);
  }
  return [...aus];
};

async function admin() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const p = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await p.waitFor({ timeout: 180000 }); await p.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}.toast,.toasts,.wtoast{display:none!important}" });
  return { ctx, page };
}
describe("druck-hell · aus dem dunklen Thema gedruckt ist so lesbar wie aus dem hellen (alle Ansichten, Administrator, 1280 px)", () => {
  it("chaque vue du menu : le sombre imprimé n'a aucun texte sous le seuil que le clair imprimé n'ait pas ; après l'impression l'écran est de nouveau sombre", async () => {
    const { ctx, page } = await admin();
    const views = await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((e) => e.dataset.view).filter(Boolean))]);
    const schlecht = [], themaNach = [];
    for (const v of views) {
      await page.emulateMedia({ media: "screen" });
      await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
      const ok = await page.evaluate((x) => { const e = document.querySelector(`[data-anker='menue-eintrag-${x}']`); if (e) e.click(); return !!e; }, v);
      if (!ok) continue;
      await page.waitForTimeout(1200);
      // référence : le clair imprimé
      await page.emulateMedia({ media: "print" }); await page.waitForTimeout(250);
      const hell = new Set(await page.evaluate(MESSEN));
      // le cas : le sombre posé à l'écran, puis l'impression (window.print() lève beforeprint avant la mise en page)
      await page.emulateMedia({ media: "screen" });
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await page.waitForTimeout(150);
      await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
      await page.emulateMedia({ media: "print" }); await page.waitForTimeout(250);
      const dunkel = await page.evaluate(MESSEN);
      await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
      await page.emulateMedia({ media: "screen" });
      themaNach.push(await page.evaluate(() => document.documentElement.dataset.theme));
      const mehr = dunkel.filter((x) => !hell.has(x));
      if (mehr.length) schlecht.push(`${v} : ${mehr.length} (${mehr.slice(0, 2).join(" ; ")})`);
    }
    await ctx.close();
    expect(views.length, "le menu de l'Administrator porte ses vues").toBeGreaterThanOrEqual(60);
    expect(schlecht, `vues imprimées depuis le sombre moins lisibles que depuis le clair : ${schlecht.length}/${views.length}`).toEqual([]);
    expect([...new Set(themaNach)], "après l'impression, l'écran est rendu au thème sombre").toEqual(["dark"]);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 1500000);

  for (const [name, ereignis] of [["focus", "window.dispatchEvent(new Event('focus'))"], ["visibilitychange", "document.dispatchEvent(new Event('visibilitychange'))"]])
    it(`afterprint NE VIENT PAS : le thème revient au sombre au premier ${name} (M3 rjmp, condition 2)`, async () => {
      const { ctx, page } = await admin();
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
      const waehrend = await page.evaluate(() => document.documentElement.dataset.theme);
      await page.evaluate(ereignis);
      const nach = await page.evaluate(() => document.documentElement.dataset.theme);
      // un afterprint tardif ensuite ne change plus rien
      await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
      const spaet = await page.evaluate(() => document.documentElement.dataset.theme);
      // un focus ordinaire, sans impression : le thème clair choisi reste clair
      await page.evaluate(() => { document.documentElement.dataset.theme = "light"; window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
      const hell = await page.evaluate(() => document.documentElement.dataset.theme);
      await ctx.close();
      expect(waehrend, "pendant l'impression : clair").toBe("light");
      expect(nach, `après ${name} sans afterprint : sombre`).toBe("dark");
      expect(spaet).toBe("dark");
      expect(hell, "un focus sans impression ne touche pas au thème").toBe("light");
    }, 300000);
});
