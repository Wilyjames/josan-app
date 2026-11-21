// jw.mjs <view> <texte du bouton jw> [tab] : ouvre une liste JosanWahl dont le bouton est en bas de la fenêtre, vrai clic souris, mesure la feuille.
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const [view, text, tab = "", klick = ""] = process.argv.slice(2);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5195/?dev=dispo", { waitUntil: "domcontentloaded" });
const b = page.getByRole("button").filter({ hasText: /^Administrator/ }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2500);
await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view); await page.waitForTimeout(1800);
for (const t of [tab, klick].filter(Boolean)) { await page.evaluate((t) => { const l = [...document.querySelectorAll("main [role=tab], main button")].find((e) => (e.innerText || "").replace(/\s+/g, " ").trim().startsWith(t) && e.getBoundingClientRect().width > 2); if (l) l.click(); }, t); await page.waitForTimeout(1300); }
const kn = page.locator("main .jw-knopf").filter({ hasText: text }).first();
for (const ziel of [770, 400]) {
  await kn.evaluate((e, ziel) => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.bottom - ziel); }, ziel); await page.waitForTimeout(300);
  const r0 = await kn.boundingBox(); await page.mouse.click(r0.x + r0.width / 2, r0.y + r0.height / 2); await page.waitForTimeout(500);
  console.log(`bouton bas=${Math.round(r0.y + r0.height)} → ` + JSON.stringify(await page.evaluate(() => { const bl = [...document.querySelectorAll(".jw-blatt")].find((e) => e.getBoundingClientRect().height > 2); if (!bl) return "pas de feuille"; const r = bl.getBoundingClientRect(), s = getComputedStyle(bl); const z = [...bl.querySelectorAll(".jw-zeile")]; const l = z[z.length - 1].getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), pos: s.position, maxH: s.maxHeight, ovY: s.overflowY, scrollH: bl.scrollHeight, clientH: bl.clientHeight, zeilen: z.length, letzteUnten: Math.round(l.bottom), vh: innerHeight }; })));
  await page.keyboard.press("Escape"); await page.waitForTimeout(300);
}
await br.close();
