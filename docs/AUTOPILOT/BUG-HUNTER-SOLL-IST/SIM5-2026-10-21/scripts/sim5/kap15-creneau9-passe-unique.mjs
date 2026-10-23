// Train Kraftstoff — créneau 9 (00h00, fenêtre de 10 min narratives), UNE
// SEULE connexion, ordre du coordinateur cloud (COORDINATION.md 22h35,
// df123537d ; répartition 23h50, 998330ea5 ; 4e règle 23h55) et de
// CONSIGNES-SIM5.md §0 bis (23h45/23h50, mots de Wilfrid).
//
// Couvre, dans l'ordre de priorité : (0) build_servi (abort si faux),
// (1) Verbrauch / clause 523① + recherche d'un "Kraftstoffpostfach" dédié
// (523③), (2) les quatre règles Kraftstoff de Wilfrid (preuve à l'écran
// SEULEMENT, aucune correction), (3) si le temps le permet : Soll (Belege
// A/B/C, balayage des écrans jamais chargés).
//
// Budget de temps interne : referme la connexion avant la fin du créneau
// MEME si tout n'est pas fini (ABW-KRAFTSTOFF-* classé BLOQUE_TEMPS plutôt
// que de dépasser la fenêtre et risquer une collision avec le créneau 10).
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, dossierPreuve, toastsHolen, refusGelesen, wiederholtPruefen } from "./aides.mjs";

// Mis à jour après la pose du train 2 (23.10, 04h18 réel, commit 0c81b6260) :
// build_servi attendu est passé de index-Bm9QYjqY.js à index-6_SYAMZ3.js sur
// les deux mondes (staging et production).
const BUILD_ATTENDU = "index-6_SYAMZ3.js";
const BUDGET_MS = 8 * 60 * 1000; // 8 min de connexion max, marge avant la fin du créneau de 10 min
const DEBUT = Date.now();
const tempsRestantMs = () => BUDGET_MS - (Date.now() - DEBUT);
const assezDeTemps = (reserveMs) => tempsRestantMs() > reserveMs;

const SEMAINE_FINANCIERE = "2026-11-02"; // lundi KW45, calendrier figé (jamais octobre)
const PNG_1PX_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

function pngFichier(dir, nom, octetSupplementaire = 0) {
  const chemin = join(dir, nom);
  const base = Buffer.from(PNG_1PX_BASE64, "base64");
  // Rendre le fichier trivialement distinct (dateiId diffère déjà à chaque
  // upload via uid(), mais un octet de bourrage évite tout cache memoïsé
  // côté navigateur sur un nom de fichier répété).
  const buf = octetSupplementaire ? Buffer.concat([base, Buffer.from([octetSupplementaire])]) : base;
  writeFileSync(chemin, buf);
  return chemin;
}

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

async function ouvrirKraftstoffLeitstand(page, dir, resultats) {
  // Depuis la racine : chercher le menu/onglet Kraftstoff (le compte
  // p-rolle-kraftstoff doit y arriver directement, c'est son module).
  const essaiMenu = page.locator('text=Kraftstoff').first();
  if (await essaiMenu.isVisible({ timeout: 4000 }).catch(() => false)) {
    await essaiMenu.click().catch(() => {});
    await page.waitForTimeout(800);
  }
  resultats.leitstand_menu_trouve = await essaiMenu.isVisible({ timeout: 1000 }).catch(() => false);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("kap15-creneau9-passe-unique");
  mkdirSync(dir, { recursive: true });
  const resultats = {
    quand_debut: new Date().toISOString(),
    creneau: "9 (00h00 narratif), Soll + 523 + 4 regles Wilfrid (ABW-KRAFTSTOFF-ZWEITBELEG-01/-FREIGABE-01/-TREFFPUNKT-01/-DOPPELBELEG-01)",
    build_servi_attendu: BUILD_ATTENDU,
  };
  let c = null;
  try {
    c = await ouvrirCompte(browser, "p-rolle-kraftstoff");
    const page = c.page;

    // ---------- PHASE 0 : build_servi (porte d'entrée, abort si faux) ----------
    const nav0 = await navigieren(page, "/").catch((e) => ({ erreur: e.message }));
    resultats.navigation_racine = nav0;
    const build = await lireBuildServi(page);
    resultats.build_servi_lu = build;
    await captureEcran(page, dir, "00-racine-build");
    if (build !== BUILD_ATTENDU) {
      resultats.statut_global = "BLOQUE_BUILD";
      resultats.cause = `build_servi lu = ${build || "(aucun)"} != attendu ${BUILD_ATTENDU} -- ARRET IMMEDIAT, aucune mesure tentee au-dela de ce constat.`;
      writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
      console.log(JSON.stringify(resultats, null, 2));
      return;
    }

    // ---------- ATTENTE DE STABILISATION (correction du 22.10, creneau 9, tentative 4) ----------
    // La tentative precedente (BLANC-S1bis-002-CONTREVERIF-KRAFTSTOFF-4) est
    // restee bloquee sur l'ecran "Profil wird geladen ..." : build_servi lu
    // correctement, mais toute interaction suivante tentee TROP TOT (4s de
    // timeout seulement) pendant que l'app chargeait encore son profil.
    // Fuhrpark (chap11-creneau-relais-2.mjs, meme comptes.mjs#ouvrirCompte,
    // meme staging Small) attend PATIEMMENT via wiederholtPruefen (20s,
    // scrutee toutes les 1s, lecture passive de document.body.innerText,
    // sans declencher de nouvelle requete) que la page se stabilise AVANT
    // toute autre action -- c'est cette discipline qui manquait ici, pas un
    // probleme de garde reseau (comptes.mjs est identique dans les deux
    // scripts). Correction du SCRIPT seul, rien touche a l'app.
    const stabilisation = await wiederholtPruefen(async () => {
      const t = await page.evaluate(() => document.body.innerText).catch(() => "");
      return { ok: t.length > 300 && !/wird geladen|profil wird geladen/i.test(t), longueur: t.length };
    }, { timeoutMs: 20000, taktMs: 1000 });
    resultats.attente_stabilisation_apres_build = stabilisation;
    await captureEcran(page, dir, "00b-apres-stabilisation");

    // ---------- PHASE 1 : Verbrauch (clause 523①) + recherche Kraftstoffpostfach (523③) ----------
    resultats.phase1_verbrauch_523 = {};
    try {
      await ouvrirKraftstoffLeitstand(page, dir, resultats.phase1_verbrauch_523);
      const ongletVerbrauch = page.locator('text=Verbrauch').first();
      const okVerbrauch = await ongletVerbrauch.isVisible({ timeout: 4000 }).catch(() => false);
      resultats.phase1_verbrauch_523.onglet_verbrauch_visible = okVerbrauch;
      if (okVerbrauch) {
        await ongletVerbrauch.click().catch(() => {});
        await page.waitForTimeout(1000);
        await captureEcran(page, dir, "01-verbrauch-523-1");
        resultats.phase1_verbrauch_523.capture = "01-verbrauch-523-1.png";
        resultats.phase1_verbrauch_523.refus = await refusGelesen(page).catch(() => null);
      }
      // 523③ — un Kraftstoffpostfach DEDIE (distinct du panneau generaliste
      // Baustellen-Postfach) : recherche textuelle large sur l'ecran courant
      // et le menu, sans l'inventer.
      const texteKraftstoffpostfach = page.locator('text=Kraftstoffpostfach').first();
      resultats.phase1_verbrauch_523.kraftstoffpostfach_dedie_trouve =
        await texteKraftstoffpostfach.isVisible({ timeout: 2000 }).catch(() => false);
    } catch (e) {
      resultats.phase1_verbrauch_523.erreur = e.message;
    }

    // ---------- PHASE 2 : les 4 règles Kraftstoff de Wilfrid (preuve seule) ----------
    resultats.phase2_regles_wilfrid = {};

    // 2a — Anfragen : relever ce qui existe déjà (statuts), pour choisir une
    // carte "angenommen" (règle FREIGABE) sans inventer de donnée.
    if (assezDeTemps(4 * 60 * 1000)) {
      try {
        const ongletAnfragen = page.locator('text=Anfragen').first();
        if (await ongletAnfragen.isVisible({ timeout: 3000 }).catch(() => false)) {
          await ongletAnfragen.click().catch(() => {});
          await page.waitForTimeout(1000);
        }
        await captureEcran(page, dir, "02a-anfragen-liste");
        const cartes = page.locator('[data-anker="kraftstoff.anfrage"]');
        const nCartes = await cartes.count().catch(() => 0);
        resultats.phase2_regles_wilfrid.anfragen_liste = { nombre_cartes: nCartes, capture: "02a-anfragen-liste.png" };

        // ---- ABW-KRAFTSTOFF-FREIGABE-01 : chercher une carte "angenommen"
        //      avec le bouton "Freigegeben — Korrigieren".
        let carteFreigabe = null;
        for (let i = 0; i < nCartes; i++) {
          const carte = cartes.nth(i);
          const boutonKorrigieren = carte.locator('button:has-text("Korrigieren")').first();
          if (await boutonKorrigieren.isVisible({ timeout: 800 }).catch(() => false)) { carteFreigabe = carte; break; }
        }
        if (carteFreigabe) {
          const idAnfrage = await carteFreigabe.getAttribute("data-anfrage").catch(() => null);
          const avant = (await carteFreigabe.innerText().catch(() => "")).slice(0, 400);
          await carteFreigabe.locator('button:has-text("Korrigieren")').first().click().catch(() => {});
          await page.waitForTimeout(500);
          const champBetrag = carteFreigabe.locator('input.kf-betrag').first();
          const champGrund = carteFreigabe.locator('textarea.ta').first();
          const okChamps = await champBetrag.isVisible({ timeout: 2000 }).catch(() => false);
          let apres = null, toastsApres = [];
          if (okChamps) {
            const valeurAvant = await champBetrag.inputValue().catch(() => null);
            const nouveauMontant = (parseFloat(String(valeurAvant).replace(",", ".")) || 0) + 1; // changement réel, pas une re-saisie identique (court-circuit no-op documenté)
            await champBetrag.fill(String(nouveauMontant.toFixed(2)));
            await champGrund.fill("Preuve creneau 9 (22.10) — ABW-KRAFTSTOFF-FREIGABE-01, actualisation test montant+1€, aucune correction tentee.");
            await captureEcran(page, dir, "02b-freigabe-avant-enregistrement");
            await page.locator('button:has-text("Speichern")').first().click().catch(() => {});
            await page.waitForTimeout(1500);
            apres = (await carteFreigabe.innerText().catch(() => "")).slice(0, 400);
            toastsApres = await toastsHolen(page).catch(() => []);
            await captureEcran(page, dir, "02c-freigabe-apres-enregistrement");
            await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
            await page.waitForTimeout(1500);
            const carteApresReload = page.locator(`[data-anfrage="${idAnfrage}"]`).first();
            const apresReload = (await carteApresReload.innerText().catch(() => "")).slice(0, 400);
            await captureEcran(page, dir, "02d-freigabe-apres-reload");
            resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-FREIGABE-01"] = {
              anfrageId_teste: idAnfrage, avant, apres, apres_reload: apresReload, toasts: toastsApres,
              captures: ["02b-freigabe-avant-enregistrement.png", "02c-freigabe-apres-enregistrement.png", "02d-freigabe-apres-reload.png"],
              lecture: "Montant+etat actualises dans le MEME geste (un seul formulaire, un seul clic Speichern) -- a juger PASS/FAILED par relecture humaine des 3 captures (texte complet de la carte avant/apres/apres-reload).",
            };
          } else {
            resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-FREIGABE-01"] = { ok: false, cause: "bouton Korrigieren clique mais champ input.kf-betrag introuvable ensuite" };
          }
        } else {
          resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-FREIGABE-01"] = {
            ok: false, cause: "aucune carte Anfrage au statut 'angenommen' avec bouton Korrigieren visible dans la liste actuelle -- non testable sans donnee (ni PASS ni FAILED ni BLANC) ; code relu confirme l'existence de kraftstoffRepository.freigabeKorrigieren (repository.js ~1573) deja cable a l'ecran (LeitstandAnfragen.jsx:723), donc la fonction N'EST PAS absente.",
          };
        }
      } catch (e) {
        resultats.phase2_regles_wilfrid.anfragen_erreur = e.message;
      }
    } else {
      resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-FREIGABE-01"] = { ok: false, cause: "BLOQUE_TEMPS avant tentative" };
    }

    // ---- ABW-KRAFTSTOFF-ZWEITBELEG-01 : deux Belege sur le MEME chantier (Postfach direct).
    if (assezDeTemps(3 * 60 * 1000)) {
      try {
        const navPlan = await navigieren(page, "/plan").catch((e) => ({ erreur: e.message }));
        const champDate = page.locator('input[type="date"]').first();
        if (await champDate.isVisible({ timeout: 3000 }).catch(() => false)) {
          await champDate.fill(SEMAINE_FINANCIERE);
          await champDate.press("Enter").catch(() => {});
          await page.waitForTimeout(800);
        }
        const nomChantier = "Musterstadt A";
        const bloc = page.locator(`text=${nomChantier}`).first();
        const blocVisible = await bloc.isVisible({ timeout: 5000 }).catch(() => false);
        if (!blocVisible) throw new Error(`bloc du chantier "${nomChantier}" introuvable sur la semaine ${SEMAINE_FINANCIERE}`);

        const resultatsZweitbeleg = { chantier: nomChantier, depots: [] };
        for (const [i, cfg] of [
          { montant: "30,00", note: "ZWEITBELEG-TEST-1 — creneau 9" },
          { montant: "12,34", note: "ZWEITBELEG-TEST-2 — creneau 9" },
        ].entries()) {
          const boutonPostfach = page.locator('button[title*="Baustellen-Postfach"]').first();
          const okBouton = await boutonPostfach.isVisible({ timeout: 5000 }).catch(() => false);
          if (!okBouton) { resultatsZweitbeleg.depots.push({ i, ok: false, cause: "bouton Postfach introuvable" }); break; }
          await boutonPostfach.click();
          await page.waitForTimeout(700);
          const champBetrag = page.locator('input.w-betrag, input[placeholder="0,00"]').first();
          const okBetrag = await champBetrag.isVisible({ timeout: 4000 }).catch(() => false);
          if (!okBetrag) { resultatsZweitbeleg.depots.push({ i, ok: false, cause: "champ Betrag introuvable" }); await page.keyboard.press("Escape").catch(() => {}); continue; }
          await champBetrag.fill(cfg.montant);
          const champNotiz = page.locator('input[placeholder*="Diesel"]').first();
          if (await champNotiz.isVisible({ timeout: 1500 }).catch(() => false)) await champNotiz.fill(cfg.note);
          const inputFichier = page.locator('[data-anker="kraftstoff-postfach-hochladen"]').locator("xpath=preceding-sibling::input[@type='file']").first();
          const champFichier = (await inputFichier.count()) ? inputFichier : page.locator('input[type="file"][accept*="image"]').first();
          await champFichier.setInputFiles(pngFichier(dir, `tankbeleg-zweitbeleg-${i}.png`, i + 1));
          await page.waitForTimeout(1500);
          const toasts = await toastsHolen(page).catch(() => []);
          await captureEcran(page, dir, `03${i === 0 ? "a" : "b"}-zweitbeleg-depot-${i}`);
          resultatsZweitbeleg.depots.push({ i, ok: true, toasts, capture: `03${i === 0 ? "a" : "b"}-zweitbeleg-depot-${i}.png` });
          await page.keyboard.press("Escape").catch(() => {});
          await page.waitForTimeout(400);
        }
        // Relecture après rechargement complet — CONSIGNES §5.
        await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await page.waitForTimeout(1800);
        const champDate2 = page.locator('input[type="date"]').first();
        if (await champDate2.isVisible({ timeout: 3000 }).catch(() => false)) {
          await champDate2.fill(SEMAINE_FINANCIERE);
          await champDate2.press("Enter").catch(() => {});
          await page.waitForTimeout(800);
        }
        const boutonPostfachApres = page.locator('button[title*="Baustellen-Postfach"]').first();
        if (await boutonPostfachApres.isVisible({ timeout: 5000 }).catch(() => false)) {
          await boutonPostfachApres.click();
          await page.waitForTimeout(700);
          await captureEcran(page, dir, "03c-zweitbeleg-apres-reload-postfach");
          resultatsZweitbeleg.capture_apres_reload = "03c-zweitbeleg-apres-reload-postfach.png";
        }
        resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-ZWEITBELEG-01"] = resultatsZweitbeleg;
      } catch (e) {
        resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-ZWEITBELEG-01"] = { ok: false, erreur: e.message };
      }
    } else {
      resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-ZWEITBELEG-01"] = { ok: false, cause: "BLOQUE_TEMPS avant tentative" };
    }

    // ---- ABW-KRAFTSTOFF-DOPPELBELEG-01 : deux Belege IDENTIQUES (meme chantier,
    //      meme montant, meme note) -- un vrai doublon, voir si l'ecran le signale.
    if (assezDeTemps(2 * 60 * 1000)) {
      try {
        const nomChantier = "Musterstadt B";
        const bloc = page.locator(`text=${nomChantier}`).first();
        if (await bloc.isVisible({ timeout: 5000 }).catch(() => false)) {
          const resultatsDoppel = { chantier: nomChantier, depots: [] };
          for (let i = 0; i < 2; i++) {
            const boutonPostfach = page.locator('button[title*="Baustellen-Postfach"]').first();
            if (!(await boutonPostfach.isVisible({ timeout: 4000 }).catch(() => false))) break;
            await boutonPostfach.click();
            await page.waitForTimeout(700);
            const champBetrag = page.locator('input.w-betrag, input[placeholder="0,00"]').first();
            if (!(await champBetrag.isVisible({ timeout: 3000 }).catch(() => false))) { await page.keyboard.press("Escape").catch(() => {}); continue; }
            await champBetrag.fill("25,00");
            const champNotiz = page.locator('input[placeholder*="Diesel"]').first();
            if (await champNotiz.isVisible({ timeout: 1500 }).catch(() => false)) await champNotiz.fill("DOPPELBELEG-TEST — creneau 9, meme montant meme chantier");
            const inputFichier = page.locator('[data-anker="kraftstoff-postfach-hochladen"]').locator("xpath=preceding-sibling::input[@type='file']").first();
            const champFichier = (await inputFichier.count()) ? inputFichier : page.locator('input[type="file"][accept*="image"]').first();
            await champFichier.setInputFiles(pngFichier(dir, `tankbeleg-doppel-${i}.png`, 10 + i));
            await page.waitForTimeout(1500);
            const toasts = await toastsHolen(page).catch(() => []);
            await captureEcran(page, dir, `04${i === 0 ? "a" : "b"}-doppelbeleg-depot-${i}`);
            resultatsDoppel.depots.push({ i, toasts, capture: `04${i === 0 ? "a" : "b"}-doppelbeleg-depot-${i}.png` });
            await page.keyboard.press("Escape").catch(() => {});
            await page.waitForTimeout(400);
          }
          resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-DOPPELBELEG-01"] = resultatsDoppel;
        } else {
          resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-DOPPELBELEG-01"] = { ok: false, cause: `bloc ${nomChantier} introuvable` };
        }
      } catch (e) {
        resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-DOPPELBELEG-01"] = { ok: false, erreur: e.message };
      }
    } else {
      resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-DOPPELBELEG-01"] = { ok: false, cause: "BLOQUE_TEMPS avant tentative" };
    }

    // ---- ABW-KRAFTSTOFF-TREFFPUNKT-01 : la creation d'une Tankanfrage (choix
    //      du chantier) est cote MITARBEITER (KraftstoffBereich.jsx -> "Neue
    //      Anfrage", bouton desactive si nurLesen) -- JAMAIS testable avec le
    //      compte p-rolle-kraftstoff (role gestionnaire, pas MA) sans ouvrir
    //      un AUTRE compte (interdit). Code relu AVANT cette passe : aucune
    //      occurrence de "Treffpunkt" dans tout src/modules/kraftstoff/ --
    //      constat fort de BLANC a construire, mais la preuve reste a l'ECRAN
        // de la carte Anfrage (detail) cote gestionnaire, jamais de l'inventer.
    resultats.phase2_regles_wilfrid["ABW-KRAFTSTOFF-TREFFPUNKT-01"] = {
      ok: null,
      cause: "NON TESTABLE avec le compte p-rolle-kraftstoff : la saisie d'une Tankanfrage (choix du chantier) est l'ecran MITARBEITER (KraftstoffBereich.jsx, bouton + Neue Anfrage, desactive en nurLesen) -- ouvrir un compte MA est interdit (une session = un compte). Delegation necessaire a une ligne MA (comme S073), a consigner dans DEMANDES-MA.jsonl.",
      indice_code: "grep -rn Treffpunkt src/modules/kraftstoff/ -> AUCUNE occurrence (lu avant cette passe) -- tres probablement BLANC a construire, a confirmer par l'ecran MA quand delegue.",
    };

    // ---------- PHASE 3 : si le temps le permet, balayage des ecrans jamais charges ----------
    if (assezDeTemps(90 * 1000)) {
      resultats.phase3_balayage_ecarte = {};
      for (const onglet of ["Belege", "Zuordnung", "Rückzahlungen", "Bericht"]) {
        if (!assezDeTemps(30 * 1000)) { resultats.phase3_balayage_ecarte[onglet] = "BLOQUE_TEMPS"; continue; }
        try {
          const lien = page.locator(`text=${onglet}`).first();
          if (await lien.isVisible({ timeout: 2500 }).catch(() => false)) {
            await lien.click().catch(() => {});
            await page.waitForTimeout(900);
            const nomFichier = `05-${onglet.toLowerCase().replace(/[^a-z]/g, "")}`;
            await captureEcran(page, dir, nomFichier);
            resultats.phase3_balayage_ecarte[onglet] = { visible: true, capture: `${nomFichier}.png` };
          } else {
            resultats.phase3_balayage_ecarte[onglet] = { visible: false };
          }
        } catch (e) {
          resultats.phase3_balayage_ecarte[onglet] = { erreur: e.message };
        }
      }
    } else {
      resultats.phase3_balayage_ecarte = "BLOQUE_TEMPS_GLOBAL";
    }

    resultats.statut_global = "CONNEXION_MENEE_A_BIEN";
    resultats.temps_total_ms = Date.now() - DEBUT;
  } catch (e) {
    resultats.statut_global = "ERREUR";
    resultats.erreur = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
    resultats.quand_fin = new Date().toISOString();
    writeFileSync(join(dir, "rapport.json"), JSON.stringify(resultats, null, 2) + "\n");
    console.log(JSON.stringify(resultats, null, 2));
  }
}
main().catch((e) => { console.error("ECHEC:", e.message); process.exit(1); });
