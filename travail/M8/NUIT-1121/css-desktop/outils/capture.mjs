#!/usr/bin/env node
// capture.mjs --view lage [--tab "Texte"] --sel ".jd-gesten" --aus dir/nom [--profil Administrator] [--pad 40] [--nth 0] [--voll 1]
// Écrit <aus>-clair.png et <aus>-sombre.png (échelle 1, recadré sur l'élément).
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = arg("basis", "http://127.0.0.1:5195"), view = arg("view"), tab = arg("tab", ""), sel = arg("sel", "main"), aus = arg("aus"), pad = +arg("pad", 24), nth = +arg("nth", 0);
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
await page.goto(B + "/?dev=dispo", { waitUntil: "domcontentloaded" });
const b = page.getByRole("button").filter({ hasText: new RegExp("^" + arg("profil", "Administrator")) }).first();
await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view); await page.waitForTimeout(1800);
if (tab) { await page.evaluate((t) => { const l = [...document.querySelectorAll("main [role=tab], main button")].find((e) => (e.innerText || "").replace(/\s+/g, " ").trim().startsWith(t) && e.getBoundingClientRect().width > 2); if (l) l.click(); }, tab); await page.waitForTimeout(1300); }
for (const k of (arg("klick", "") || "").split("||").filter(Boolean)) { await page.evaluate((k) => { const l = k.startsWith("text=") ? [...document.querySelectorAll("button")].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || "").trim() === k.slice(5)) : k.startsWith("hat=") ? [...document.querySelectorAll("main button, main summary")].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || "").includes(k.slice(4))) : [...document.querySelectorAll(k)].find((e) => e.getBoundingClientRect().width > 2); if (l) l.click(); }, k); await page.waitForTimeout(900); }
for (const [t, n] of [["light", "clair"], ["dark", "sombre"]]) {
  await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(300);
  const hat = arg("hat", ""); const el = (hat ? page.locator(sel).filter({ hasText: hat }) : page.locator(sel)).nth(nth); await el.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(200);
  const bx = await el.boundingBox(); if (!bx) { console.log("pas de boîte pour " + sel); break; }
  const clip = { x: Math.max(0, bx.x - pad), y: Math.max(0, bx.y - pad), width: Math.min(1280, bx.width + 2 * pad), height: Math.min(800, bx.height + 2 * pad) };
  clip.width = Math.min(clip.width, 1280 - clip.x); clip.height = Math.min(clip.height, 800 - clip.y);
  await page.screenshot({ path: `${aus}-${n}.png`, clip });
  console.log(`${aus}-${n}.png ${Math.round(clip.width)}×${Math.round(clip.height)}`);
}
await br.close();
