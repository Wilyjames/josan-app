// captures d'éléments seuls (aucun nom) : node lncap.mjs <avant|apres> <dossier>
import { chromium } from "playwright"; import fs from "node:fs";
const [, , nom, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const th of ["clair", "sombre"]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  if (th === "sombre") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  const zuLn = async () => { await page.goto("http://127.0.0.1:5199/?dev=dispo&welt=komm", { waitUntil: "domcontentloaded" });
    for (let n = 0; n < 480 && !(await page.locator(".side [data-view=ln]").count()); n++) { const p = page.getByText("Administrator", { exact: true }).first(); if (await p.count()) await p.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(250); }
    await page.waitForTimeout(1200); await page.addStyleTag({ content: ".wtoast,.toast{display:none!important}" }); await page.evaluate(() => document.querySelector(".side [data-view=ln]").click()); await page.waitForTimeout(1500); };
  await zuLn();
  await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => e.textContent.trim() === "Sakra-Qualität").click());
  await page.waitForSelector("[data-anker=lnb-sakra-qualitaet]"); await page.waitForTimeout(600);
  const q = page.locator("[data-anker=lnb-sakra-qualitaet] td:last-child");
  await q.nth(0).screenshot({ path: `${out}/${nom}-${th}-quote-1.png` }); await q.nth(1).screenshot({ path: `${out}/${nom}-${th}-quote-2.png` });
  await zuLn();
  await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => /Dokument öffnen/.test(e.textContent)).click());
  await page.waitForSelector(".dka-abschnitt h5"); await page.waitForTimeout(600);
  await page.locator(".dka-abschnitt h5").nth(1).screenshot({ path: `${out}/${nom}-${th}-h5.png` });
  await page.locator(".dka-sign-f small").nth(1).screenshot({ path: `${out}/${nom}-${th}-small.png` });
  await ctx.close();
}
await b.close();
