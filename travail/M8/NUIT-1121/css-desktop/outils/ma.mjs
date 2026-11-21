// ma.mjs : l'app Mitarbeiter à 1280 × 800 (thème clair : la MA-App ne pose jamais data-theme).
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const S = process.argv[2] || "/tmp"; const PORT = process.argv[3] || "5195"; const DUNKEL = process.argv[4] === "dunkel"; const WELT = process.argv[5] || "";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* rien */ } }, DUNKEL);
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR " + String(e).slice(0, 160)));
await page.goto(`http://127.0.0.1:${PORT}/?dev=ma&${WELT ? "welt=palette&mid=ma-13" : "mid=arvid-brachfeld"}`, { waitUntil: "domcontentloaded" });
const sp = page.getByText("Später einrichten", { exact: false }).first(); await sp.waitFor({ timeout: 120000 }).catch(() => {});
if (await sp.isVisible().catch(() => false)) { await sp.click(); await page.waitForTimeout(1500); }
await page.locator(".maapp").first().waitFor({ timeout: 60000 }); await page.waitForTimeout(2000);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
console.log("theme=" + await page.evaluate(() => document.documentElement.dataset.theme));
const aus = [];
const miss = async (wo, bild) => { const m = await page.evaluate(messen); console.log(`${wo.padEnd(40)} q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length} ü=${m.ueberlapp.length}`); const leer = { querscroll: 0, ausbruch: [], kontrast: [], schnitt: [], ueberlapp: [], rollkasten: [] }; aus.push(DUNKEL ? { wo, light: leer, dark: m } : { wo, light: m, dark: leer }); if (bild) await page.screenshot({ path: `${S}/ma-${DUNKEL ? "d" : "h"}${WELT}-${bild}.png` }); };
await miss("ma › start", "start");
const tabs = await page.evaluate(() => [...document.querySelectorAll("nav button, [role=tablist] button, .ma-tabbar button, .mtb button, footer button")].filter((e) => e.getBoundingClientRect().width > 2).map((e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter(Boolean));
console.log("tabs: " + JSON.stringify(tabs));
let i = 0;
for (const t of [...new Set(tabs)]) {
  const ok = await page.evaluate((t) => { const e = [...document.querySelectorAll("nav button, [role=tablist] button, .ma-tabbar button, .mtb button, footer button")].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim() === t); if (!e) return false; e.click(); return true; }, t);
  if (!ok) continue; await page.waitForTimeout(1500); await miss("ma › " + t, "t" + (i++));
  // un niveau : sous-onglets / tuiles
  const subs = await page.evaluate(() => [...document.querySelectorAll(".maapp [role=tab], .maapp .seg2 button")].filter((e) => e.getBoundingClientRect().width > 2).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 10));
  for (const u of [...new Set(subs)]) { const ok2 = await page.evaluate((u) => { const e = [...document.querySelectorAll(".maapp [role=tab], .maapp .seg2 button")].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || "").replace(/\s+/g, " ").trim() === u); if (!e) return false; e.click(); return true; }, u); if (ok2) { await page.waitForTimeout(900); await miss(`ma › ${t} › ${u}`); } }
}
fs.writeFileSync(`${S}/ma-${DUNKEL ? "dunkel" : "hell"}${WELT}.json`, JSON.stringify({ profil: "Mitarbeiter", aus }, null, 1));
await br.close();
