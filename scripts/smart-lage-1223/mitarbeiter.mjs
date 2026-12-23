// S5-LAGE · 23.12.2026 — la bande du Mitarbeiter avec quelque chose à dire : le téléphone de « Gesa Platzhalter » (inventée), dont une Schicht attend sa réponse.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/smart-lage-1223/mitarbeiter.mjs <sortie>
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const aus = process.argv[2]; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: ["josan:zwilling_eins_1223"] });
await bank.db.query("update public.profiles set mitarbeiter_id = 'pa-ma-07' where role = 'mitarbeiter'");
const s = await bank.sitzung({ drole: "mitarbeiter", breite: 360, hoehe: 780, planspiel: false }), P = s.page, zeile = '[data-anker="josan-band-zeile"]'; await s.ruhig(9000, 900);
for (const v of ["plan", "heute", "stunden"]) {
  await s.geh("/ma/" + v); await s.ruhig(5000, 700);
  console.log("MESS", v, JSON.stringify(await P.evaluate(() => { const b = document.querySelector('[data-anker="josan-band"]'); return b ? b.innerText.replace(/\s+/g, " ") : null; })));
  if (!(await P.$(zeile))) continue;
  await P.locator(zeile).scrollIntoViewIfNeeded(); await P.click(zeile); await P.waitForTimeout(300); await P.locator('[data-anker="josan-band"]').scrollIntoViewIfNeeded(); await s.bild(`${aus}/ma-band-${v}.jpg`);
}
if (await P.$('[data-anker="josan-erledigen"]')) { await P.click('[data-anker="josan-erledigen"]'); await s.ruhig(4000, 600); console.log("NACH", new URL(P.url()).pathname); }
await bank.zu();
