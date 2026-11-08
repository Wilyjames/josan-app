// ============================================================
//  T15 · CHAPITRE 9 · S045 — CONTRE-ÉPREUVE après un premier essai resté
//  sans effet visible (toast:null, la ligne reste dans « ohne AU » après
//  rechargement). Deux corrections avant tout verdict :
//   (a) attente LONGUE et interrogée (jusqu'à 60 s), comme pour le dépôt de
//       Vorlage du chapitre 8 (même famille de geste : fichier → app_state) —
//       pour départager un vrai défaut d'une lenteur.
//   (b) le panneau de la cloche, ouvert dans le premier essai pour vérifier
//       « AU eingegangen », n'avait jamais été refermé avant de naviguer
//       vers /urlaubverw — un bug de CE script, pas de l'app (le panneau
//       `nc-gruppe-h` reste au-dessus de tout le header et intercepte les
//       clics). Corrigé : fermeture explicite avant de poursuivre.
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
  const cheminAU = join(dirAU, "au-nachreichen-exercice-2.pdf");
  writeFileSync(cheminAU, Buffer.from("%PDF-1.4\n% SIM5 chapitre 9 S045 contre-epreuve, aucune donnee reelle\n%%EOF\n"));

  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/abwesenheiten" });
  try {
    await navigieren(c.page, "/abwesenheiten");
    await c.page.locator('[data-anker="abwesenheiten"]').first().waitFor({ state: "attached", timeout: 20000 });
    const ligne = c.page.locator(".kf-item", { hasText: "Daria Muster" }).filter({ hasText: "08.12.26" }).first();
    resultat.ligne_trouvee_avant = await ligne.count().then((n) => n > 0);
    resultat.nb_inputs_file_sur_la_ligne = await ligne.locator('input[type="file"]').count();
    if (resultat.ligne_trouvee_avant) {
      await ligne.locator('input[type="file"]').setInputFiles(cheminAU);
      // Attente LONGUE et interrogée (jusqu'à 60 s) : soit un toast, soit la
      // ligne elle-même disparaît de l'écran courant (krankOhneAU la filtre
      // dès que fileId est posé, sans attendre un rechargement).
      const r = await wiederholtPruefen(async () => {
        const t = await toastDe(c.page);
        const toujoursLa = await c.page.locator(".kf-item", { hasText: "Daria Muster" }).filter({ hasText: "08.12.26" }).count().then((n) => n > 0);
        return { ok: !!t || !toujoursLa, toast: t, disparue_sans_reload: !toujoursLa };
      }, { timeoutMs: 60000, taktMs: 2000 });
      resultat.resultat_apres_longue_attente = r;
      await c.page.reload({ waitUntil: "domcontentloaded" });
      await navigieren(c.page, "/abwesenheiten");
      await c.page.locator('[data-anker="abwesenheiten"]').first().waitFor({ state: "attached", timeout: 20000 });
      resultat.nb_lignes_ohne_au_apres_reload = await c.page.locator(".kf-item", { hasText: "Daria Muster" }).filter({ hasText: "08.12.26" }).count();
    }

    // Cloche — ouverte PUIS refermée avant de poursuivre (correctif).
    const glocheKnopf = c.page.locator('[data-anker="schale-glocke-knopf"]');
    if (await glocheKnopf.count()) {
      await glocheKnopf.click();
      await c.page.waitForTimeout(600);
      const panneau = c.page.locator('[data-anker="schale-glocke-panel"]');
      const panneauTexte = (await panneau.innerText().catch(() => "")).replace(/\s+/g, " ");
      resultat.avis_au_eingegangen_visible = /AU eingegangen/i.test(panneauTexte);
      resultat.avis_nomme_daria = resultat.avis_au_eingegangen_visible && /Daria/i.test(panneauTexte);
      // Fermeture explicite — Échap, puis vérification.
      await c.page.keyboard.press("Escape");
      await c.page.waitForTimeout(400);
      resultat.panneau_ferme = await panneau.count().then((n) => n === 0);
    }

    // P04 — dossier Verwaltung de Daria, SEULEMENT si le panneau est bien fermé.
    if (resultat.panneau_ferme !== false) {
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
        const panneauDossier = c.page.locator(".ln-panel").first();
        resultat.dossier_daria_texte = await panneauDossier.innerText().catch(() => null);
      }
    }
  } catch (e) {
    resultat.erreur = e.message;
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }

  const dirJ = dossierPreuve("chap9-journal");
  const pfad = join(dirJ, `S045-contre-epreuve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap9-s045-contre-epreuve : ECHEC FATAL", e); process.exit(2); });
