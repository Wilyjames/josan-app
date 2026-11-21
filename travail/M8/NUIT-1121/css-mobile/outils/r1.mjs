// LNW › Rechnungen à 390 px : état « Einsatzzeitraum lt. Rechnung ». node r1.mjs <dossier> <nom> [dunkel]
import { chromium } from "playwright"; import fs from "node:fs";
const [out, nom, theme, welt] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
await page.goto(`http://127.0.0.1:5199/?dev=dispo&welt=${welt || "komm"}`, { waitUntil: "domcontentloaded" });
for (let n = 0; n < 480 && !(await page.locator(".side [data-view=ln]").count()); n++) { const p = page.getByText("Administrator", { exact: true }).first(); if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
await page.waitForTimeout(1200); await page.addStyleTag({ content: ".wtoast,.toast{display:none!important}" }); await page.evaluate(() => document.querySelector(".side [data-view=ln]").click()); await page.waitForTimeout(1500);
console.log(JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.textContent.trim().slice(0, 30)).slice(0, 60))));
const re = await page.evaluate(() => { const e = [...document.querySelectorAll("button")].find((x) => /^(🧾\s*)?Rechnung/.test(x.textContent.trim())); if (e) { e.click(); return e.textContent.trim(); } return null; });
console.log("onglet:", re); await page.waitForTimeout(1500);
await page.evaluate(() => [...document.querySelectorAll("button.btn-mini")].find((e) => /Leistungszeitraum/.test(e.textContent)).click()); await page.waitForTimeout(800);
const dump = () => page.evaluate(() => { const p = [...document.querySelectorAll(".ln-panel")].find((e) => /Rechnung aus dem Ausgang/.test(e.textContent)); return p ? { html: p.innerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "").slice(0, 1500), z: [...p.querySelectorAll(".fns")].map((e) => ({ t: e.textContent.trim().slice(0, 90), c: getComputedStyle(e).color, st: e.getAttribute("style") })) } : null; });
const z = page.locator(".ln-panel .fns", { hasText: "Einsatzzeitraum lt. Rechnung" }).first(); await z.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
const png = (await z.screenshot({ path: `${out}/${nom}-zeile.png` })).toString("base64");
await page.locator(".ln-panel", { hasText: "Rechnung aus dem Ausgang" }).first().screenshot({ path: `${out}/${nom}-panel.png` });
const m = await page.evaluate(async (b64) => { const e = [...document.querySelectorAll(".ln-panel .fns")].find((x) => /Einsatzzeitraum lt\. Rechnung/.test(x.textContent));
  const img = await createImageBitmap(await (await fetch("data:image/png;base64," + b64)).blob()); const c = new OffscreenCanvas(img.width, img.height); const g = c.getContext("2d"); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data; const h = new Map(); for (let i = 0; i < d.length; i += 4) { const k = d[i] + "," + d[i + 1] + "," + d[i + 2]; h.set(k, (h.get(k) || 0) + 1); }
  const fond = [...h.entries()].sort((x, y) => y[1] - x[1])[0][0].split(",").map(Number);
  const lum = ([r, gg, bb]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(bb); };
  const k = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };
  const rgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number); const cs = getComputedStyle(e); const bEl = e.querySelector("b");
  return { theme: document.documentElement.getAttribute("data-theme"), texte: cs.color, gras: getComputedStyle(bEl).color, fond, fs: cs.fontSize, fw: cs.fontWeight, fwB: getComputedStyle(bEl).fontWeight, ratio: k(rgb(cs.color), fond), ratioB: k(rgb(getComputedStyle(bEl).color), fond), large: Math.round(e.getBoundingClientRect().width), sw: e.scrollWidth, cw: e.clientWidth }; }, png);
console.log(JSON.stringify(m));
await b.close();
