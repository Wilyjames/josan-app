#!/usr/bin/env node
// ma-tief.mjs <dossier> [hell|dunkel] [palette|""] [max] : états PROFONDS de l'app Mitarbeiter à 1280 × 800 (relève 2, point 2).
// Par onglet de la barre : UN vrai clic sur chaque bouton du contenu, mesure de ce qui s'ouvre (feuille, fenêtre, écran), fermeture.
// Jamais de clic DANS une feuille ouverte (aucun geste confirmé) ; les boutons de geste final du 1er niveau sont évités.
// Monde local semé, toute requête hors 127.0.0.1 coupée ; la page est rechargée à chaque onglet.
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const S = process.argv[2] || "/tmp", DUNKEL = process.argv[3] === "dunkel", WELT = process.argv[4] || "", MAX = +(process.argv[5] || 16);
const B = "http://127.0.0.1:5195";
const NIE = /abmelden|ausloggen|löschen|entfernen|absenden|einreichen|unterschreiben und|jetzt senden|verbindlich|konto löschen|zurücksetzen/i;
const OFFEN = ".mx-sheet.on, .modal-bg, .modal, [role=dialog], [role=alertdialog], .frage-bg, .datei-vorschau-bg, .nc-panel, .mx-voll, .mx-blatt";
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin", deviceScaleFactor: 1, permissions: [] });
await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* rien */ } }, DUNKEL);
const page = await ctx.newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
page.on("dialog", (d) => d.dismiss().catch(() => {}));
page.on("pageerror", (e) => console.log("PAGEERROR " + String(e).slice(0, 160)));
const auf = async () => { await page.goto(`${B}/?dev=ma&${WELT ? "welt=palette&mid=ma-13" : "mid=arvid-brachfeld"}`, { waitUntil: "domcontentloaded" }); const sp = page.getByText("Später einrichten", { exact: false }).first(); await Promise.race([sp.waitFor({ timeout: 60000 }).catch(() => {}), page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 60000 }).catch(() => {})]); if (await sp.isVisible().catch(() => false)) { await sp.click(); await page.waitForTimeout(1200); } await page.locator(".maapp").first().waitFor({ timeout: 60000 }); await page.waitForTimeout(1500); await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" }); };
const aus = []; const leer = { querscroll: 0, ausbruch: [], kontrast: [], schnitt: [], ueberlapp: [], rollkasten: [] };
const miss = async (wo) => { const m = await page.evaluate(messen); console.log(`  ${wo.slice(0, 70).padEnd(70)} q=${m.querscroll} a=${m.ausbruch.length} k=${m.kontrast.length} s=${m.schnitt.length}`); aus.push(DUNKEL ? { wo, light: leer, dark: m } : { wo, light: m, dark: leer }); };
const TABSEL = "[data-anker=ma-tabbar] button, .tabbar button";
await auf(); console.log("theme=" + await page.evaluate(() => document.documentElement.dataset.theme));
const tabs = [...new Set(await page.evaluate((T) => [...document.querySelectorAll(T)].filter((e) => e.getBoundingClientRect().width > 2).map((e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim()).filter(Boolean), TABSEL))];
console.log("onglets : " + JSON.stringify(tabs));
const tab = async (t) => { const ok = await page.evaluate(([T, t]) => { const e = [...document.querySelectorAll(T)].find((e) => e.getBoundingClientRect().width > 2 && (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim() === t); if (e) e.click(); return !!e; }, [TABSEL, t]); await page.waitForTimeout(1200); return ok; };
const sig = () => page.evaluate((T) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== "hidden"; }; const m = new Map(); for (const e of document.querySelectorAll(".maapp button, .maapp a.btn, .maapp [role=button], .maapp summary")) { if (!vis(e) || e.disabled || e.closest(T) || e.closest("[data-anker=ma-tabbar], .tabbar")) continue; const t = ((e.innerText || "") + " " + (e.getAttribute("aria-label") || "")).replace(/\s+/g, " ").trim().slice(0, 50); const k = String(e.className).split(/\s+/)[0] + "|" + t.replace(/\d+/g, "#"); if (!m.has(k)) m.set(k, t); } return [...m.entries()]; }, TABSEL);
const hash = () => page.evaluate(() => { const c = document.querySelector(".maapp"); return c ? c.querySelectorAll("*").length + ":" + c.scrollHeight + ":" + (document.querySelector(".macontent, main") || c).innerText.length : ""; });
for (const t of tabs) {
  await auf(); if (!(await tab(t))) continue; await miss("ma › " + t);
  const kn = (await sig()).filter(([k]) => !NIE.test(k)).slice(0, MAX); console.log(`${t} : ${kn.length} bouton(s)`);
  for (const [k, txt] of kn) {
    const h0 = await hash();
    const hit = await page.evaluate(([k, T]) => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }; const e = [...document.querySelectorAll(".maapp button, .maapp a.btn, .maapp [role=button], .maapp summary")].filter(vis).find((e) => !e.disabled && !e.closest(T) && String(e.className).split(/\s+/)[0] + "|" + ((e.innerText || "") + " " + (e.getAttribute("aria-label") || "")).replace(/\s+/g, " ").trim().slice(0, 50).replace(/\d+/g, "#") === k); if (!e) return false; e.scrollIntoView({ block: "center" }); e.setAttribute("data-m8", "1"); return true; }, [k, TABSEL]).catch(() => false);
    if (!hit) continue;
    await page.locator("[data-m8='1']").first().click({ timeout: 3000 }).catch(() => {});
    await page.evaluate(() => document.querySelectorAll("[data-m8]").forEach((e) => e.removeAttribute("data-m8"))).catch(() => {});
    await page.waitForTimeout(800);
    if ((await hash()) !== h0) { await miss(`ma › ${t} › [${txt}]`); await auf(); await tab(t); }
  }
}
fs.writeFileSync(`${S}/ma-tief-${DUNKEL ? "dunkel" : "hell"}${WELT}.json`, JSON.stringify({ profil: "Mitarbeiter", aus }, null, 1));
await br.close();
