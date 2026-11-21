// feuille de la Schicht MA à 390 px : tuiles .mx-num. node k1.mjs <dossier> <nom> [dunkel] [largeur]
import { chromium } from "playwright"; import fs from "node:fs";
const [out, nom, theme, larg] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const W = Number(larg || 390);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: W < 700, hasTouch: W < 700, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block", colorScheme: theme === "dunkel" ? "dark" : "light" });
if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto("http://127.0.0.1:5199/?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" });
await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 180000 }); await page.waitForTimeout(900);

await page.locator("[data-anker=ma-tab-plan]").first().click(); await page.getByRole("button", { name: "Vorherige Woche" }).click({ timeout: 60000 });
await page.waitForSelector(".mx-sc-tp", { timeout: 60000 }); await page.waitForTimeout(700);
await page.locator(".mx-sc-tp").first().click(); await page.waitForSelector(".mx-nums", { timeout: 30000 }); await page.waitForTimeout(900);
if (process.env.ESSAI) await page.addStyleTag({ content: process.env.ESSAI }); await page.waitForTimeout(300);
const m = await page.evaluate(() => { const n = document.querySelector(".mx-nums"); n.scrollIntoView({ block: "center" });
  return { theme: document.documentElement.getAttribute("data-theme"), nums: Math.round(n.getBoundingClientRect().width), cols: getComputedStyle(n).gridTemplateColumns,
    t: [...n.querySelectorAll(".mx-num")].map((e) => { const bb = e.querySelector("b"); const r = document.createRange(); r.selectNodeContents(bb); const c = e.querySelector(".mx-cpy");
      return { lab: e.querySelector("small").textContent, v: bb.textContent, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height), cw: bb.clientWidth, sw: bb.scrollWidth, texte: Math.round(r.getBoundingClientRect().width * 10) / 10, fs: getComputedStyle(bb).fontSize, cpy: c ? [Math.round(c.getBoundingClientRect().width), Math.round(c.getBoundingClientRect().height)] : null }; }),
    hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
console.log(JSON.stringify(m)); await page.waitForTimeout(400); await page.screenshot({ path: `${out}/${nom}.png` });
await b.close();
