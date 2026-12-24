// MIT DER STADT SPRECHEN (T1) — « Mach das » dans l'app montée, monde INVENTÉ : la phrase, puis « Mach das », la carte « Ja », le oui, le compte rendu, Rückgängig.
//   KARTE=<clés .tsv> BANK_TMP=<dossier> [DIST=<build>] [JA=1] node scripts/zwilling-smart-1224/mach-das.mjs <dossier des images>
import fs from "node:fs";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const S = process.argv[2]; fs.mkdirSync(S, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: ["zwilling:stadt_sprechen_1224"], ...(process.env.DIST ? { dist: process.env.DIST, bauen: false } : {}) });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
const sag = async (s, t, ms = 8000) => { const feld = s.page.locator(FELD).first(); await feld.fill(t); await feld.press("Enter"); await s.page.waitForTimeout(ms); await s.ruhig(4000, 600); };
const letzte = async (s, n = 700) => (await s.page.locator(".ja-antwort").last().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, n);
for (const breite of (process.env.BREITE ? [+process.env.BREITE] : [1440, 390])) for (let versuch = 0; versuch < 6; versuch++) {
  const s = await bank.sitzung({ drole: "chefin", breite, hoehe: breite === 390 ? 844 : 900, planspiel: false, skala: 2 });
  await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/assistent"); await s.ruhig(15000, 900);
  if (process.env.ZEIG !== "nur") {
  await sag(s, "Was ist morgen gefährlich?", 30000);   // sans « zeig mir » : avec lui, la ville s'ouvre d'elle-même (voir ZEIG=1)
  // un banc neuf lit d'abord la ville sans les cas (ses premières lectures sont lentes) : une session de plus, jusqu'à la lecture complète
  for (let i = 0; i < 4 && /Fälle sind gerade nicht gelesen/.test(await letzte(s, 3000)); i++) { await s.page.waitForTimeout(20000); await s.page.getByRole("button", { name: "Noch einmal lesen" }).last().click().catch(() => {}); await s.page.waitForTimeout(12000); await s.ruhig(4000, 600); }
  if (/Fälle sind gerade nicht gelesen/.test(await letzte(s, 3000)) && versuch < 5) { await s.zu(); continue; }
  console.log(`>> ${breite} 1:`, await letzte(s, 1500));
  await sag(s, "Mach das", 12000); const seite = (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " "); console.log(`>> ${breite} 2:`, seite.slice(-1400));
  await s.page.screenshot({ path: `${S}/mach-das-${breite}-karte.png` });
  if (process.env.JA === "1") { const ja = s.page.getByRole("button", { name: /Ja, ausführen/ }).last(); if (await ja.count()) { await ja.click(); await s.page.waitForTimeout(8000); await s.ruhig(4000, 600); console.log(`>> ${breite} 3:`, (await s.page.locator("main, body").first().innerText()).replace(/\s+/g, " ").slice(-900)); await s.page.screenshot({ path: `${S}/mach-das-${breite}-ja.png` }); } else console.log(`>> ${breite} 3: kein „Ja, ausführen“`); }
  }
  if (process.env.ZEIG) { await s.geh("/assistent"); await s.ruhig(15000, 900); }
  // ZEIG=1 : la même question avec « zeig mir » : la réponse arrive, puis la ville s'ouvre seule sur le cas et sa chaîne
  if (process.env.ZEIG) { const feld = s.page.locator(FELD).first(); await feld.fill("Zeig mir, was morgen gefährlich ist."); await feld.press("Enter"); await s.page.waitForTimeout(45000); console.log(`>> ${breite} 4:`, s.page.url().replace(/^https?:\/\/[^/]+/, ""), (await s.page.locator("iframe").count()) + " iframe"); await s.page.screenshot({ path: `${S}/zeig-mir-${breite}-stadt.png` }); }
  await s.zu(); break;
}
await bank.zu();
