#!/usr/bin/env node
// tief3.mjs --nur v1,v2 [--profil X] [--max1 20] [--max2 8] --json f.json
// Relève 2, 3e niveau : pour chaque vue, UN vrai clic sur un bouton sûr (niveau 2) ; s'il ouvre quelque chose (fenêtre ou
// panneau), UN vrai clic sur chaque bouton sûr de ce qui s'est ouvert (niveau 3) et mesure (clair + sombre) de ce qui s'ouvre alors.
// Jamais de confirmation (aucun bouton de geste final), jamais de fermeture comptée comme découverte. Monde local semé,
// requêtes hors 127.0.0.1 coupées, nouveau contexte navigateur → rien ne survit.
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = arg("basis", "http://127.0.0.1:5195"), PROFIL = arg("profil", "Administrator"), NUR = arg("nur", "").split(",").filter(Boolean), MAX1 = +arg("max1", 20), MAX2 = +arg("max2", 8);
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(B)) process.exit(2);
const GEFAHR = /lösch|entfern|senden|freigeb|export|pdf|druck|download|herunter|hochlad|upload|zurücksetz|reset|import|archiv|abschlie|sperr|kopier|teilen|excel|csv|storn|ablehn|widerruf|verwerf|abmelden|profil wechseln|neu laden|whatsapp|demo|🗑|📨|📤|📥|⬇|⬆/i;
const FINAL = /speicher|bestätig|übernehm|annehm|anlegen|erstellen|hinzufüg|eintragen|zuordnen$|^ja\b|^ok\b|^weiter|^fertig|^anwenden|unterschreib|^setzen|^buchen|^melden|^beantragen|^genehmig|^einreichen|^schließen|^abbrechen|^zurück|^nein\b|^×|^✕|^x$/i;
const MODAL = ".modal-bg, .modal, .mx-sheet.on, [role=dialog], [role=alertdialog], .datei-vorschau-bg, .phc-voile, .dle-voile, .tg-fenster, .frage-bg";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, acceptDownloads: false });
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
page.on("dialog", (d) => d.dismiss().catch(() => {}));
const auf = async (v) => { await page.goto(`${B}/?dev=dispo`, { waitUntil: "domcontentloaded" }); const b = page.getByRole("button").filter({ hasText: new RegExp("^" + PROFIL) }).first(); await Promise.race([b.waitFor({ state: "visible", timeout: 120000 }), page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 120000, state: "attached" })]); if (await b.isVisible().catch(() => false)) await b.click(); await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(1200); await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; } .toast, .toasts { display: none !important; }" }); const ok = await page.evaluate((v) => { const e = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (e) e.click(); return !!e; }, v); await page.waitForTimeout(1300); return ok; };
const offen = () => page.evaluate((M) => [...document.querySelectorAll(M)].some((e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }), MODAL);
// clés des boutons visibles ; wo = "modal" (dans la fenêtre du dessus) ou "content"
const keys = (wo) => page.evaluate(([wo, M]) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }; let root = document.querySelector(".content") || document.body; if (wo === "modal") { const ms = [...document.querySelectorAll(M)].filter(vis); if (ms.length) root = ms[ms.length - 1]; } const m = new Map(); for (const e of root.querySelectorAll("button, a.btn, summary, [role=tab]")) { if (!vis(e) || e.disabled) continue; const t = ((e.innerText || "") + " " + (e.getAttribute("aria-label") || "")).replace(/\s+/g, " ").trim().slice(0, 50); if (!t) continue; const k = String(e.className).split(/\s+/)[0] + "|" + t.replace(/\d+/g, "#"); if (!m.has(k)) m.set(k, t); } return [...m.entries()]; }, [wo, MODAL]);
const klick = async (k, wo) => { const hit = await page.evaluate(([k, wo, M]) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }; let root = document.querySelector(".content") || document.body; if (wo === "modal") { const ms = [...document.querySelectorAll(M)].filter(vis); if (ms.length) root = ms[ms.length - 1]; } const e = [...root.querySelectorAll("button, a.btn, summary, [role=tab]")].filter(vis).find((e) => !e.disabled && String(e.className).split(/\s+/)[0] + "|" + ((e.innerText || "") + " " + (e.getAttribute("aria-label") || "")).replace(/\s+/g, " ").trim().slice(0, 50).replace(/\d+/g, "#") === k); if (!e) return false; e.scrollIntoView({ block: "center" }); e.setAttribute("data-m8", "1"); return true; }, [k, wo, MODAL]).catch(() => false); if (!hit) return false; await page.locator("[data-m8='1']").first().click({ timeout: 3000 }).catch(() => {}); await page.evaluate(() => document.querySelectorAll("[data-m8]").forEach((e) => e.removeAttribute("data-m8"))).catch(() => {}); await page.waitForTimeout(800); return true; };
const hash = () => page.evaluate(() => document.body.querySelectorAll("*").length + ":" + document.body.innerText.length);
const aus = [];
const miss = async (wo) => { const z = { wo }; for (const t of ["light", "dark"]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(220); z[t] = await page.evaluate(messen); } await page.evaluate(() => { document.documentElement.dataset.theme = "light"; }); const n = (m) => `q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length}`; console.log(`  ${wo.slice(0, 80).padEnd(80)} clair ${n(z.light)} | sombre ${n(z.dark)}`); aus.push(z); };
const sicher1 = ([k]) => !GEFAHR.test(k), sicher2 = ([k, t]) => !GEFAHR.test(k) && !FINAL.test(t.replace(/^[^\p{L}]+/u, ""));
for (const v of NUR) {
  if (!(await auf(v))) { console.log("(absent) " + v); continue; }
  const L1 = (await keys("content")).filter(sicher1).slice(0, MAX1);
  console.log(`${v} : ${L1.length} bouton(s) de niveau 2`);
  for (const [k1, t1] of L1) {
    await auf(v); const avant = new Set((await keys(await offen() ? "modal" : "content")).map(([k]) => k)); const h0 = await hash();
    if (!(await klick(k1, "content"))) continue;
    const daV = await page.evaluate((v) => { const b = document.querySelector(`[data-anker='menue-eintrag-${v}']`); return !!b && b.classList.contains("on"); }, v).catch(() => false); if (!daV) continue;   // le bouton mène à une autre vue : déjà balayée pour elle-même
    const mod = await offen(); if (!mod && (await hash()) === h0) continue;
    const L2 = (await keys(mod ? "modal" : "content")).filter(([k]) => mod || !avant.has(k)).filter(sicher2).slice(0, MAX2);
    if (!L2.length) continue;
    console.log(` ${v} › ${t1.slice(0, 40)} : ${L2.length} bouton(s) de niveau 3${mod ? " (fenêtre)" : ""}`);
    let h1 = await hash(), bereit = true;
    for (const [k2, t2] of L2) {
      if (!bereit) { await auf(v); await klick(k1, "content"); h1 = await hash(); }
      const mod2 = await offen(); const hv = await hash();
      if (!(await klick(k2, mod2 ? "modal" : "content"))) { bereit = true; continue; }
      if ((await hash()) !== hv || (await offen()) !== mod2) await miss(`${v} › ${t1.slice(0, 34)} › ${t2.slice(0, 34)}`);
      bereit = false;
    }
  }
}
await br.close();
fs.writeFileSync(arg("json"), JSON.stringify({ profil: PROFIL, aus }, null, 1));
