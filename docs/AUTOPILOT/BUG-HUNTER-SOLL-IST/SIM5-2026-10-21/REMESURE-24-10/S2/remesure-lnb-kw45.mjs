// SIM5 S2 · RE-MESURE 24.10 — lnb : /ln sur KW45 (02-06.11.2026), la semaine
// de la fixture où vivent les Baustellen KUNDE-MUSTER A/B/C. But : voir si
// S028 (affectation du personnel par l'einsatzleiter) a enfin avancé, ce qui
// débloquerait les chapitres 17-19 (S084-S095). Lecture seule, un seul compte.
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { masquerTout } from "../../scripts/s3/masquer.mjs";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lnb", { ligne: "S2" });
  const arr = await ankommen(page, STAGING, "/ln/kw45-2026", { timeoutMs: 90000 });
  await page.waitForTimeout(9000);
  const buildServi = await page.evaluate(() => {
    const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || ""));
    return s ? s.split("/").pop() : null;
  });
  const chemin = await page.evaluate(() => location.pathname);
  const lu = await page.evaluate(() => {
    const main = document.querySelector("main, .main, .content, #root > div > div:last-child") || document.body;
    const t = (main.innerText || "").replace(/\s+/g, " ").trim();
    return { texte: t.slice(0, 4000), longueur: t.length };
  });
  const musterstadtPresent = /KUNDE-MUSTER|Musterstadt|SIM-A|SIM-B|SIM-C/i.test(lu.texte);
  const niemandEingeplant = /niemand eingeplant/i.test(lu.texte);
  const resultat = {
    schema: "sim5-s2-remesure-lnb-kw45-v1", ligne: "S2", konto: "p-rolle-lnb",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    build_servi: buildServi, arrivee: arr, chemin_final: chemin,
    musterstadt_visible_dans_le_texte: musterstadtPresent,
    phrase_niemand_eingeplant_vue: niemandEingeplant,
    ecran_texte: lu.texte, ecran_longueur: lu.longueur,
  };
  mkdirSync("docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S2", { recursive: true });
  const f = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/S2/lnb-ln-kw45-s028.json";
  writeFileSync(f, JSON.stringify(masquerTout(resultat), null, 1), "utf8");
  console.log("écrit:", f);
  console.log(JSON.stringify({ build_servi: buildServi, chemin, musterstadtPresent, niemandEingeplant }, null, 1));
} finally {
  await browser.close().catch(() => {});
}
