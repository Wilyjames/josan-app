// ============================================================
//  HOTFIX 13.11 · CRÉDIT DE L'ÉCRAN DE CONNEXION — BANC DE RENDU (navigateur). Joué par M2.nav37 / M2.nav37b
//  SEULEMENT : vitest, arbre gardé (@6dfaaf9adb), env -u des VITE_SUPABASE_*, sous le lanceur-piège v2.
//  Serveur vite local, AUCUNE session : l'écran de connexion (AuthGate). Toute requête hors 127.0.0.1 est
//  REFUSÉE (route.abort) et notée ; le banc rend la liste (« fremd ») sans la juger : le piège compte.
//  À 360, 390 et 1440, thème clair et sombre demandé (l'écran a son propre fond nuit ; le thème est noté) :
//   ① le panneau (le formulaire) tient dans la largeur : bord gauche ≥ 0, bord droit ≤ largeur ;
//   ② rien ne déborde, ni la page ni la racine .jg-root (qui CACHE son débordement : un enfant centré
//      plus large qu'elle y est coupé À GAUCHE sans barre — le défaut de la capture du propriétaire) ;
//   ③ le crédit tient dans la largeur, le nom n'est pas coupé (une seule boîte de ligne) ;
//   ④ diagnostic : les éléments du bloc .jg-wrap qui sortent de la fenêtre sont nommés dans le message ;
//      ceux de la racine hors de .jg-wrap aussi (wurzelAussen, dans le message de ②) — la lueur animée y était.
//  Captures : si RENDU_DIR est posé, anmeldung-<breite>-<thème>.png (pleine fenêtre).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DIR = process.env.RENDU_DIR || "";
let server, browser, basis;
const fremd = new Set();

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
  console.log("ANMELDUNG-FREMD", JSON.stringify([...fremd]));
});

async function messen(breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* refusé */ } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.add(u.hostname); return r.abort(); });
  try {
    await page.goto(basis + "/");
    await page.waitForSelector(".jg-wrap form", { timeout: 180000 });
    await page.waitForTimeout(800);
    if (DIR) await page.screenshot({ path: path.join(DIR, `anmeldung-${breite}-${theme}.png`) });
    return await page.evaluate((w) => {
      const r = (e) => { const b = e.getBoundingClientRect(); return { l: Math.round(b.left * 10) / 10, r: Math.round(b.right * 10) / 10, w: Math.round(b.width), h: Math.round(b.height) }; };
      const root = document.querySelector(".jg-root"), wrap = document.querySelector(".jg-wrap"), form = wrap.querySelector("form");
      const credit = document.querySelector(".jg-desktop-credit"), name = credit ? credit.querySelector("span") : null;
      const aussen = [...wrap.querySelectorAll("*")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < -0.5 || b.right > w + 0.5); })
        .slice(0, 8).map((e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ").join(".") : ""} [${r(e).l}, ${r(e).r}]`);
      const wurzelAussen = root ? [...root.children].filter((e) => e !== wrap).filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && (b.left < -0.5 || b.right > w + 0.5); })
        .map((e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ").join(".") : ""} [${r(e).l}, ${r(e).r}]`) : [];
      return { sw: document.documentElement.scrollWidth, root: root ? { sw: root.scrollWidth, cw: root.clientWidth } : null, wurzelAussen,
        form: r(form), credit: credit ? { ...r(credit), sw: credit.scrollWidth, cw: credit.clientWidth } : null,
        nameZeilen: name ? name.getClientRects().length : 0, thema: document.documentElement.getAttribute("data-theme") || "", aussen };
    }, breite);
  } finally { await ctx.close(); }
}

describe("hotfix crédit 13.11 — l'écran de connexion tient dans sa largeur", () => {
  for (const breite of [360, 390, 1440]) for (const theme of ["hell", "dunkel"]) {
    it(`${breite} ${theme}`, async () => {
      const m = await messen(breite, theme);
      const info = JSON.stringify(m);
      console.log("ANMELDUNG", breite, theme, info);
      expect(m.form.l, "① panneau coupé à gauche : " + info).toBeGreaterThanOrEqual(0);
      expect(m.form.r, "① panneau coupé à droite : " + info).toBeLessThanOrEqual(breite);
      expect(m.sw, "② la page déborde : " + info).toBeLessThanOrEqual(breite);
      if (m.root) expect(m.root.sw, "② .jg-root cache un débordement (coupe sans barre) : " + info).toBeLessThanOrEqual(m.root.cw);
      expect(m.credit, "③ crédit présent").not.toBeNull();
      expect(m.credit.l, "③ crédit : " + info).toBeGreaterThanOrEqual(0);
      expect(m.credit.r, "③ crédit : " + info).toBeLessThanOrEqual(breite);
      expect(m.credit.sw, "③ crédit coupé : " + info).toBeLessThanOrEqual(m.credit.cw);
      expect(m.nameZeilen, "③ le nom tient sur une ligne : " + info).toBe(1);
      expect(m.aussen, "④ éléments hors de la fenêtre").toEqual([]);
    }, 240000);
  }
});
