// ============================================================
//  Z1 · concept #253 (14.12.2026) — relevés « Konto ohne Personalakte » : Mein Regelkreis (Administrator, Verwaltung),
//  clé AN et AUS, 390 et 1440, clair et sombre. Scène : src/modules/verwaltung/__tests__/browser/konto-ohne-akte-1214.html
//  (données INVENTÉES, aucun réseau). Sortie : docs/releves/konto-ohne-akte-1214/ + mesures.txt.
//  node scripts/konto-akte-1214/captures.mjs
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";
import { chromium } from "playwright";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const AUS = path.join(WURZEL, "docs/releves/konto-ohne-akte-1214");
const SEITE = "/src/modules/verwaltung/__tests__/browser/konto-ohne-akte-1214.html";
fs.mkdirSync(AUS, { recursive: true });
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const mesures = [];
try {
  for (const p of ["master", "verwaltung"]) for (const an of [1, 0]) for (const breite of [390, 1440]) for (const dunkel of [0, 1]) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}${SEITE}?p=${p}&an=${an}&dark=${dunkel}`);
    await page.waitForSelector("text=Personalakte", { timeout: 60000 }).catch(() => {});
    await page.addStyleTag({ content: ".app-bg::after{display:none!important}" });
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => ({ breite: document.documentElement.scrollWidth, fenster: window.innerWidth, text: document.body.innerText }));
    const name = `${p}-${an ? "an" : "aus"}-${breite}-${dunkel ? "dunkel" : "hell"}`;
    const zeile = (m.text.split("\n").find((l) => /Personalakte|Stammdaten vollständig/.test(l)) || "").slice(0, 90);
    mesures.push(`${name}\tscrollWidth=${m.breite}\tfenster=${m.fenster}\tfehler=${fehler.length}${fehler.length ? " " + fehler.slice(0, 2).join(" | ").slice(0, 200) : ""}\tziel="${zeile}"`);
    await page.screenshot({ path: path.join(AUS, name + ".png"), fullPage: true });
    await ctx.close();
  }
} finally {
  fs.writeFileSync(path.join(AUS, "mesures.txt"), mesures.join("\n") + "\n");
  await browser.close(); await server.close();
}
console.log(mesures.join("\n"));
