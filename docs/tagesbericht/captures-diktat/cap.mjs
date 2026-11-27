// Captures du micro (F4b) : démo de la maison, clés de la prod + diktat_online ; SpeechRecognition MOCKÉ (addInitScript).
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/wt-diktat/")("playwright");
const OUT = process.argv[2];
const AN = ["modul","design","dialog","ablauf","auftrag","datenschutz_angaben","diktat","diktat_online","erinnerung","josan","lernen","uebergabe","vertretung","vorschlag","ziele","zielgespraech","schnell","kompakt","ungedeckt","zielgespraech_termin","uebergabe_quittung","rueckgabe","fristen","vorrat","signale","vorrat_ruhe"];
const KEYS = Object.fromEntries(AN.map((k) => ["tagesbericht:" + k, "an"]));
Object.assign(KEYS, { "tagesbericht:datenschutz": "aus", "tagesbericht:aufbewahrung_loeschen": "aus", "ui:entete_alle_1123": "an" });
const MOCK = `(() => { class R { constructor(){ this.lang=""; } start(){ window.__rek = this; } stop(){ this.onend && this.onend(); } abort(){} }
  window.webkitSpeechRecognition = R; try { delete window.SpeechRecognition; } catch {} window.SpeechRecognition = undefined; })();`;
const H = { 390: 844, 1440: 900 };
const b = await chromium.launch(); const log = [];
for (const w of [1440, 390]) {
  const p = await b.newPage({ viewport: { width: w, height: H[w] }, deviceScaleFactor: 1 });
  await p.addInitScript(MOCK);
  p.on("pageerror", (e) => log.push("ERR " + e.message.slice(0, 160)));
  await p.goto(`http://localhost:5327/?demo=dispo&tagesbericht=an`, { waitUntil: "networkidle", timeout: 180000 });
  await p.getByText("Administrator", { exact: true }).first().click();
  await p.waitForSelector("[data-view]", { timeout: 60000 });
  await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, KEYS);
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-view="tagesbericht"]')?.click()); await p.waitForTimeout(2000);
  const z = p.locator("button.side-close"); if (await z.isVisible().catch(() => false)) { await z.click().catch(() => {}); await p.waitForTimeout(500); }
  await p.waitForSelector(".tb-modul", { timeout: 30000 }).catch(() => log.push("pas de tb-modul"));
  await p.waitForTimeout(1500);
  const mik = p.locator(".tb-modul button.tb-diktat-knopf--mikro");
  log.push(`@${w} micros=${await mik.count()}`);
  if (!(await mik.count())) { await p.screenshot({ path: `${OUT}/diktat-leer-${w}.png` }); continue; }
  const m0 = mik.first();
  const feld = p.locator(".tb-modul .tb-feld:has(button.tb-diktat-knopf--mikro)").first();
  const fh = await m0.evaluateHandle((e) => e.closest(".tb-feld") || e.closest(".tb-diktat").parentElement);
  await m0.scrollIntoViewIfNeeded(); log.push(await fh.evaluate((e) => e.className + " | " + (e.querySelector("label,.tb-feld-label")||{}).textContent)); await p.mouse.move(1, 1); await p.waitForTimeout(500);
  const box = await m0.boundingBox(); log.push(`@${w} micro ${Math.round(box.width)}x${Math.round(box.height)}`);
  await fh.screenshot({ path: `${OUT}/diktat-mikro-${w}.png` }).catch(() => {});
  await m0.click(); await p.waitForTimeout(800);
  const frage = p.locator("[data-anker='tagesbericht.diktat.online.frage']");
  log.push(`@${w} dialog=${await frage.count()}`);
  await fh.screenshot({ path: `${OUT}/diktat-zustimmung-${w}.png` });
  await p.getByRole("button", { name: "Einverstanden" }).first().click(); await p.waitForTimeout(600);
  await p.evaluate(() => { const r = window.__rek; r && r.onresult && r.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "Touren für morgen" }], { isFinal: false })] }); });
  await p.waitForTimeout(400);
  log.push(`@${w} hoert=${await p.locator("button.tb-diktat-knopf--hoert").count()}`);
  await fh.screenshot({ path: `${OUT}/diktat-hoert-${w}.png`, animations: "disabled" });
  await p.close();
}
await b.close(); console.log(log.join("\n"));
