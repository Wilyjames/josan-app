// puce « ⚠ nicht in den Stammdaten » (Kraftstoff › Belege & Konten), 390 px : contraste et coupure. node p1.mjs <dossier> <nom> [dunkel]
import { chromium } from "playwright";
const [out, nom, theme] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto("http://127.0.0.1:5199/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded" });
for (let n = 0; n < 480 && !(await page.locator(".side [data-view=fuel]").count()); n++) { const p = page.getByText("Administrator", { exact: true }).first(); if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
await page.waitForTimeout(1200); await page.addStyleTag({ content: ".wtoast,.toast{display:none!important}" });
await page.evaluate(() => document.querySelector(".side [data-view=fuel]").click()); await page.waitForSelector("[data-anker='kraftstoff.reiter-belege']", { state: "attached", timeout: 60000 });
await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-belege']").click()); await page.waitForSelector(".kf-saldozeile", { timeout: 60000 }); await page.waitForTimeout(800);
await page.evaluate(() => { for (const z of [...document.querySelectorAll(".kf-saldozeile")].slice(0, 3)) { const n = z.querySelector(".kf-saldozeile-n"); const c = document.createElement("span"); c.className = "kf-chip orange"; c.setAttribute("data-anker", "kraftstoff.saldo.verwaist"); c.textContent = "⚠ nicht in den Stammdaten"; n.after(c); } });
const n = await page.locator("[data-anker='kraftstoff.saldo.verwaist']").count(); console.log("puces:", n); if (!n) { await b.close(); process.exit(0); }
const chip = page.locator("[data-anker='kraftstoff.saldo.verwaist']").first(); await chip.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
const m = await page.evaluate(() => { const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, bb]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb); };
  const fondUnter = (e) => { for (let x = e.parentElement; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
  return [...document.querySelectorAll("[data-anker='kraftstoff.saldo.verwaist']")].map((e) => { const s = getComputedStyle(e); const t = rgb(s.color); const bg = rgb(s.backgroundColor); const u = fondUnter(e);
    const fond = bg.slice(0, 3).map((v, i) => Math.round(v * bg[3] + u[i] * (1 - bg[3]))); const r = e.getBoundingClientRect(); const z = e.closest(".kf-saldozeile").getBoundingClientRect();
    const k = (Math.max(lum(t), lum(fond)) + 0.05) / (Math.min(lum(t), lum(fond)) + 0.05);
    return { theme: document.documentElement.getAttribute("data-theme"), text: e.textContent.trim(), farbe: s.color, fond: "rgb(" + fond.join(",") + ")", ratio: Math.round(k * 100) / 100, fs: s.fontSize, box: [Math.round(r.width), Math.round(r.height)], coupe: e.scrollWidth > e.clientWidth + 1 || r.right > z.right + 1 || r.right > innerWidth, hScroll: document.documentElement.scrollWidth - innerWidth }; }); });
console.log(JSON.stringify(m)); await chip.locator("xpath=..").screenshot({ path: `${out}/${nom}.png` });
await b.close();
