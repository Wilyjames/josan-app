// cadre.mjs <dir> : le cadre à 1280 × 800 — choix du profil, barre du haut (chaque bouton), barre latérale, recherche, cloche.
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const S = process.argv[2] || "/tmp";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("PAGEERROR " + String(e).slice(0, 160)));
await page.goto("http://127.0.0.1:5195/?dev=dispo", { waitUntil: "domcontentloaded" });
const b = page.getByRole("button").filter({ hasText: /^Administrator/ }).first(); await b.waitFor({ state: "visible", timeout: 120000 });
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
const aus = [];
const miss = async (wo) => { const z = { wo }; for (const t of ["light", "dark"]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(250); z[t] = await page.evaluate(messen); } await page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); const n = (m) => `q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length} ü=${m.ueberlapp.length}`; console.log(`${wo.padEnd(44)} clair ${n(z.light)} | sombre ${n(z.dark)}`); aus.push(z); };
await miss("cadre › Profil wählen");
await b.click(); await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-plan']").click()); await page.waitForTimeout(1500);
const kopf = await page.evaluate(() => { const c = document.querySelector(".content"); return [...document.querySelectorAll("main button, .side button")].filter((e) => !c.contains(e) && e.getBoundingClientRect().width > 2 && !e.dataset.view).map((e, i) => { e.dataset.m8 = "k" + i; return [e.dataset.m8, (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim().slice(0, 30)]; }); });
console.log("boutons du cadre : " + kopf.length);
for (const [id, t] of kopf) {
  if (/abmelden|profil wechseln|sperr|link kopieren|ansicht|nach nutzung|suchen|tutorial/i.test(t) || /^[A-ZÄÖÜ]{2} /.test(t)) continue;
  const ok = await page.evaluate((id) => { const e = document.querySelector(`[data-m8='${id}']`); if (!e || e.getBoundingClientRect().width < 2) return false; e.click(); return true; }, id);
  if (!ok) continue; await page.waitForTimeout(700);
  await miss(`cadre › [${t || id}]`);
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  await page.evaluate((id) => { const e = document.querySelector(`[data-m8='${id}']`); const offen = document.querySelector(".nbell-pop, .modal-bg, [role=dialog], .jd-panel, .suche-bg"); if (offen && e && offen.getBoundingClientRect().width > 2) e.click(); }, id); await page.waitForTimeout(300);
  const da = await page.evaluate(() => !!document.querySelector("[data-anker='menue-eintrag-plan']"));
  if (!da) { console.log("  (sorti de l'app après " + t + ")"); break; }
}
fs.writeFileSync(`${S}/cadre.json`, JSON.stringify({ profil: "Administrator", aus }, null, 1));
await br.close();
