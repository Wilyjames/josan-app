// Spielt : Auftrag ohne « Ja » → Lage → Klick auf den wartenden Auftrag → dieselbe Karte, kein zweiter Entwurf. Nach scripts/wily-fehlt-1225/ kopieren, starten, wieder löschen.
//   BANK_TMP=<d> node scripts/wily-fehlt-1225/zz-lage.mjs <cles.tsv> <dist> <bilder-dir> 390|1440
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [karte, dist, bilder, breite] = process.argv.slice(2), warte = (ms) => new Promise((r) => setTimeout(r, ms)); fs.mkdirSync(bilder, { recursive: true });
const bank = await bankStarten({ karte, dist, an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", "zwilling:dossier_1225"] });
try { const s = await bank.sitzung({ drole: "chefin", breite: Number(breite), planspiel: false, skala: 2 }), p = s.page;
  await s.geh("/plan").catch(() => {}); await s.ruhig(); await s.geh("/assistent"); await s.ruhig(12000, 1200);
  const e = p.locator("#assistent-eingabe").filter({ visible: true }).first(); await e.fill("Lege eine Aufgabe für mich an: Schilder prüfen, bis 30.12.2026"); await e.press("Enter"); await warte(6000);
  const karten = () => p.evaluate(() => [...document.querySelectorAll("[data-anker='assistent.befehl']")].filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, " ").slice(0, 260)));
  const buch = () => p.evaluate(() => Object.keys(localStorage).filter((k) => /auftraege/i.test(k)).map((k) => { try { return JSON.parse(localStorage[k]).map((a) => `${a.id} ${a.stand} ${a.frage}`); } catch { return ""; } }));
  console.log("KARTE", await karten(), await buch()); await s.geh("/lage"); await s.ruhig(12000, 6000);
  await p.locator("details[data-dimension=assistent]").first().evaluate((x) => { x.open = true; });
  for (const t of ["light", "dark"]) { await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await warte(1500); await p.locator("details[data-dimension=assistent]").first().scrollIntoViewIfNeeded(); await p.mouse.move(Number(breite) / 2, 500); await p.mouse.wheel(0, 260); await warte(2500); await p.screenshot({ path: `${bilder}/s7-1-lage-${breite}-${t}.png` }); }
  await p.locator("li[data-auftrag] button.lgn-reihe").first().click(); await warte(7000); console.log("NACH KLICK", await karten(), await buch());
} catch (x) { console.log("FEHLER", String(x).slice(0, 600)); } process.exit(0);
