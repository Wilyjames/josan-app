// S1 · 23.12.2026 — « Nachweis öffnen » juste après « Status der Aufgabe setzen », dans la même visite (Teamleiter, Administrator).
//  DIST=<dist> KARTE=<cles.tsv> BANK_TMP=<dossier> node scripts/antrag-oeffnen-1223/folge.mjs <sortie> <largeurs> <profils> [fois]
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breiten = "360,1440", profile = "teamleiter,admin", fois = "2"] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ dist: process.env.DIST, bauen: false, karte: process.env.KARTE, an: ["zwilling:nach_planspiel_1223", "josan:zwilling_eins_1223"] }), raus = [];
const auf = async (s) => { await s.geh("/mein_zwilling"); await s.ruhig(20000, 1200); await s.page.evaluate(() => { const k = document.querySelector('[data-geste="zn-alle"]'); if (k) k.click(); }); await s.page.waitForTimeout(500); };
for (const B of breiten.split(",").map(Number)) for (const drole of profile.split(",")) for (let i = 1; i <= Number(fois); i++) {
  const s = await bank.sitzung({ drole, breite: B, hoehe: B === 360 ? 780 : 900, planspiel: false });
  try {
    for (const mot of ["Status der Aufgabe setzen", "Nachweis öffnen"]) {
      await auf(s);
      const k = s.page.locator("[data-eintrag]", { has: s.page.locator("button", { hasText: mot }) }).first(); if (!(await k.count())) { raus.push({ B, drole, i, mot, fehlt: true }); continue; }
      const karte = (await k.innerText()).replace(/\s+/g, " ").slice(0, 200); await k.locator("button", { hasText: mot }).first().click();
      let mal = null; for (let t = 0; t < 50; t++) { await s.page.waitForTimeout(100); mal = (await s.page.evaluate(() => { const m = document.querySelector('[data-suchziel="an"]'); return m && m.innerText.replace(/\s+/g, " ").slice(0, 90); })) || mal; }
      const stand = await s.page.evaluate((text) => { const e = [...document.querySelectorAll("main *")].find((x) => text && x.children.length < 60 && x.innerText && x.innerText.replace(/\s+/g, " ").slice(0, 90) === text); return { ort: location.pathname, y: Math.round(scrollY), h: innerHeight, seite: document.documentElement.scrollHeight, oben: e && Math.round(e.getBoundingClientRect().top) }; }, mal);
      raus.push({ B, drole, i, mot, karte, mal, ...stand }); await s.bild(path.join(aus, `${drole}-${B}-${i}-${mot.slice(0, 6)}.jpg`));
    }
  } catch (e) { raus.push({ B, drole, i, fehler: String(e).slice(0, 300) }); }
  await s.zu();
}
fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify(raus, null, 1)); console.log(raus.map((x) => JSON.stringify(x)).join("\n")); await bank.zu();
