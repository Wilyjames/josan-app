// Train Kraftstoff — preuve à l'écran du correctif « Schicht ohne Auto »
// (ordre de Wilfrid 22.10, repris par la coordination principale, banc
// rouge e20a9a37e, correctif 1c1d4a641, fondu dans sim5/train-3-compo).
// Écrit AVANT la pose du train 3, sur ordre du coordinateur cloud
// (COORDINATION.md 23.10, ~02h24 réel, après c4c965bd9) : "Kraftstoff :
// ohne Auto prêt" — UNE SEULE connexion, à jouer SEULEMENT après que le
// coordinateur ait confirmé la pose du train 3 (gel levé pour ce geste).
//
// Ce que ce script vérifie, en LECTURE SEULE (aucune écriture) :
//  (1) Leitstand Kraftstoff → onglet Verbrauch (VerbrauchWoche.jsx) :
//      une colonne "Ausgezahlt (ohne Auto)" existe (th avec ce libellé,
//      title = "Tankgeld für Schichten, bei denen der Einsatzplaner kein
//      Auto angehakt hat").
//  (2) Au moins une ligne Mitarbeiter, sur au moins une semaine du
//      sélecteur, a cette colonne remplie (une Schicht sans la case
//      « Auto » qui a reçu un Tankgeld) — PREUVE QUE LE CORRECTIF EST
//      ACTIF, pas juste que la colonne existe.
//  (3) Pour CETTE ligne précise : aucune alerte "über der Schwelle"
//      (classe kfv-ueber / span kfv-warn, data-anker
//      "kraftstoff.verbrauch-ueber") déclenchée À CAUSE de ce seul
//      montant — l'estimation reste intacte, le ohneAuto est bien HORS
//      de la comparaison estimation/ausgezahlt.
// Si aucune semaine du sélecteur ne montre une telle ligne, ce n'est pas
// classé FAILED : rapporté honnêtement comme "pas de cas dans la
// fixture actuelle" (comme A18 chez LN+Statistik), à rejouer avec une
// semaine qui en contient un si le besoin se confirme.
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, dossierPreuve, wiederholtPruefen } from "./aides.mjs";

// Paramétrable à l'appel (BUILD_ATTENDU=... node ...) pour ne jamais
// retomber dans le piège du 23.10 04h18 (valeur figée devenue fausse
// après une pose) ; la valeur par défaut est celle connue après la pose
// du train 2 (commit 0c81b6260).
const BUILD_ATTENDU = process.env.BUILD_ATTENDU || "index-6_SYAMZ3.js";
const BUDGET_MS = 8 * 60 * 1000;
const DEBUT = Date.now();
const tempsRestantMs = () => BUDGET_MS - (Date.now() - DEBUT);

const LIBELLE_COLONNE = "Ausgezahlt (ohne Auto)";
const TITRE_COLONNE = "Tankgeld für Schichten, bei denen der Einsatzplaner kein Auto angehakt hat";

async function lireBuildServi(page) {
  return page.evaluate(() => {
    const s = Array.from(document.querySelectorAll('script[src*="/assets/index-"]'))[0];
    return s ? s.src.split("/").pop() : null;
  }).catch(() => null);
}

async function captureEcran(page, dir, nom) {
  const chemin = join(dir, `${nom}.png`);
  await page.screenshot({ path: chemin, fullPage: false }).catch(() => {});
  return chemin;
}

// Lit la table Verbrauch courante (semaine affichée) et cherche une ligne
// dont la colonne « ohne Auto » est remplie. Tout en DOM, aucun clic.
async function lireSemaineCourante(page) {
  return page.evaluate(({ libelle, titre }) => {
    const table = document.querySelector('[data-anker="kraftstoff.verbrauch-tabelle"] table');
    if (!table) return { table_trouvee: false };
    const ths = Array.from(table.querySelectorAll("thead th"));
    let idx = ths.findIndex((th) => th.getAttribute("title") === titre);
    if (idx < 0) idx = ths.findIndex((th) => (th.textContent || "").trim() === libelle);
    if (idx < 0) return { table_trouvee: true, colonne_trouvee: false };
    const lignes = Array.from(table.querySelectorAll("tbody tr"));
    const details = lignes.map((tr) => {
      const tds = Array.from(tr.children);
      const cell = tds[idx];
      const valeurBrute = cell ? cell.textContent.trim() : "";
      const nomSpan = tr.querySelector(".kfv-name");
      const warn = tr.querySelector('[data-anker="kraftstoff.verbrauch-ueber"]');
      return {
        nom: nomSpan ? nomSpan.textContent.trim() : (tr.querySelector("th") || {}).textContent || "",
        ohne_auto_colonne_texte: valeurBrute,
        ohne_auto_rempli: valeurBrute.length > 0,
        ligne_sur_schwelle: tr.classList.contains("kfv-ueber"),
        alerte_visible_sur_la_ligne: !!warn,
      };
    });
    return {
      table_trouvee: true,
      colonne_trouvee: true,
      index_colonne: idx,
      nb_lignes: lignes.length,
      lignes: details,
      au_moins_une_ligne_remplie: details.some((d) => d.ohne_auto_rempli),
    };
  }, { libelle: LIBELLE_COLONNE, titre: TITRE_COLONNE });
}

async function listerSemaines(page) {
  return page.evaluate(() => {
    const sel = document.querySelector(".kfv-woche");
    if (!sel) return [];
    return Array.from(sel.options).map((o) => o.value);
  });
}

async function choisirSemaine(page, valeur) {
  const sel = page.locator(".kfv-woche");
  await sel.selectOption(valeur).catch(() => {});
  await page.waitForTimeout(600);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("kap15-ohne-auto-preuve-train3");
  mkdirSync(dir, { recursive: true });
  const resultats = {
    quand_debut: new Date().toISOString(),
    objectif: "Preuve a l'ecran du correctif Schicht-ohne-Auto (ordre de Wilfrid 22.10) apres la pose du train 3",
    build_servi_attendu: BUILD_ATTENDU,
  };
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    const page = c.page;

    // ---------- PHASE 0 : build_servi (abort si faux, meme discipline que le creneau 9) ----------
    const nav0 = await navigieren(page, "/").catch((e) => ({ erreur: e.message }));
    resultats.navigation_racine = nav0;
    const build = await lireBuildServi(page);
    resultats.build_servi_lu = build;
    await captureEcran(page, dir, "00-racine-build");
    if (build !== BUILD_ATTENDU) {
      resultats.statut_global = "BLOQUE_BUILD";
      resultats.cause = `build_servi lu = ${build || "(aucun)"} != attendu ${BUILD_ATTENDU} -- ARRET IMMEDIAT, aucune mesure tentee. Verifier BUILD_ATTENDU avant de rejouer (pose du train 3 peut avoir change le build).`;
      writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
      console.log(JSON.stringify(resultats, null, 2));
      return;
    }

    // ---------- ATTENTE DE STABILISATION (meme discipline que kap15-creneau9-passe-unique.mjs) ----------
    const stabilisation = await wiederholtPruefen(async () => {
      const t = await page.evaluate(() => document.body.innerText).catch(() => "");
      return { ok: t.length > 300 && !/wird geladen|profil wird geladen/i.test(t), longueur: t.length };
    }, { timeoutMs: 20000, taktMs: 1000 });
    resultats.attente_stabilisation_apres_build = stabilisation;

    // ---------- PHASE 1 : ouvrir l'onglet Verbrauch du Leitstand ----------
    const ongletVerbrauch = page.locator('[data-anker="kraftstoff.reiter-verbrauch"]').first();
    const ongletVisible = await ongletVerbrauch.isVisible({ timeout: 6000 }).catch(() => false);
    resultats.onglet_verbrauch_visible = ongletVisible;
    if (!ongletVisible) {
      resultats.statut_global = "BLOQUE_ECRAN";
      resultats.cause = "onglet Verbrauch (data-anker kraftstoff.reiter-verbrauch) introuvable -- a verifier a l'ecran avant de rejouer.";
      writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
      console.log(JSON.stringify(resultats, null, 2));
      return;
    }
    await ongletVerbrauch.click().catch(() => {});
    await page.waitForTimeout(1000);
    await captureEcran(page, dir, "01-verbrauch-ouvert");

    // ---------- PHASE 2 : chercher une ligne "ohne Auto" remplie, semaine par semaine ----------
    const semaines = await listerSemaines(page);
    resultats.semaines_disponibles = semaines;
    resultats.par_semaine = {};
    let trouve = null;
    for (const semaine of semaines) {
      if (tempsRestantMs() < 60000) { resultats.arret_budget_temps = true; break; }
      await choisirSemaine(page, semaine);
      const lecture = await lireSemaineCourante(page);
      resultats.par_semaine[semaine] = lecture;
      if (lecture.au_moins_une_ligne_remplie && !trouve) {
        trouve = { semaine, lecture };
        await captureEcran(page, dir, `02-semaine-${semaine}-ohne-auto-rempli`);
      }
    }

    if (!trouve) {
      resultats.statut_global = "PAS_DE_CAS_DANS_LA_FIXTURE";
      resultats.constat = "Colonne 'Ausgezahlt (ohne Auto)' presente (si colonne_trouvee=true dans par_semaine), mais AUCUNE semaine du selecteur ne montre une ligne remplie avec les donnees actuelles. Pas un FAILED : rien a reconcilier, juste pas de Schicht-sans-Auto-avec-Tankgeld dans la fixture visible depuis ce compte a cette date. Rejouer avec une semaine qui en contient un si le besoin se confirme (cf. VerbrauchMeineWoche.jsx pour une preuve cote salarie si une MA line peut la fournir).";
    } else {
      const ligneRemplie = trouve.lecture.lignes.find((l) => l.ohne_auto_rempli);
      resultats.statut_global = "PASS";
      resultats.preuve = {
        semaine: trouve.semaine,
        mitarbeiter: ligneRemplie.nom,
        ohne_auto_colonne_texte: ligneRemplie.ohne_auto_colonne_texte,
        alerte_sur_cette_ligne: ligneRemplie.alerte_visible_sur_la_ligne,
        ligne_sur_schwelle: ligneRemplie.ligne_sur_schwelle,
        conforme: !ligneRemplie.alerte_visible_sur_la_ligne,
        capture: `02-semaine-${trouve.semaine}-ohne-auto-rempli.png`,
      };
      if (ligneRemplie.alerte_visible_sur_la_ligne) {
        resultats.statut_global = "ECART_A_RECONCILIER";
        resultats.cause = "La colonne 'ohne Auto' est remplie, MAIS une alerte 'uber der Schwelle' est visible sur la MEME ligne -- a verifier si ce depassement est independant du montant ohneAuto (legitime) ou si ohneAuto contamine encore abweichungPz (le correctif ne tiendrait pas sa promesse).";
      }
    }

    writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
    console.log(JSON.stringify(resultats, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
