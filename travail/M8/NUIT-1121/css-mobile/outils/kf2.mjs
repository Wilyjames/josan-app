import { chromium } from "playwright";
const b = await chromium.launch();
const SEL = [".kf-vt", ".kf-vh", ".kf-bew-b.pos", ".kf-frei", ".kf-pruef-h"];
const MESS = (sels) => {
  const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return "grad"; const c = rgb(s.backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  const out = {};
  for (const sel of sels) { const seen = new Set(); out[sel] = [];
    for (const e of document.querySelectorAll(sel)) { if (!(e.getBoundingClientRect().width > 0)) continue; const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), bg = fond(e); if (bg === "grad") { out[sel].push("grad"); continue; } const a = lum(f), c = lum(bg); const r = Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100; const k = s.color + "/" + bg.join(",") + " " + r + " " + s.fontSize + "/" + s.fontWeight; if (!seen.has(k)) { seen.add(k); out[sel].push(k); } } }
  return out;
};
for (const w of [390, 1280]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 }, isMobile: w < 600, hasTouch: w < 600, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto("http://127.0.0.1:5199/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded" });
  await page.getByText("Administrator", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector(`.side [data-view="fuel"]`).click()); await page.waitForTimeout(1800);
  const anker = await page.evaluate(() => [...document.querySelectorAll("[role=tab][data-anker^='kraftstoff.reiter-']")].map((e) => e.dataset.anker));
  if (w === 390) console.log(anker.join(" "));
  for (const tab of ["B","ZUORD"]) { if (tab==="B") { await page.evaluate(() => document.querySelector("[data-anker='kraftstoff.reiter-belege']").click()); } else
    await page.evaluate(() => [...document.querySelectorAll(".kf-lt button")].find((e) => /^🛠/.test(e.textContent.trim())).click()); await page.waitForTimeout(1200);
    for (const th of ["light", "dark"]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, th); await page.waitForTimeout(250);
      const m = await page.evaluate(MESS, SEL); const f = Object.fromEntries(Object.entries(m).filter(([, v]) => v.length)); if (Object.keys(f).length) console.log(w, tab, th, JSON.stringify(f)); }
    await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  }
  await ctx.close();
}
await b.close();
