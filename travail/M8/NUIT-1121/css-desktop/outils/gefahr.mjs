#!/usr/bin/env node
// gefahr.mjs --profil X [--nur v1,v2] [--max 12] --json f.json
// Relève 2, point 2 : les FENÊTRES derrière les boutons que balayage.mjs évite (löschen, senden, freigeben, export, hochladen…).
// Monde local semé seulement (?dev=dispo, aucune session, toute requête hors 127.0.0.1 coupée). Chaque bouton reçoit UN vrai clic ;
// si une fenêtre s'ouvre on la MESURE (clair + sombre) et on la REFERME (Échap, ✕, « Abbrechen ») : jamais de confirmation.
// La page est rechargée avant chaque vue : rien de ce qu'un clic direct aurait changé ne survit.
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = arg("basis", "http://127.0.0.1:5195"), PROFIL = arg("profil", "Administrator"), NUR = (arg("nur", "") || "").split(",").filter(Boolean), MAX = +arg("max", 12);
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(B)) process.exit(2);
const GEFAHR = /lösch|entfern|senden|freigeb|export|pdf|druck|download|herunter|hochlad|upload|zurücksetz|reset|import|archiv|abschlie|sperr|kopier|teilen|excel|csv|storn|ablehn|widerruf|verwerf|🗑|📨|📤|📥|⬇|⬆/i;
const NIE = /abmelden|profil wechseln|neu laden|speicher leeren|whatsapp|demo/i;
const MODAL = ".modal-bg, .modal, .mx-sheet.on, [role=dialog], [role=alertdialog], .datei-vorschau-bg, .phc-voile, .dle-voile, .tg-fenster, .frage-bg";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, acceptDownloads: false });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
page.on("dialog", (d) => d.dismiss().catch(() => {}));
page.on("pageerror", (e) => console.log("  PAGEERROR " + String(e).slice(0, 140)));
const auf = async () => { await page.goto(`${B}/?dev=dispo`, { waitUntil: "domcontentloaded" }); const b = page.getByRole("button").filter({ hasText: new RegExp("^" + PROFIL) }).first(); await Promise.race([b.waitFor({ state: "visible", timeout: 120000 }), page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 120000, state: "attached" })]); if (await b.isVisible().catch(() => false)) await b.click(); await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(1800); await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" }); };
const offen = () => page.evaluate((M) => [...document.querySelectorAll(M)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }), MODAL);
const zu = async () => { for (let i = 0; i < 3 && await offen(); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(250); if (await offen()) { await page.evaluate(() => { const vis = (e) => e.getBoundingClientRect().width > 2; const x = [...document.querySelectorAll(".m-x, .modal-h button, [aria-label='Schließen'], [aria-label='Schliessen']")].find(vis) || [...document.querySelectorAll(".modal button, [role=dialog] button, .frage-box button")].filter(vis).find((e) => /^(abbrechen|schließen|nein|zurück)/i.test((e.innerText || "").trim())); if (x) x.click(); }); await page.waitForTimeout(300); } } return !(await offen()); };
const aus = [];
const miss = async (wo) => { const z = { wo }; for (const t of ["light", "dark"]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(250); z[t] = await page.evaluate(messen); } await page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); const n = (m) => `q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length}`; console.log(`  ${wo.slice(0, 60).padEnd(60)} clair ${n(z.light)} | sombre ${n(z.dark)}`); aus.push(z); };
await auf();
const views = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((b) => b.dataset.view));
console.log(`${PROFIL} : ${views.length} vues`);
const geh = async (v) => { const ok = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (b) b.click(); return !!b; }, v).catch(() => false); await page.waitForTimeout(1300); return ok; };
const liste = () => page.evaluate(() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }; const m = new Map(); for (const e of document.querySelectorAll(".content button, .content a.btn")) { if (!vis(e) || e.disabled) continue; const t = ((e.innerText || "") + " " + (e.getAttribute("aria-label") || "") + " " + (e.title || "")).replace(/\s+/g, " ").trim().slice(0, 60); const k = t.replace(/\d+/g, "#"); if (!m.has(k)) m.set(k, t); } return [...m.entries()]; });
for (const v of views) {
  if (NUR.length && !NUR.includes(v)) continue;
  await auf(); if (!(await geh(v))) continue;
  const kn = (await liste()).filter(([k]) => GEFAHR.test(k) && !NIE.test(k)).slice(0, MAX);
  if (!kn.length) continue;
  console.log(`${v} : ${kn.length} bouton(s)`);
  for (const [k, t] of kn) {
    const hit = await page.evaluate((k) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }; const e = [...document.querySelectorAll(".content button, .content a.btn")].filter(vis).find((e) => ((e.innerText || "") + " " + (e.getAttribute("aria-label") || "") + " " + (e.title || "")).replace(/\s+/g, " ").trim().slice(0, 60).replace(/\d+/g, "#") === k && !e.disabled); if (!e) return false; e.scrollIntoView({ block: "center" }); e.setAttribute("data-m8", "1"); return true; }, k).catch(() => false);
    if (!hit) continue;
    await page.locator("[data-m8='1']").first().click({ timeout: 3000 }).catch(() => {});
    await page.evaluate(() => document.querySelectorAll("[data-m8]").forEach((e) => e.removeAttribute("data-m8"))).catch(() => {});
    await page.waitForTimeout(700);
    if (await offen()) { await miss(`${v} › [${t}]`); if (!(await zu())) { console.log("   (fenêtre restée ouverte : " + t + ")"); await auf(); await geh(v); } }
    const da = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); return !!b && b.classList.contains("on"); }, v).catch(() => false);
    if (!da) { await auf(); await geh(v); }
  }
}
await br.close();
if (arg("json", "")) fs.writeFileSync(arg("json"), JSON.stringify({ profil: PROFIL, aus }, null, 1));
