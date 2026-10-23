// ============================================================
//  SIM5-2026-10-21 · train Fahrgemeinschaft · S065 — préparation/exécution
//  du trajet manuel (onglet Fahrten, formulaire « Neue Fahrt »).
//
//  Source exacte (paket/02-SOLL-144-ETAPES.json#S065) : « Ajoutez le trajet
//  d'exercice lorsque la proposition ne convient pas. Choisissez conducteur,
//  véhicule, date, chantier, départ et passagers. Enregistrez puis ouvrez le
//  même trajet depuis les comptes du conducteur et des passagers. Ils
//  répondent avec les gestes qui leur sont présentés. »
//
//  CE SCRIPT NE JOUE QUE LA PART p-rolle-fahrgemeinschaft : créer le trajet
//  (conducteur, véhicule, date, chantier, départ) PUIS ajouter le passager
//  (+ Mitfahrer). La seconde moitié de S065 (ouvrir le même trajet depuis
//  les comptes du conducteur p-sim5-m0X et du passager p-sim5-m0X, « ils
//  répondent ») est HORS PERIMETRE de ce compte (règle d'exclusivité de
//  compte de la campagne) -- elle revient à S1-ma ou à chaque salarié,
//  jamais à p-rolle-fahrgemeinschaft.
//
//  GARDE-FOUS :
//  - DRY_RUN=1 par défaut (variable d'env) : remplit le formulaire SANS
//    cliquer "Anlegen" ni "Einsteigen". Il faut DRY_RUN=0 explicite pour
//    écrire réellement.
//  - Le sujet (conducteur ET passager) DOIT être un des 5 salariés du jeu
//    (§0 bis, règle du 21h09) -- sinon ARRET avant tout clic d'écriture.
//  - build_servi vérifié avant tout geste ; ARRET si non conforme.
//  - Capture scopée à la seule carte Fahrt créée, jamais à la liste
//    entière (CONSIGNES-SIM5.md §7).
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, hausInDerSeite } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const DRY_RUN = process.env.DRY_RUN !== "0";
const BUILD_ATTENDU = process.env.BUILD_ATTENDU || "index-6_SYAMZ3.js";

// Les 5 salariés du jeu -- aucune écriture n'est tentée pour un autre sujet.
const SUJETS_AUTORISES = new Set(["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"]);

const TRAJET = {
  date: "2026-11-03",
  baustelle: "Musterstadt B - imprévus",
  fahrerNom: "Cem Muster",
  fahrzeugTexte: "SIM5-VB",
  mitfahrerNom: "Daria Muster",
  plaetze: "3",
  abfahrtZeit: "07:00",
};

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

// Choisir une option JosanWahl. Ce geste est un CHANGEMENT D'ÉTAT LOCAL
// (React, formulaire non soumis) -- PAS une écriture serveur : il est donc
// toujours joué, DRY_RUN compris, pour que la preuve d'écran montre
// réellement la valeur choisie (remarque du coordinateur du 23.10 04h09
// UTC réel : une capture DRY_RUN qui montre encore « — Fahrer — » vide
// n'est pas une preuve que le choix fonctionne). Seuls les boutons qui
// ENVOIENT au serveur (Anlegen, Einsteigen, confirmation de suppression)
// restent gardés par DRY_RUN, plus bas dans main().
async function josanWahlChoisir(page, labelTexteExact, texteOption) {
  const label = page.locator("label", { hasText: labelTexteExact }).filter({ has: page.locator(".jw-knopf") }).first();
  const n = await label.count();
  if (!n) return { trouve: false };
  const knopf = label.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(300);
  const feuille = page.locator(".jw-blatt.jw-schwebt, .jw-blatt").first();
  const option = feuille.locator("button.jw-zeile", { hasText: texteOption }).first();
  const optionPresente = await option.count();
  if (!optionPresente) {
    await page.keyboard.press("Escape").catch(() => {});
    return { trouve: true, option_presente: false };
  }
  const gesperre = await option.isDisabled().catch(() => null);
  await option.click();
  await page.waitForTimeout(200);
  const texteApresChoix = await knopf.innerText().catch(() => null);
  return { trouve: true, option_presente: true, gesperre, texte_apres_choix: texteApresChoix };
}

async function main() {
  if (!SUJETS_AUTORISES.has(TRAJET.fahrerNom) || !SUJETS_AUTORISES.has(TRAJET.mitfahrerNom)) {
    console.error("fg-s065-prepare.mjs : sujet hors des 5 salaries du jeu -- ARRET avant toute connexion.");
    process.exit(2);
  }
  const hotes = supabaseHosts();
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("fg:s065-prepare" + (DRY_RUN ? ":dry" : ":ecriture"));
  const out = { dry_run: DRY_RUN, build_attendu: BUILD_ATTENDU, trajet_vise: TRAJET };
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    try {
      out.build_servi = await lireBuild(c.page);
      if (out.build_servi !== BUILD_ATTENDU) {
        out.arret = `build inattendu (${out.build_servi}), attendu ${BUILD_ATTENDU} -- ARRET, aucune ecriture.`;
        console.error(out.arret);
        writeFileSync(join(dossierPreuve("S065"), "s065-prepare-resultat.json"), JSON.stringify(out, null, 2));
        return;
      }
      await wiederholtPruefen(async () => {
        const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
        return { ok: !!h.haus, ...h };
      }, { timeoutMs: 90000, taktMs: 1000 });

      // Onglet Fahrten
      await c.page.locator('[data-anker="fg.reiter-fahrten"]').click();
      await c.page.waitForTimeout(800);

      // Date -> 2026-11-03
      const dateInput = c.page.locator('input[type="date"]').first();
      out.date_input_present = await dateInput.count();
      if (out.date_input_present) {
        await dateInput.fill(TRAJET.date);
        await dateInput.dispatchEvent("change").catch(() => {});
        await c.page.waitForTimeout(1200);
      }
      out.date_affichee = await c.page.evaluate(() => document.querySelector('input[type="date"]')?.value);

      // Confirmer que le chantier vise figure bien dans le datalist (lecture seule).
      out.baustelle_datalist_contient_cible = await c.page.evaluate((cible) => {
        const dl = document.getElementById("fg-baustellen");
        if (!dl) return null;
        return Array.from(dl.options).some((o) => o.value === cible);
      }, TRAJET.baustelle);

      // Remplir le formulaire « Neue Fahrt » (scopé à la carte, sans toucher
      // au reste de l'ecran).
      const carteNeueFahrt = c.page.locator(".uk-karte", { hasText: "Neue Fahrt" }).first();
      out.carte_neue_fahrt_presente = await carteNeueFahrt.count();
      if (out.carte_neue_fahrt_presente) {
        const champBaustelle = carteNeueFahrt.locator('input[list="fg-baustellen"]').first();
        await champBaustelle.fill(TRAJET.baustelle);

        out.fahrer_choix = await josanWahlChoisir(c.page, "Fahrer", TRAJET.fahrerNom);
        const carteApresFahrer = c.page.locator(".uk-karte", { hasText: "Neue Fahrt" }).first();
        out.fahrzeug_choix = await josanWahlChoisir(c.page, "Fahrzeug", TRAJET.fahrzeugTexte);

        const champPlaetze = carteApresFahrer.locator('input[type="number"]').first();
        await champPlaetze.fill(TRAJET.plaetze).catch(() => {});
        const champAbfahrt = carteApresFahrer.locator("label", { hasText: "Abfahrt" }).locator("input").first();
        await champAbfahrt.fill(TRAJET.abfahrtZeit).catch(() => {});

        out.formulaire_rempli = true;
        await carteApresFahrer.screenshot({ path: join(dossierPreuve("S065"), DRY_RUN ? "formulaire-rempli-dry.png" : "formulaire-rempli-avant-anlegen.png") }).catch(() => {});

        if (!DRY_RUN) {
          const boutonAnlegen = carteApresFahrer.locator("button", { hasText: "Anlegen" }).first();
          await boutonAnlegen.click();
          await c.page.waitForTimeout(1500);
          out.toast_apres_anlegen = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);

          // Carte de la Fahrt nouvellement créée, scopée par Baustelle.
          const carteFahrt = c.page.locator(".uk-karte", { hasText: TRAJET.baustelle }).filter({ hasNot: c.page.locator("label", { hasText: "Neue Fahrt" }) }).first();
          out.carte_fahrt_creee_presente = await carteFahrt.count();
          if (out.carte_fahrt_creee_presente) {
            await carteFahrt.screenshot({ path: join(dossierPreuve("S065"), "fahrt-creee.png") }).catch(() => {});
            const boutonMitfahrer = carteFahrt.locator("button", { hasText: "Mitfahrer" }).first();
            await boutonMitfahrer.click();
            await c.page.waitForTimeout(400);
            out.mitfahrer_choix = await josanWahlChoisir(c.page, "Mitarbeiter", TRAJET.mitfahrerNom);
            const boutonEinsteigen = carteFahrt.locator("button", { hasText: "Einsteigen" }).first();
            await boutonEinsteigen.click();
            await c.page.waitForTimeout(1200);
            out.toast_apres_einsteigen = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
            await carteFahrt.screenshot({ path: join(dossierPreuve("S065"), "fahrt-avec-mitfahrer.png") }).catch(() => {});

            // Relecture demandee par le coordinateur (23.10 05h08 UTC reel) :
            // ne jamais se fier a l'ecran optimiste apres une ecriture --
            // meme discipline que controle-motif-refus-stammdaten-einsatzleiter.mjs
            // (reconnexion/rechargement complet avant de conclure a une
            // persistance reelle). Rechargement complet de la page, puis
            // re-navigation (onglet Fahrten + date), puis relecture du
            // trajet DEPUIS LE SERVEUR (pas depuis l'etat React optimiste).
            await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch((e) => { out.relecture_erreur_reload = String(e.message || e); });
            await wiederholtPruefen(async () => {
              const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
              return { ok: !!h.haus, ...h };
            }, { timeoutMs: 60000, taktMs: 1000 });
            await c.page.locator('[data-anker="fg.reiter-fahrten"]').click();
            await c.page.waitForTimeout(800);
            const dateInputApresReload = c.page.locator('input[type="date"]').first();
            if (await dateInputApresReload.count()) {
              await dateInputApresReload.fill(TRAJET.date);
              await dateInputApresReload.dispatchEvent("change").catch(() => {});
              await c.page.waitForTimeout(1200);
            }
            const carteFahrtRelue = c.page.locator(".uk-karte", { hasText: TRAJET.baustelle }).filter({ hasNot: c.page.locator("label", { hasText: "Neue Fahrt" }) }).first();
            out.carte_fahrt_presente_apres_reload = await carteFahrtRelue.count();
            if (out.carte_fahrt_presente_apres_reload) {
              out.releture_apres_ecriture = {
                fakten_texte: await carteFahrtRelue.locator(".uk-fakten").innerText().catch(() => null),
                mitfahrer_present: (await carteFahrtRelue.locator("span", { hasText: TRAJET.mitfahrerNom }).count()) > 0,
                fahrer_present: (await carteFahrtRelue.locator("span", { hasText: TRAJET.fahrerNom }).count()) > 0,
              };
              await carteFahrtRelue.screenshot({ path: join(dossierPreuve("S065"), "fahrt-relue-apres-reload.png") }).catch(() => {});
            } else {
              out.releture_apres_ecriture = { arret: "carte introuvable apres rechargement complet -- l'ecriture n'a peut-etre pas persiste, ou le filtre date/Baustelle ne correspond plus." };
            }
            // La suite (nettoyage) agit desormais sur la carte RELUE après
            // rechargement, jamais sur la reference pre-reload.
            const carteFahrtPourNettoyage = out.carte_fahrt_presente_apres_reload ? carteFahrtRelue : carteFahrt;

            // Nettoyage demande par le coordinateur (decision deleguee,
            // 23.10 03h59 UTC reel) : a la fin, la Fahrt part au Papierkorb
            // (reversible -- jamais une suppression definitive).
            const boutonSupprimer = carteFahrtPourNettoyage.locator("button", { hasText: "🗑" }).first();
            out.bouton_supprimer_present = await boutonSupprimer.count();
            if (out.bouton_supprimer_present) {
              await boutonSupprimer.click();
              await c.page.waitForTimeout(500);
              const champGrund = c.page.locator("input.frage-voll").first();
              out.dialogue_suppression_present = await champGrund.count();
              if (out.dialogue_suppression_present) {
                await champGrund.fill("Test S065 SIM5 -- trajet d'exercice, retrait apres preuve d'ecran (p-rolle-fahrgemeinschaft).");
                const boutonConfirmer = c.page.locator("button.btn-prim", { hasText: "Papierkorb" }).first();
                if (!DRY_RUN) {
                  await boutonConfirmer.click();
                  await c.page.waitForTimeout(1200);
                  out.toast_apres_suppression = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
                } else {
                  await c.page.locator("button", { hasText: "Abbrechen" }).first().click().catch(() => {});
                  out.suppression_non_tentee_dry_run = true;
                }
              }
            }
          }
        }
      } else {
        out.arret = "carte « Neue Fahrt » introuvable -- ARRET.";
      }

      out.ecritures = ecritures;
    } finally {
      off();
      await fermerCompte(c);
    }
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("S065"), "s065-prepare-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error("fg-s065-prepare.mjs :", e.message); process.exit(2); });
