#!/usr/bin/env node
// M2.p-verw-f — aide : exécute un petit scénario (clics par texte) puis imprime le texte / une capture locale.
//   node verw-f-dom.mjs <rolle> <breite> <pfad|-> [--klick "Texte"]... [--shot fichier] [--html sel] [--text]
import { sitzung, ruhe, cssMessen, APP } from "./verw-f-lib.mjs";
const [rolle, breite, pfad] = process.argv.slice(2);
const s = await sitzung(rolle, Number(breite));
const a = process.argv.slice(5);
if (pfad && pfad !== "-") { await s.page.goto(APP + pfad.replace(/^\//, ""), { waitUntil: "domcontentloaded" }); await s.page.waitForTimeout(1500); await ruhe(s.page, s.reqs); }
for (let i = 0; i < a.length; i++) {
  const k = a[i], v = a[i + 1];
  if (k === "--klick") { i++; const l = s.page.getByText(v, { exact: true }).first(); await l.click({ timeout: 5000 }).catch(async (e) => { console.log("KLICK-FEHLER", v, String(e).slice(0, 120)); }); await s.page.waitForTimeout(600); await ruhe(s.page, s.reqs, 4000, 600); }
  else if (k === "--css") { i++; await s.page.locator(v).first().click({ timeout: 5000 }).catch((e) => console.log("CSS-FEHLER", v, String(e).slice(0, 120))); await s.page.waitForTimeout(600); await ruhe(s.page, s.reqs, 4000, 600); }
  else if (k === "--fill") { i += 2; await s.page.locator(v).first().fill(a[i]).catch((e) => console.log("FILL-FEHLER", v, String(e).slice(0, 120))); await s.page.waitForTimeout(300); }
  else if (k === "--key") { i++; await s.page.keyboard.press(v); await s.page.waitForTimeout(500); }
  else if (k === "--warte") { i++; await s.page.waitForTimeout(Number(v)); }
  else if (k === "--reload") { await s.page.reload({ waitUntil: "domcontentloaded" }); await s.page.waitForTimeout(2500); await ruhe(s.page, s.reqs); }
  else if (k === "--back") { await s.page.goBack(); await s.page.waitForTimeout(1200); }
  else if (k === "--shot") { i++; await s.page.screenshot({ path: v, fullPage: a.includes("--full") }); }
  else if (k === "--html") { i++; console.log(await s.page.locator(v).first().evaluate((e) => e.outerHTML.slice(0, 6000)).catch((e) => "HTML-FEHLER " + e)); }
  else if (k === "--text") { console.log("URL", s.page.url()); console.log(await s.page.evaluate(() => (document.querySelector("main") || document.body).innerText.slice(0, 5000))); }
  else if (k === "--mess") { console.log(JSON.stringify(await cssMessen(s.page), null, 1).slice(0, 6000)); }
  else if (k === "--eval") { i++; console.log(JSON.stringify(await s.page.evaluate(v).catch((e) => "EVAL-FEHLER " + e), null, 1)); }
}
const bad = s.reqs.filter((r) => r.st >= 400);
if (bad.length) console.log("4xx:", bad.map((r) => r.st + " " + r.m + " " + r.p + " | " + r.body.slice(0, 160)).slice(0, 12).join("\n  "));
if (s.konsole.length) console.log("konsole:", [...new Set(s.konsole)].slice(0, 8).join("\n  "));
if (s.fehler.length) console.log("fehler:", s.fehler.slice(0, 5));
if (s.fremd.length) console.log("fremd(coupé):", [...new Set(s.fremd)].slice(0, 6));
await s.zu();
