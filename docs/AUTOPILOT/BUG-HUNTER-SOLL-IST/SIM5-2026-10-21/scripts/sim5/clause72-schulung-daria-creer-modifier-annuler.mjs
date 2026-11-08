// SIM5, 23.10 — clause 72 (Schulung von-bis/verrou/kosten payee),
// Verwaltung, sujet unique Daria Muster (sujet du jeu) : CREER une
// Schulung, la MODIFIER, puis l'ANNULER (supprimer -> Papierkorb,
// reversible via Rueckweg si jamais necessaire). Demande explicite du
// coordinateur, un script preparE SANS CONNEXION ce tour (node --check
// seulement) ; a rejouer au prochain creneau verwaltung.
//
// Repere de code (src/modules/verwaltung/components/VerwaltungBereich.jsx,
// SchulungenTab) : bouton "+ Schulung" (texte, pas d'ancre), formulaire
// Thema/Mitarbeiter(JosanWahl sans ancre)/Von/Bis/Stunden-Tag/Kosten/
// Baustelle/Bezahlt/Notiz, bouton "Speichern". Chaque ligne existante
// porte le MEME data-anker litteral "verwaltung-schulung-anlegen" (pas
// unique par ligne, seulement data-id) -- on la retrouve donc par le
// THEME, rendu unique avec un horodatage. Edition : bouton
// "verwaltung.schulung-bearbeiten" (crayon) sur la ligne. Suppression :
// bouton "verwaltung.schulung-loeschen" (corbeille), ouvre un frage()
// avec Grund OBLIGATOIRE, bouton "Entfernen" -- va au Papierkorb, pas une
// destruction definitive.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, navigieren } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("clause72-schulung-daria");
mkdirSync(DIR, { recursive: true });
const SUJET = "Daria Muster"; // sujet du jeu UNIQUEMENT, conforme CONSIGNES SS0 bis.
const THEME = `SIM5 TEST S1-bureau clause72 ${new Date().toISOString().replace(/[:.]/g, "-")}`;

async function attendreMenu(page, { tentatives = 15, pauseMs = 3000 } = {}) {
  for (let i = 0; i < tentatives; i++) {
    const n = await page.locator('[data-anker^="menue-eintrag-"]').count().catch(() => 0);
    if (n > 0) return true;
    await page.waitForTimeout(pauseMs);
  }
  return false;
}

/** Choisit une option dans une JosanWahl SANS ancre (champ Mitarbeiter de
 *  ce formulaire), identifiee par le texte de son <label>, cherchee dans
 *  `racine` (le formulaire ouvert, pour ne jamais confondre avec un autre
 *  champ "Mitarbeiter" ailleurs sur l'ecran). */
async function choisirJosanWahlParLabel(page, racine, labelTexte, optionTexte, { timeoutMs = 8000 } = {}) {
  const label = racine.locator("label", { hasText: labelTexte }).first();
  const knopf = label.locator(".jw-knopf").first();
  await knopf.click({ timeout: timeoutMs });
  const ariaControls = await knopf.getAttribute("aria-controls");
  if (!ariaControls) throw new Error(`JosanWahl "${labelTexte}" : aria-controls absent apres clic`);
  const blatt = page.locator(`#${CSS.escape(ariaControls)}`);
  await blatt.waitFor({ state: "visible", timeout: timeoutMs });
  const option = blatt.locator('[role="option"]', { hasText: optionTexte }).first();
  if (!(await option.count().catch(() => 0))) throw new Error(`JosanWahl "${labelTexte}" : option "${optionTexte}" introuvable dans la feuille`);
  await option.click({ timeout: timeoutMs });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/" });
  const r = { quand: new Date().toISOString(), compte: "p-rolle-verwaltung", sujet: SUJET, theme: THEME };
  try {
    // Lecon du 23.10 (einsatzleiter) : rechargement unique (Service Worker)
    // avant de mesurer quoi que ce soit, sinon le menu reste a 0 entree.
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch((e) => { r.reload_erreur = String(e.message || e); });
    r.menu_charge = await attendreMenu(c.page);
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("build_servi:", r.build_servi, "menu charge:", r.menu_charge);
    if (!r.menu_charge) {
      r.verdict_global = "ARRET : menu non charge apres reload -- BLOCKED_ENV, pas mesurable ce passage.";
      console.error(r.verdict_global);
    } else {
      const nav = await navigieren(c.page, "/schulungen");
      r.navigation = nav;
      if (!nav.ok) {
        r.verdict_global = `ARRET : navigation vers /schulungen a echoue -- ${nav.grund}`;
        console.error(r.verdict_global);
      } else {
        // ===== 1. CREER =====
        const creer = {};
        const boutonAjouter = c.page.locator("button", { hasText: "Schulung" }).first();
        creer.bouton_ajouter_trouve = await boutonAjouter.count().then((n) => n > 0).catch(() => false);
        if (!creer.bouton_ajouter_trouve) {
          r.verdict_global = "ARRET : bouton '+ Schulung' introuvable.";
        } else {
          await boutonAjouter.click({ timeout: 8000 });
          await c.page.waitForTimeout(500);
          const form = c.page.locator(".kf-item.blau").first();
          creer.form_ouvert = await form.count().then((n) => n > 0).catch(() => false);
          if (!creer.form_ouvert) {
            r.verdict_global = "ARRET : formulaire Schulung ne s'est pas ouvert apres le clic.";
          } else {
            await form.locator('label:has-text("Thema") input').first().fill(THEME);
            await choisirJosanWahlParLabel(c.page, form, "Mitarbeiter (leer = alle)", SUJET);
            await form.locator('label:has-text("Von") input[type="date"]').first().fill("2026-12-01");
            await form.locator('label:has-text("Kosten") input').first().fill("29.90");
            await c.page.screenshot({ path: join(DIR, "1-creer-formulaire-rempli.png"), clip: await form.boundingBox().then((b) => b || { x: 0, y: 0, width: 800, height: 400 }) }).catch(() => {});
            await c.page.locator("button", { hasText: "Speichern" }).first().click({ timeout: 8000 });
            await c.page.waitForTimeout(1500);

            const toastCreer = c.page.locator(".toast:visible, [role='alert']:visible").first();
            creer.toast = await toastCreer.count().then((n) => n > 0).catch(() => false) ? await toastCreer.innerText().catch(() => null) : null;
            const ligneApresCreation = c.page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: THEME }).first();
            creer.ligne_creee_visible = await ligneApresCreation.count().then((n) => n > 0).catch(() => false);
            if (creer.ligne_creee_visible) await ligneApresCreation.screenshot({ path: join(DIR, "1-creer-ligne-creee.png") }).catch(() => {});
            creer.verdict = creer.ligne_creee_visible ? "CREE : ligne visible avec le theme unique." : "ECHEC : ligne non retrouvee apres creation.";
            console.log("(1 creer):", creer.verdict, creer.toast ? `toast="${creer.toast}"` : "");
            r.creer = creer;

            if (creer.ligne_creee_visible) {
              // ===== 2. MODIFIER =====
              const modifier = {};
              const ligne = c.page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: THEME }).first();
              const boutonEdit = ligne.locator('[data-anker="verwaltung.schulung-bearbeiten"]');
              modifier.bouton_edit_trouve = await boutonEdit.count().then((n) => n > 0).catch(() => false);
              if (modifier.bouton_edit_trouve) {
                await boutonEdit.click({ timeout: 8000 });
                await c.page.waitForTimeout(500);
                const form2 = c.page.locator(".kf-item.blau").first();
                const champKosten = form2.locator('label:has-text("Kosten") input').first();
                modifier.kosten_avant = await champKosten.inputValue().catch(() => null);
                await champKosten.fill("49.90");
                await c.page.locator("button", { hasText: "Speichern" }).first().click({ timeout: 8000 });
                await c.page.waitForTimeout(1500);
                const ligneApresModif = c.page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: THEME }).first();
                modifier.texte_ligne_apres = await ligneApresModif.innerText().catch(() => null);
                modifier.kosten_modifiee = (modifier.texte_ligne_apres || "").includes("49,90") || (modifier.texte_ligne_apres || "").includes("49.90");
                if (await ligneApresModif.count().catch(() => 0)) await ligneApresModif.screenshot({ path: join(DIR, "2-modifier-ligne-apres.png") }).catch(() => {});
                modifier.verdict = modifier.kosten_modifiee ? "MODIFIE : nouveau montant (49,90) visible sur la ligne." : "A VERIFIER : montant attendu non retrouve tel quel dans le texte de la ligne (voir texte_ligne_apres).";
              } else {
                modifier.verdict = "ARRET : bouton d'edition introuvable sur la ligne.";
              }
              console.log("(2 modifier):", modifier.verdict);
              r.modifier = modifier;

              // ===== 3. ANNULER (supprimer -> Papierkorb, reversible) =====
              const annuler = {};
              const ligne3 = c.page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: THEME }).first();
              const boutonDelete = ligne3.locator('[data-anker="verwaltung.schulung-loeschen"]');
              annuler.bouton_delete_trouve = await boutonDelete.count().then((n) => n > 0).catch(() => false);
              if (annuler.bouton_delete_trouve) {
                await boutonDelete.click({ timeout: 8000 });
                await c.page.waitForTimeout(500);
                const motifBox = c.page.locator(".frage-box");
                annuler.boite_motif_ouverte = await motifBox.count().then((n) => n > 0).catch(() => false);
                if (annuler.boite_motif_ouverte) {
                  await motifBox.locator("textarea, input").first().fill("SIM5 S1-bureau : cycle de test créer/modifier/annuler, clause 72, sujet du jeu Daria Muster.");
                  await motifBox.locator("button", { hasText: /Entfernen/i }).first().click({ timeout: 8000 });
                  await c.page.waitForTimeout(1500);
                  const toastAnnuler = c.page.locator(".toast:visible, [role='alert']:visible").first();
                  annuler.toast = await toastAnnuler.count().then((n) => n > 0).catch(() => false) ? await toastAnnuler.innerText().catch(() => null) : null;
                  const ligneEncoreLa = c.page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: THEME });
                  annuler.ligne_encore_dans_liste_active = await ligneEncoreLa.count().then((n) => n > 0).catch(() => false);
                  annuler.verdict = annuler.ligne_encore_dans_liste_active
                    ? "ECHEC : la ligne est toujours dans la liste active apres la suppression."
                    : "ANNULE : la ligne a quitte la liste active (attendue au Papierkorb, reversible par Rueckweg si besoin).";
                } else {
                  annuler.verdict = "ARRET : boite de motif (frage) ne s'est pas ouverte.";
                }
              } else {
                annuler.verdict = "ARRET : bouton de suppression introuvable sur la ligne.";
              }
              console.log("(3 annuler):", annuler.verdict, annuler.toast ? `toast="${annuler.toast}"` : "");
              r.annuler = annuler;
            }
          }
        }
      }
    }
    r.verdict_global = r.verdict_global || "cf. r.creer, r.modifier, r.annuler";
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `resultat-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
