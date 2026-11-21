// attend l'état « Noch keine Akte » puis capture le VRAI bouton dans la même page (1280 puis 390, sombre puis clair) : node ckl6.mjs <nom> <dossier>
import { chromium } from "playwright"; import fs from "node:fs";
const [, , nom, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const MESS = () => { const e = document.querySelector("[data-anker='checkliste.akte-anlegen']"); if (!e || !(e.getBoundingClientRect().width > 0)) return null;
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const s = getComputedStyle(e), f = rgb(s.color), g = rgb(s.backgroundColor); e.scrollIntoView({ block: "center" });
  return { thema: document.documentElement.dataset.theme, farbe: s.color, fond: s.backgroundColor, ratio: Math.round(((Math.max(lum(f), lum(g)) + 0.05) / (Math.min(lum(f), lum(g)) + 0.05)) * 100) / 100 }; };
for (let essai = 1; essai <= 40; essai++) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage(); const fremd = [];
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.hostname); return r.abort(); });
  await page.goto("http://127.0.0.1:5199/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded" });
  for (let n = 0; n < 480 && !(await page.locator(".side [data-view=postfach]").count()); n++) { const p = page.getByText("Administrator", { exact: true }).first(); if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
  await page.waitForTimeout(1000); await page.evaluate(() => document.querySelector(".side [data-view=postfach]").click()); await page.waitForSelector("[data-anker='bau-postfach.checkliste']", { state: "attached", timeout: 60000 }); await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelector("[data-anker='bau-postfach.checkliste']").click()); await page.waitForSelector(".ckl", { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(1500);
  if (await page.evaluate(MESS)) {
    for (const th of ["dark", "light"]) for (const w of [1280, 390]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, th); await page.setViewportSize({ width: w, height: 900 }); await page.waitForTimeout(700);
      const m = await page.evaluate(MESS); if (!m) { console.log(nom, w, th, "bouton disparu"); continue; } await page.waitForTimeout(300);
      await page.screenshot({ path: `${out}/${nom}-${th === "dark" ? "sombre" : "clair"}-${w}.png` }); await page.locator("[data-anker='checkliste.akte-anlegen']").screenshot({ path: `${out}/${nom}-${th === "dark" ? "sombre" : "clair"}-${w}-bouton.png` });
      console.log(nom, w, th, new Date().toISOString(), "essai", essai, JSON.stringify(m), "fremd", fremd.length); }
    await ctx.close(); break; }
  console.log(new Date().toISOString(), "essai", essai, "absent"); await ctx.close(); await new Promise((r) => setTimeout(r, 20000));
}
await b.close();
