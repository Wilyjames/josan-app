// ============================================================
//  SIM5-2026-10-21 · REMESURE-24-10 · S1 · chapitre 20-21 (S098-S104)
//
//  Ces sept instances n'ont AUCUNE dépendance listée dans PLAN-DE-JEU.md
//  (colonne "Dépend de" = "—") : elles sont mesurables indépendamment du
//  verrou S028 (chapitre 6). Lecture seule — aucune écriture.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src") || "");
    const m = scripts.find((s) => /index-.*\.js/.test(s));
    return m ? m.split("/").pop() : null;
  });
}

async function voletTexte(page, pfad, { attendreMs = 4000 } = {}) {
  await page.waitForTimeout(attendreMs);
  return (await page.evaluate(() => (document.body.innerText || "").slice(0, 4000)).catch((e) => `ERREUR: ${e.message}`));
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const sortie = { quand: new Date().toISOString(), staging: STAGING };
  const dir = dossierPreuve("remesure-24-10-chap20-21-s098-s104");

  // S098 — chefin, Baustellen-Postfach
  try {
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/postfach" });
    await c.page.waitForLoadState("domcontentloaded", { timeout: 90000 }).catch(() => {});
    sortie.build_servi = await lireBuild(c.page).catch(() => null);
    sortie.s098_texte = await voletTexte(c.page, "/postfach");
    await c.page.screenshot({ path: `${dir}/s098-postfach-chefin.png`, fullPage: false }).catch(() => {});
    await fermerCompte(c);
  } catch (e) { sortie.s098_erreur = e.message; }

  // S099-S102 — verwaltung, Datencenter
  try {
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/datencenter" });
    await c.page.waitForLoadState("domcontentloaded", { timeout: 90000 }).catch(() => {});
    sortie.s099_s102_texte = await voletTexte(c.page, "/datencenter");
    await c.page.screenshot({ path: `${dir}/s099-s102-datencenter-verwaltung.png`, fullPage: false }).catch(() => {});
    await fermerCompte(c);
  } catch (e) { sortie.s099_s102_erreur = e.message; }

  // S103-S104 — einsatzleiter, Wochenplan + Baustellen-Postfach (Checkliste)
  try {
    const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/postfach" });
    await c.page.waitForLoadState("domcontentloaded", { timeout: 90000 }).catch(() => {});
    sortie.s103_postfach_texte = await voletTexte(c.page, "/postfach");
    await c.page.screenshot({ path: `${dir}/s103-postfach-einsatzleiter.png`, fullPage: false }).catch(() => {});
    await fermerCompte(c);
  } catch (e) { sortie.s103_erreur = e.message; }

  await browser.close().catch(() => {});
  console.log(JSON.stringify(sortie, null, 2));
}
main();
