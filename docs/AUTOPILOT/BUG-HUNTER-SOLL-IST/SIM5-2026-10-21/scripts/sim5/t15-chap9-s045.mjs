// ============================================================
//  T15 · CHAPITRE 9 · S045 — « L'AU manque puis arrive plus tard »
//  (Bureau → Abwesenheiten → Krankmeldung ohne AU-Bescheinigung → AU
//  nachreichen). Lu dans AbwesenheitenView.jsx (fonction AuFehlt,
//  lignes ~319-446) et abwesenheit/logic.js (krankOhneAU) AVANT d'écrire :
//    - krankOhneAU ne retient qu'une Krankmeldung EN VIGUEUR sans fileId.
//    - Le cas choisi : Daria Muster (M04), Krankmeldung du 2026-12-08,
//      saisie telefonisch par l'Einsatzleitung au chapitre précédent
//      (GENEHMIGT immédiatement, JAMAIS de fichier joint — le formulaire
//      téléphonique n'a pas de champ pièce) — un candidat propre, sans
//      créer une nouvelle déclaration pour ce seul test.
//    - L'avis « AU eingegangen » part vers « dispo:verwaltung » — lu via
//      la cloche (`schale-glocke-knopf` / `schale-glocke-panel`).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const dirAU = dossierPreuve("S045-AU");
  const cheminAU = join(dirAU, "au-nachreichen-exercice.pdf");
  writeFileSync(cheminAU, Buffer.from("%PDF-1.4\n% SIM5 chapitre 9 S045 — AU nachgereicht, aucune donnee reelle\n%%EOF\n"));

  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/abwesenheiten" });
  try {
    await navigieren(c.page, "/abwesenheiten");
    await c.page.locator('[data-anker="abwesenheiten"]').first().waitFor({ state: "attached", timeout: 20000 });
    // P01 — la bonne déclaration (Daria, 08.12.26) est retrouvée dans la liste.
    const ligne = c.page.locator(".kf-item", { hasText: "Daria Muster" }).filter({ hasText: "08.12.26" }).first();
    resultat.ligne_trouvee_avant = await ligne.count().then((n) => n > 0);
    resultat.texte_ligne_avant = await ligne.innerText().catch(() => null);
    if (resultat.ligne_trouvee_avant) {
      // P02 — AU nachreichen rattache la pièce et confirme le dépôt.
      await ligne.locator('input[type="file"]').setInputFiles(cheminAU);
      await wiederholtPruefen(async () => {
        const t = await toastDe(c.page);
        return { ok: !!t, toast: t };
      }, { timeoutMs: 15000, taktMs: 800 }).then((r) => { resultat.toast_apres_depot = r.toast; });
      await c.page.waitForTimeout(500);
      // N02 — pas de seconde déclaration : une seule ligne « Daria · 08.12.26 »
      // doit subsister (fileId posé la fait SORTIR de cette liste « ohne AU »,
      // donc le compte attendu ici est ZÉRO après dépôt, pas un doublon).
      await c.page.reload({ waitUntil: "domcontentloaded" });
      await navigieren(c.page, "/abwesenheiten");
      await c.page.locator('[data-anker="abwesenheiten"]').first().waitFor({ state: "attached", timeout: 20000 });
      const ligneApres = c.page.locator(".kf-item", { hasText: "Daria Muster" }).filter({ hasText: "08.12.26" });
      resultat.nb_lignes_ohne_au_apres = await ligneApres.count();
    }

    // P03 — Verwaltung retrouve l'avis « AU eingegangen » à la cloche.
    const glocheKnopf = c.page.locator('[data-anker="schale-glocke-knopf"]');
    resultat.cloche_presente = await glocheKnopf.count().then((n) => n > 0);
    if (resultat.cloche_presente) {
      await glocheKnopf.click();
      await c.page.waitForTimeout(600);
      const panneau = c.page.locator('[data-anker="schale-glocke-panel"]');
      await panneau.first().waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
      const panneauTexte = (await panneau.innerText().catch(() => "")).replace(/\s+/g, " ");
      resultat.avis_au_eingegangen_visible = /AU eingegangen/i.test(panneauTexte);
      resultat.avis_nomme_daria = resultat.avis_au_eingegangen_visible && /Daria/i.test(panneauTexte);
    }

    // P04 — personne/période/pièce comparées : relecture du dossier Verwaltung
    // (Urlaub/Krankmeldung je Mitarbeiter, même pièce que S037/chapitre 8).
    await navigieren(c.page, "/urlaubverw");
    await c.page.locator("table.tbl.vw-tbl tbody tr").first().waitFor({ state: "attached", timeout: 60000 }).catch(() => {});
    const josanWahlRoot = c.page.locator('[data-anker="verwaltung-urlaub-dossier-wahl"]');
    const estRacine = await josanWahlRoot.first().evaluate((e) => e.classList.contains("jw-knopf")).catch(() => false);
    const knopf = estRacine ? josanWahlRoot.first() : josanWahlRoot.locator(".jw-knopf").first();
    await knopf.click();
    await c.page.waitForTimeout(250);
    const id = await knopf.getAttribute("aria-controls");
    if (id) {
      const feuille = c.page.locator(`[id="${id}"]`);
      await feuille.first().waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
      await feuille.locator('[role="option"]', { hasText: "Daria Muster" }).first().click();
      await c.page.waitForTimeout(500);
      const panneau = c.page.locator(".ln-panel").first();
      resultat.dossier_daria_texte = await panneau.innerText().catch(() => null);
    }
  } catch (e) {
    resultat.erreur = e.message;
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }

  const dirJ = dossierPreuve("chap9-journal");
  const pfad = join(dirJ, `S045-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap9-s045 : ECHEC FATAL", e); process.exit(2); });
