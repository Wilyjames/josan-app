// MIT DER STADT SPRECHEN (T1) — « Mach das » dans l'app montée, monde INVENTÉ : la phrase, puis « Mach das », la carte « Ja », le oui, le compte rendu, Rückgängig.
//   KARTE=<clés .tsv> BANK_TMP=<dossier> [DIST=<build>] [JA=1] node scripts/zwilling-smart-1224/mach-das.mjs <dossier des images>
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const S = process.argv[2]; fs.mkdirSync(S, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:stadt_sprechen_1224"], ...(process.env.DIST ? { dist: process.env.DIST, bauen: false } : {}) });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
const sag = async (s, t, ms = 8000) => { const feld = s.page.locator(FELD).first(); await feld.fill(t); await feld.press("Enter"); await s.page.waitForTimeout(ms); await s.ruhig(4000, 600); };
const letzte = async (s, n = 700) => (await s.page.locator(".ja-antwort").last().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, n);
for (const breite of [1440, 390]) for (let versuch = 0; versuch < 6; versuch++) {
  const s = await bank.sitzung({ drole: "chefin", breite, hoehe: breite === 390 ? 844 : 900, planspiel: false, skala: 2 });
  await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/assistent"); await s.ruhig(15000, 900);
  await sag(s, "Zeig mir, was morgen gefährlich ist.", 30000);
  // un banc neuf lit d'abord la ville sans les cas (ses premières lectures sont lentes) : une session de plus, jusqu'à la lecture complète
  if (/Fälle sind gerade nicht gelesen/.test(await letzte(s, 3000)) && versuch < 5) { await s.zu(); continue; }
  console.log(`>> ${breite} 1:`, await letzte(s, 1500));
  await sag(s, "Mach das", 12000); const seite = (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " "); console.log(`>> ${breite} 2:`, seite.slice(-1400));
  await s.page.screenshot({ path: `${S}/mach-das-${breite}-karte.png` });
  if (process.env.JA === "1") { const ja = s.page.getByRole("button", { name: /Ja, ausführen/ }).last(); if (await ja.count()) { await ja.click(); await s.page.waitForTimeout(8000); await s.ruhig(4000, 600); console.log(`>> ${breite} 3:`, (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " ").slice(-900)); await s.page.screenshot({ path: `${S}/mach-das-${breite}-ja.png` }); } else console.log(`>> ${breite} 3: kein „Ja, ausführen“`); }
  await s.zu(); break;
}
await bank.zu();
