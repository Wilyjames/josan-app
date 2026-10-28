// RETEST 3.5 · Lohn · Diagnose ②: wird eine gültige DATEV-PNr. gespeichert? Schreibungen
// (Methode, Pfad, Status), Toasts und Konsolen-Warnungen 15 s mitgeschnitten, dann Neuladen.
// Testwert 99935 (RETEST35); am Ende geleert. Ausgabe ohne Namen und ohne Werte von Zugangsdaten.
import fs from "node:fs";
import path from "node:path";
import { oeffnen, geh, shot, BELEG } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "lohn";
const WERT = "99935";
const PNR = 'main.main input[aria-label="DATEV-Personalnummer"]';
const { browser, page } = await oeffnen(rolle);
const netz = []; const konsole = [];
page.on("response", (r) => { const m = r.request().method(); if (!["GET", "HEAD", "OPTIONS"].includes(m) && !/\/auth\/v1\//.test(r.url())) netz.push(`${m} ${new URL(r.url()).pathname} → ${r.status()}`); });
page.on("console", (m) => { if (["warning", "error"].includes(m.type())) konsole.push(m.text().slice(0, 200)); });
const toasts = () => page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [data-anker*=offline]")].map((x) => x.innerText.trim()).filter(Boolean).slice(0, 4));
async function sl() { geh(page, "Stundenlöhne"); await page.waitForTimeout(2500); await page.evaluate(() => window.dispatchEvent(new Event("beforeprint"))); await page.waitForTimeout(1500); await page.waitForSelector(PNR); }
const wert = (i) => page.evaluate(({ s, i }) => document.querySelectorAll(s)[i].value, { s: PNR, i });
async function tippen(i, w) { const f = page.locator(PNR).nth(i); await f.scrollIntoViewIfNeeded(); await f.focus(); await f.press("Control+A"); await f.press("Backspace"); if (w) await f.type(w, { delay: 20 }); await f.press("Tab"); }
async function phase(name, i, w) {
  const n0 = netz.length, k0 = konsole.length; await tippen(i, w); await page.waitForTimeout(800);
  const hinweis = await page.evaluate(({ s, i }) => { const x = document.querySelectorAll(s)[i].closest("td").querySelector('.hint[role="alert"]'); return x ? x.textContent.trim() : ""; }, { s: PNR, i });
  const nameA = await page.evaluate((s) => (((document.querySelectorAll(s)[0].closest("tr").querySelector("td.b") || {}).firstChild || {}).textContent || "").trim(), PNR);
  const t = []; for (let s = 0; s < 15; s++) { await page.waitForTimeout(1000); t.push(...(await toasts())); }
  await page.locator(PNR).nth(i).scrollIntoViewIfNeeded(); await shot(page, `06-${rolle}-pnr-${name}-desktop`);
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(2500); await sl();
  return { hinweis: hinweis.replace(nameA, "<Name Zeile A>"), schreibungen: netz.slice(n0).filter((x) => !/_lesen|_zaehlen/.test(x)), toasts: [...new Set(t)], konsole: konsole.slice(k0).filter((x) => /stammdaten|Berechtigung|schreib|42501|409|403/i.test(x)), nachNeuladen: await wert(i) };
}
await sl();
const vorher = { A: await wert(0), B: await wert(1), belegt: await page.evaluate((s) => [...document.querySelectorAll(s)].filter((x) => x.value).length, PNR) };
const erg = { rolle, vorher };
// Restwerte eines früheren Laufs (nur unser Testwert) zuerst leeren
for (const i of [0, 1]) if ((await wert(i)) === WERT) erg[`leerenRest${i}`] = await phase(`rest${i}-leeren`, i, "");
if (process.argv.includes("--nur-leeren")) { fs.writeFileSync(path.join(BELEG, `pnr-aufraeumen-${rolle}.json`), JSON.stringify(erg, null, 1) + "\n"); console.log(JSON.stringify(erg, null, 1)); await browser.close(); process.exit(0); }
erg.setzen = await phase("setzen", 0, WERT);
if (process.argv.includes("--doppelt") && erg.setzen.nachNeuladen === WERT) {
  await tippen(1, WERT); await page.waitForTimeout(1500);
  const h = await page.evaluate((s) => { const td = document.querySelectorAll(s)[1].closest("td"); const x = td.querySelector('.hint[role="alert"]'); return x ? x.textContent.trim() : ""; }, PNR);
  const nameA = await page.evaluate((s) => (((document.querySelectorAll(s)[0].closest("tr").querySelector("td.b") || {}).firstChild || {}).textContent || "").trim(), PNR);
  await page.locator(PNR).nth(1).scrollIntoViewIfNeeded(); await shot(page, `06-${rolle}-pnr-doppelt-desktop`);
  erg.doppelt = { hinweis: h.replace(nameA, "<Name Zeile A>"), nenntNamenA: !!nameA && h.includes(nameA) };
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(2500); await sl();
  erg.doppelt.zeileBNachNeuladen = await wert(1);
}
if (!process.argv.includes("--behalten")) erg.leeren = await phase("leeren", 0, "");
fs.writeFileSync(path.join(BELEG, `pnr-speichern-${rolle}${process.argv.includes("--doppelt") ? "-doppelt" : ""}.json`), JSON.stringify(erg, null, 1) + "\n");
console.log(JSON.stringify(erg, null, 1));
await browser.close();
