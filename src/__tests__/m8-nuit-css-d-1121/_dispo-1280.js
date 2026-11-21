// M8.css-desktop · nuit du 21.11.2026 — l'outil commun des bancs navigateur à 1280 × 800 (profil de la Disposition).
// vite (racine du dépôt, sans HMR) + Chromium ; ?dev=dispo, données de démonstration ; tout appel hors 127.0.0.1 est coupé et compté.
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

export async function starten() {
  const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  const basis = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await chromium.launch();
  const fremd = [];
  /** Une page ouverte sur `view` (entrée du menu), profil `profil`, thème clair ou sombre posé comme l'app (data-theme sur <html>). */
  const seite = async ({ view, profil = "Administrator", dunkel = false, klicks = [] }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
    await page.goto(basis + "/?dev=dispo");
    await page.getByRole("button").filter({ hasText: new RegExp("^" + profil) }).first().click({ timeout: 120000 });
    await page.waitForSelector(`[data-anker='menue-eintrag-${view}']`, { timeout: 120000, state: "attached" });
    await page.waitForTimeout(1500);
    await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view);
    await page.waitForTimeout(1200);
    for (const k of klicks) { await page.locator("main button, main [role=tab]").filter({ hasText: k }).first().click({ timeout: 60000 }); await page.waitForTimeout(900); }
    await page.evaluate((d) => { document.documentElement.dataset.theme = d ? "dark" : "light"; }, dunkel);
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
    await page.waitForTimeout(400);
    return page;
  };
  const schliessen = async () => { await browser.close(); await server.close(); };
  return { seite, fremd, schliessen };
}

/** Dans la page : le rapport WCAG du texte de chaque élément `sel` sur son fond plein le plus proche. */
export const kontrast = (page, sel) => page.evaluate((sel) => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  return [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => { const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
    return { text: e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", radius: s.borderTopLeftRadius, ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; });
}, sel);
