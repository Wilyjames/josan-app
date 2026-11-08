// ============================================================
//  SIM5-2026-10-21 · TRAIN LOHN — recapture SURE de /abwesenheiten.
//
//  La premiere capture (fullPage) exposait la section « KRANKMELDUNG OHNE
//  AU-BESCHEINIGUNG » : 19 personnes REELLES du staging (hors des 5 sujets
//  du jeu) avec leur nom et leur duree d'absence maladie — violation directe
//  de CONSIGNES-SIM5.md §7. Supprimee avant tout commit. Ce script capture
//  SEULEMENT les elements utiles a la preuve : le bandeau d'annonce de regle,
//  et les trois sections « Urlaub (genehmigt) / Krank (bestaetigt) / Nicht
//  verfuegbar », qui ne portent QUE Cem Muster et Daria Muster (nos deux
//  sujets) a la date de cette mesure.
// ============================================================
import { chromium } from "@playwright/test";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/" });
    await navigieren(c.page, "/abwesenheiten");
    const attente = await wiederholtPruefen(async () => {
      const txt = await c.page.evaluate(() => (document.body.innerText || "")).catch(() => "");
      return { ok: !/wird geladen/i.test(txt) && txt.includes("ABWESENHEITEN") };
    }, { timeoutMs: 100000, taktMs: 1500 });
    if (!attente.ok) { console.error("ECRAN NON POSE, j'arrete :", JSON.stringify(attente)); process.exitCode = 2; return; }
    await c.page.waitForTimeout(500);
    const dir = dossierPreuve("absences-impact-paie");

    // Le bandeau d'annonce (hint) seul, sans la liste des Krankmeldungen.
    // ⚠ Un locator par texte sur "div" matche l'ANCETRE (toute la page) car
    // le texte est un sous-texte de tout conteneur parent : on cible la
    // classe CSS precise de l'element terminal (.hint), filtree par son
    // propre texte, pour ne jamais remonter plus haut que lui.
    const hint = c.page.locator(".hint", { hasText: "folgt den Regeln" }).first();
    const hintTrouve = await hint.count().catch(() => 0);
    if (hintTrouve) await hint.screenshot({ path: join(dir, "abwesenheiten-annonce-regle.png") }).catch(() => {});
    console.log("hint trouve:", hintTrouve);

    // Les trois familles de fin d'ecran : Urlaub (genehmigt), Krank
    // (bestaetigt), Nicht verfuegbar — chacune visee par son texte de titre
    // (le compte n'a jamais a scroller sur la liste intermediaire).
    for (const [titre, fichier] of [
      ["URLAUB (GENEHMIGT)", "abwesenheiten-urlaub-genehmigt.png"],
      ["KRANK (BESTÄTIGT)", "abwesenheiten-krank-bestaetigt.png"],
      ["NICHT VERFÜGBAR", "abwesenheiten-nicht-verfuegbar.png"],
    ]) {
      const sec = c.page.locator("section.sec", { hasText: titre }).first();
      const trouve = await sec.count().catch(() => 0);
      if (trouve) {
        await sec.scrollIntoViewIfNeeded().catch(() => {});
        await sec.screenshot({ path: join(dir, fichier) }).catch(() => {});
      }
    }
    console.log("captures sures ecrites dans", dir);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error(e); process.exit(2); });
