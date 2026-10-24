// ============================================================
//  SIM5-2026-10-21 · REMESURE-24-10 · S1 · chapitre 6 (S027-S028)
//
//  Vérifie à l'écran, sous p-rolle-einsatzleiter, l'état du Wochenplan de la
//  semaine FIN (02.11-06.11.2026, KW45) : les chantiers A/B/C existent-ils
//  (S027), et la Sollbesetzung porte-t-elle des noms (S028) ? Lecture seule,
//  aucune écriture — ce script ne crée rien, il mesure ce qui est déjà semé.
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

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const sortie = { quand: new Date().toISOString(), staging: STAGING };
  try {
    const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
    await c.page.waitForLoadState("domcontentloaded", { timeout: 90000 }).catch(() => {});
    const deadline = Date.now() + 90000;
    let texte = "";
    while (Date.now() < deadline) {
      texte = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
      if (texte && !/WIRD GELADEN/i.test(texte.slice(0, 60))) break;
      await c.page.waitForTimeout(1000);
    }
    sortie.build_servi = await lireBuild(c.page).catch(() => null);
    sortie.url_apres_chargement = c.page.url();

    const dir = dossierPreuve("remesure-24-10-chap6-s027-s028");
    await c.page.screenshot({ path: `${dir}/plan-initial.png`, fullPage: false }).catch(() => {});

    sortie.texte_plan_initial = await c.page.evaluate(() => (document.body.innerText || "").slice(0, 3000)).catch((e) => `ERREUR: ${e.message}`);

    // Chercher une trace des Baustellen A/B/C et de la semaine 02.11-06.11
    const corpsAB = sortie.texte_plan_initial || "";
    sortie.contient_baustelle_a = /\bA\b/.test(corpsAB);
    sortie.contient_02_11 = corpsAB.includes("02.11") || corpsAB.includes("2.11");
    sortie.contient_semaine_fin = /02\.11|03\.11|04\.11|05\.11|06\.11/.test(corpsAB);

    await fermerCompte(c);
  } catch (e) {
    sortie.erreur_fatale = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  console.log(JSON.stringify(sortie, null, 2));
}
main();
