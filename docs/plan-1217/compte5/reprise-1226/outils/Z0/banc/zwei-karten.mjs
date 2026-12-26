// zwei-karten.mjs <Ordner> : Karten mit zwei Wegen, gebaute App, 390 ; jeder Knopf einmal gedrückt, nie « Ja ». (in scripts/z0-smart-v5/_karten.mjs kopieren)
import { VERSATZ, schieben } from "./uhr.mjs"; import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const D = process.argv[2]; fs.mkdirSync(D, { recursive: true });
const F = [["ma", "stunden", "Trag bitte ein: heute 14 bis 22 Uhr gearbeitet, Beispielhausen."], ["einsatzleiter", "tausch", "tausch ma dario und falk am mittwoch, dario modellingen, falk beispielhausen"], ["ma", "vorschuss", "könnts ihr mir fünfhundert vorstrecken, des auto is hi"]];
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [], weltFertig: (db) => db.exec(fs.readFileSync(process.env.SAAT, "utf8")) });
{ const neu = bank.browser.newContext.bind(bank.browser); bank.browser.newContext = async (o = {}) => { const c = await neu({ ...o, deviceScaleFactor: 2 }); if (VERSATZ) await c.addInitScript(`(${schieben.toString()})(${VERSATZ})`); return c; }; }
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', KARTE = '[data-anker="assistent.befehl"]';
for (const [p, name, q] of F) { const ma = p === "ma"; let s; try {
  s = await bank.sitzung({ drole: ma ? "mitarbeiter" : p, breite: 390, hoehe: 844, planspiel: false });
  if (!ma) await s.geh("/assistent"); else { await s.page.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await s.page.locator('[data-anker="heute.josan"]').first().click(); } await s.ruhig(15000, 900);
  const karte = () => s.page.evaluate((K) => { const k = [...document.querySelectorAll(K)].pop(), a = [...document.querySelectorAll(".ja-antwort")].pop(); return `KARTE ${k ? k.innerText.replace(/\s+/g, " ") : "-"}\n   ANTWORT ${a ? a.innerText.replace(/\s+/g, " ").slice(0, 300) : "-"}`; }, KARTE);
  const bild = async (n) => { await s.page.waitForTimeout(3500); const k = s.page.locator(KARTE).last(); if (await k.count()) await k.scrollIntoViewIfNeeded().catch(() => {}); await s.page.waitForTimeout(400); await s.page.screenshot({ path: `${D}/${name}-${n}.png` }); console.log(name, n, await karte()); };
  const sag = async () => { const f = s.page.locator(FELD).first(); await f.fill(q); await f.press("Enter"); };
  await sag(); await bild(0); const n = await s.page.locator('[data-anker="assistent.befehl.wahl"] button').count(); console.log(name, "Knöpfe", n);
  for (let i = 0; i < n; i++) { if (i) { const nein = s.page.locator('[data-anker="assistent.befehl.nein"]').last(); if (await nein.count()) await nein.click().catch(() => {}); await sag(); await s.page.waitForTimeout(4000); } await s.page.locator('[data-anker="assistent.befehl.wahl"]').last().locator("button").nth(i).click(); await bild(i + 1); }
} catch (e) { console.log(name, "FEHLER", String(e.message).slice(0, 300)); if (s) await s.page.screenshot({ path: `${D}/${name}-fehler.png` }).catch(() => {}); } try { await s?.zu?.(); } catch { /* */ } }
await bank.zu?.(); process.exit(0);
