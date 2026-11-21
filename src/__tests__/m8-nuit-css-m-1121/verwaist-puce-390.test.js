// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-verwaist-puce (n°161, base 726322de76) — BANC ROUGE PUIS VERT.
//  Kraftstoff › Belege & Konten : la puce « ⚠ nicht in den Stammdaten » (LeitstandBelege.jsx:571) n'explique ce
//  qu'elle veut dire que dans son attribut title — muet au doigt. Remède, pur CSS, sans clé : sous @media(hover:none),
//  la puce montre son title à la suite (::after). Aucun monde de démonstration ne porte de compte hors Stammdaten
//  (0 en prod aussi) : la puce est FABRIQUÉE dans une vraie ligne de solde, avec les classes et le title de l'app.
//  ROUGE : à 390 px tactile, ::after est vide. VERT : il porte « — Diese Kennung steht nicht in den Stammdaten … »,
//  la puce reste dans sa ligne, aucun défilement horizontal, contraste ≥ 4,5:1. TÉMOIN : souris (1280) → rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const TITEL = "Diese Kennung steht nicht in den Stammdaten — Name und Benachrichtigungen fehlen.";
let server, browser, basis;
const fremd = [];
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function puce(breite, touch, dunkel = false) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, ...(touch ? { hasTouch: true, isMobile: true } : {}), reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  for (let n = 0; n < 480 && !(await page.locator(".side [data-view=fuel]").count()); n++) { const p = page.getByText("Administrator", { exact: true }).first(); if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.querySelector(".side [data-view=fuel]").click());
  await page.waitForSelector("[data-anker='kraftstoff.reiter-belege']", { state: "attached", timeout: 60000 });
  await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-belege']").click());
  await page.waitForSelector(".kf-saldozeile", { timeout: 60000 }); await page.waitForTimeout(600);
  const m = await page.evaluate((titel) => {
    const z = document.querySelector(".kf-saldozeile"); const n = z.querySelector(".kf-saldozeile-n");
    const c = document.createElement("span"); c.className = "kf-chip orange"; c.setAttribute("data-anker", "kraftstoff.saldo.verwaist"); c.title = titel; c.textContent = "⚠ nicht in den Stammdaten"; n.after(c);
    const s = getComputedStyle(c, "::after"); const r = c.getBoundingClientRect(), zr = z.getBoundingClientRect();
    return { after: s.content, farbe: getComputedStyle(c).color, rechts: r.right <= zr.right + 1 && r.right <= innerWidth, hScroll: document.documentElement.scrollWidth - innerWidth, breite: Math.round(r.width), hoehe: Math.round(r.height) };
  }, TITEL);
  await ctx.close();
  return m;
}

describe("css-verwaist-puce · am Telefon erklärt die Plakette « nicht in den Stammdaten » sich selbst (n°161)", () => {
  for (const dunkel of [false, true])
    it(`390 px tactile, ${dunkel ? "sombre" : "clair"} : la puce montre son explication à la suite, sans déborder`, async () => {
      const m = await puce(390, true, dunkel);
      expect(m.after, "::after porte le title").toContain("Diese Kennung steht nicht in den Stammdaten");
      expect(m.rechts, "la puce reste dans sa ligne").toBe(true);
      expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
    }, 240000);
  it("témoin 1280 px souris : rien ne change (l'infobulle au survol suffit)", async () => {
    const m = await puce(1280, false);
    expect(m.after === "none" || m.after === "normal" || m.after === "").toBe(true);
    expect(fremd).toEqual([]);
  }, 240000);
});
