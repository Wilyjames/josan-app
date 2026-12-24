// MIT DER STADT SPRECHEN (T1, zwilling:stadt_sprechen_1224) — images de la réponse dans l'app montée, monde INVENTÉ (banc de planspiel-abnahme-1222).
//   KARTE=<clés de la production .tsv> BANK_TMP=<dossier> node scripts/zwilling-smart-1224/gefahr-bild.mjs <dossier des images> [phrase]
//   Largeurs 1440 et 390, clair et sombre. AUS=1 : la même phrase, clé éteinte (l'« avant »).
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const S = process.argv[2], SATZ = process.argv[3] || "Zeig mir, was morgen gefährlich ist.", AUS = process.env.AUS === "1";
fs.mkdirSync(S, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: AUS ? [] : ["zwilling:stadt_sprechen_1224"], ohne: AUS ? ["zwilling:stadt_sprechen_1224"] : [], ...(process.env.DIST ? { dist: process.env.DIST, bauen: false } : {}) });
// NUR=1440-hell,390-hell : seulement ces images (le banc, à froid, lit les cas après le plan : les premières sessions sont incomplètes)
const NUR = (process.env.NUR || "").split(",").filter(Boolean);
// WARM=3 : trois sessions d'abord, sans image (la première lecture d'un banc neuf n'a pas encore les cas)
for (let i = 0; i < +(process.env.WARM || 0); i++) { const s = await bank.sitzung({ drole: process.env.DROLE || "chefin", breite: 1440, hoehe: 900, planspiel: false }); await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/assistent"); await s.ruhig(15000, 900); const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await feld.fill(SATZ); await feld.press("Enter"); await s.page.waitForTimeout(25000); await s.zu(); }
for (const [breite, dunkel] of [[1440, false], [390, false], [1440, true], [390, true]].filter(([b, d]) => !NUR.length || NUR.includes(`${b}-${d ? "dunkel" : "hell"}`))) {
  const s = await bank.sitzung({ drole: process.env.DROLE || "chefin", breite, hoehe: breite === 390 ? 844 : 900, planspiel: false, dunkel, skala: 2 });
  if (dunkel) await s.page.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); });
  await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/assistent"); await s.ruhig(15000, 900);
  const feld = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
  await feld.fill(SATZ); await feld.press("Enter");
  await s.page.waitForFunction(() => { const e = [...document.querySelectorAll(".ja-antwort")].pop(); return e && !/Ich schaue in den Zwilling|noch nicht gelesen|Fälle sind gerade nicht gelesen/.test(e.innerText) && e.innerText.trim().length > 20; }, null, { timeout: 90000 }).catch(() => {});
  await s.ruhig(4000, 600);
  // à froid, les cas arrivent après le plan : Josan le dit et propose « Noch einmal lesen » ; l'image se prend sur la lecture complète
  for (let i = 0; i < 4 && /Fälle sind gerade nicht gelesen/.test(await s.page.locator(".ja-antwort").last().innerText().catch(() => "")); i++) { await s.page.waitForTimeout(20000); await s.page.getByRole("button", { name: "Noch einmal lesen" }).last().click().catch(() => {}); await s.page.waitForTimeout(12000); await s.ruhig(4000, 600); }
  const t = await s.page.locator(".ja-antwort").last().innerText().catch(() => "(keine Antwort)");
  console.log(`>> ${breite}${dunkel ? " dunkel" : ""}${AUS ? " AUS" : ""}:`, t.replace(/\s+/g, " ").slice(0, 900));
  await s.page.locator(".ja-antwort").last().scrollIntoViewIfNeeded().catch(() => {});
  await s.page.screenshot({ path: `${S}/gefahr-${breite}-${dunkel ? "dunkel" : "hell"}${AUS ? "-aus" : ""}.png`, fullPage: false });
  await s.page.screenshot({ path: `${S}/gefahr-${breite}-${dunkel ? "dunkel" : "hell"}${AUS ? "-aus" : ""}-ganz.png`, fullPage: true }).catch(() => {});
  await s.zu();
}
await bank.zu();
