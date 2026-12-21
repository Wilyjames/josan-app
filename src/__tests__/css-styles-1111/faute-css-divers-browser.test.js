// ============================================================
//  11.11.2026 · M3.css-divers — wagon W4-divers (balayage CSS m3/css-balayage-1111).
//  Banc NAVIGATEUR (Chromium + vite, monde local ?dev=dispo&welt=komm ; aucun réseau hors 127.0.0.1).
//  BANC .rouge de la FAUTE « css-divers » (fichiers du compte A : src/styles.js, src/styles/maPremium.js,
//  src/styles/refonte/kommunikation.js) — patch : m3-css-divers/FAUTE-css-divers.patch (remplacements seuls).
//  12.11.2026 · M3.chef-css, jeton styles.js (A, 06:00Z) : le patch est POSÉ sur m3/css-styles-1111.
//  Rouge sur la prod @8ccb1e3112, vert sur la branche. WebSocket coupés hors 127.0.0.1 (alerte A 06:04Z).
//  Contraste : WCAG 2.x, couleur composée avec l'opacité de l'élément et de ses parents, sur le
//  premier fond opaque (ou semi-opaque composé) en remontant. Débordement : scrollWidth > clientWidth.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung" };
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

async function schirm(profil, view, breite, theme) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 500 ? 780 : 900 }, reducedMotion: "reduce" });
  if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
  await ctx.routeWebSocket(/.*/, (ws) => { let h = ""; try { h = new URL(ws.url()).hostname; } catch { /* */ } if (h === "127.0.0.1") ws.connectToServer(); else { fremd.push("ws:" + ws.url()); ws.close(); } });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
  await page.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view);
  await page.waitForTimeout(1800);
  await page.evaluate(() => {
    const parse = (s) => { const n = (s.match(/[\d.]+/g) || []).map(Number);
      if (s.startsWith("color(")) return { r: n[0] * 255, g: n[1] * 255, b: n[2] * 255, a: n.length > 3 ? n[3] : 1 };
      return { r: n[0], g: n[1], b: n[2], a: n.length > 3 ? n[3] : 1 }; };
    const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
    const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const fond = (el) => { const schichten = []; for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.a > 0) { schichten.push(c); if (c.a >= 1) break; } }
      let f = { r: 255, g: 255, b: 255, a: 1 }; for (let i = schichten.length - 1; i >= 0; i--) f = ueber(schichten[i], f); return f; };
    window.__kontrast = (el) => { let op = 1; for (let n = el; n; n = n.parentElement) op *= Number(getComputedStyle(n).opacity);
      const bg = fond(el); const fg = parse(getComputedStyle(el).color); fg.a *= op; const t = ueber(fg, bg);
      const [a, b] = [lum(t), lum(bg)].sort((x, y) => y - x); return Math.round(((a + 0.05) / (b + 0.05)) * 100) / 100; };
    window.__ueber = (el) => el.scrollWidth - el.clientWidth;
  });
  return page;
}
const min = (xs) => xs.length ? Math.min(...xs) : null;
const max = (xs) => xs.length ? Math.max(...xs) : null;


describe("FAUTE css-divers · contrastes (wa, finanzen)", () => {
  for (const theme of ["hell", "dunkel"]) {
    it(`wa (${theme}) : l'état « offen » d'un jour ≥ 4,5:1 (avant 2,76 clair / 3,70 sombre)`, async () => {
      const page = await schirm("dispo", "wa", 768, theme);
      //  20.11 : depuis f886462110 (noms fictifs du monde de démo), la liste triée par nom ouvre sur la
      //  personne « confirmée avant le changement du plan » : 8 jours bestätigt + 1 jour st-geaendert,
      //  aucun st-offen. On prend donc, dans l'ordre de la liste, la première personne qui porte un jour
      //  « offen » ; la mesure et le seuil ne changent pas.
      const k = await page.evaluate(async () => {
        const lesen = () => [...document.querySelectorAll(".wax-tagst.st-offen")].map(window.__kontrast);
        let k = lesen();
        for (const row of document.querySelectorAll(".wax-list .wax-row")) {
          if (k.length) break;
          row.click(); await new Promise((r) => setTimeout(r, 400)); k = lesen();
        }
        return k;
      });
      expect(k.length, "jours « offen »").toBeGreaterThan(0);
      expect(min(k), "pire contraste de .wax-tagst.st-offen").toBeGreaterThanOrEqual(4.5);
      await page.context().close();
    }, 240000);
  }
  it("finanzen (sombre, 1440 px) : la croix × d'une puce ambre ≥ 4,5:1 (avant 1,86)", async () => {
    const page = await schirm("admin", "finanzen", 1440, "dunkel");
    const k = await page.evaluate(() => [...document.querySelectorAll(".bst-r .wchip .edp-del")].map(window.__kontrast));
    expect(k.length, "croix des puces").toBeGreaterThan(0);
    expect(min(k), "pire contraste de .edp-del").toBeGreaterThanOrEqual(4.5);
    await page.context().close();
  }, 240000);
});

describe("FAUTE css-divers · débordements (Kpi à 768 px)", () => {
  for (const view of ["finanzen", "verlauf"]) {
    it(`${view} : le chiffre d'une Kpi tient dans sa tuile à 768 px (avant « 9.700,00 € » +8 px, « unbekannt » +3 px)`, async () => {
      const page = await schirm("admin", view, 768, "hell");
      const de = await page.evaluate(() => [...document.querySelectorAll(".kpi .kpi-row .kv")].map(window.__ueber));
      expect(de.length, "Kpi").toBeGreaterThan(0);
      expect(max(de), "pire débordement d'un .kv (px)").toBeLessThanOrEqual(0);
      await page.context().close();
    }, 240000);
  }
});

describe("FAUTE css-divers · var() jamais définies", () => {
  const lire = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
  it("styles.js ne lit plus --slate, --t-basis ni --line-soft ; maPremium.js ne lit plus --st-err", () => {
    const s = lire("src/styles.js"), m = lire("src/styles/maPremium.js");
    for (const v of ["--slate", "--t-basis", "--line-soft"]) {
      expect(s.includes(`var(${v})`), `styles.js : var(${v}) (jamais définie)`).toBe(false);
      expect(new RegExp(`${v}\\s*:`).test(s), `${v} n'est définie nulle part`).toBe(false);
    }
    expect(m.includes("var(--st-err)"), "maPremium.js : var(--st-err) (jamais définie)").toBe(false);
    for (const v of ["--tx-muted", "--t-text", "--linie-weich", "--st-gefahr"]) expect(new RegExp(`${v}:`).test(s), `${v} définie dans styles.js`).toBe(true);
  });
});
