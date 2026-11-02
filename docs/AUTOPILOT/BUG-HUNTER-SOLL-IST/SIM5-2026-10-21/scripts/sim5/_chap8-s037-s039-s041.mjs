// ============================================================
//  S1-bureau · CHAPITRE 8 — « B reçoit une demande de congé »
//  S037 (Verwaltung prépare le compte/modèle), S039 (précision + refus
//  distinct), S041 (storno/reprise). Les trois sur mes comptes
//  (verwaltung/chefin/teamleiter) seulement. S038 (auto-service du
//  salarié) et le volet Einsatzleitung de S040/S041 restent DELEGUES
//  (hors de mon périmètre de compte).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const DIR = dossierPreuve("chap8-s037-s039-s041");

async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

/** Même recette que chap8-9-semis-absences.mjs#josanWahlParLabel : le bouton
 *  `.jw-knopf` porte `aria-controls` dès l'ouverture (JosanWahl.jsx:234), la
 *  feuille se pose en portail (createPortal) donc hors de l'arbre du
 *  bouton — on la retrouve par cet id. */
async function josanWahlParLabel(page, labelTexte, cibleTexte, { timeoutMs = 8000 } = {}) {
  const label = page.locator("label", { hasText: labelTexte }).first();
  const knopf = label.locator(".jw-knopf").first();
  return ouvrirEtChoisir(page, knopf, cibleTexte, { timeoutMs, nomPourErreur: labelTexte });
}

/** Même geste, quand le JosanWahl porte directement un `data-anker` (pas de
 *  <label> englobant à lui lire) — ex. verwaltung-urlaub-dossier-wahl,
 *  JosanWahl.jsx:233 ({...reste} dépose data-anker sur le bouton lui-même). */
async function josanWahlParAncre(page, ancre, cibleTexte, { timeoutMs = 8000 } = {}) {
  const knopf = page.locator(`[data-anker="${ancre}"]`).first();
  return ouvrirEtChoisir(page, knopf, cibleTexte, { timeoutMs, nomPourErreur: ancre });
}

async function ouvrirEtChoisir(page, knopf, cibleTexte, { timeoutMs = 8000, nomPourErreur = "" } = {}) {
  await knopf.waitFor({ state: "visible", timeout: timeoutMs });
  await knopf.click();
  await page.waitForTimeout(250);
  const id = await knopf.getAttribute("aria-controls");
  if (!id) return { ok: false, grund: `aria-controls absent après clic sur « ${nomPourErreur} »` };
  const blatt = page.locator(`[id="${id}"]`);
  const ouverte = await blatt.first().waitFor({ state: "visible", timeout: timeoutMs }).then(() => true).catch(() => false);
  if (!ouverte) return { ok: false, grund: `la feuille de « ${nomPourErreur} » ne s'est pas ouverte` };
  const option = blatt.locator('[role="option"]', { hasText: cibleTexte }).first();
  const trouve = await option.count().then((n) => n > 0);
  if (!trouve) { await knopf.click().catch(() => {}); return { ok: false, grund: `option « ${cibleTexte} » introuvable sous « ${nomPourErreur} »` }; }
  await option.click();
  return { ok: true };
}

async function telefonischErfassen(page, { nom, typ, von, bis, notiz }) {
  const o = {};
  await navigieren(page, "/antr");
  const sec = page.locator('[data-anker="verwaltung-abwesenheit-telefonisch"]');
  await sec.first().waitFor({ state: "attached", timeout: 150000 });
  const bouton = sec.getByRole("button", { name: /Abwesenheit erfassen/ });
  if (await bouton.count()) await bouton.click();
  await page.waitForTimeout(400);
  o.choix_nom = await josanWahlParLabel(page, "Mitarbeiter", nom);
  const labelArt = typ === "krank" ? "Krankmeldung" : "Urlaub";
  o.choix_art = await josanWahlParLabel(page, "Art", labelArt);
  await sec.locator('label', { hasText: "von" }).locator('input[type="date"]').fill(von);
  await sec.locator('label', { hasText: "bis" }).locator('input[type="date"]').fill(bis || von);
  await sec.locator('.tel-notiz input').fill(notiz);
  await page.waitForTimeout(300);
  await sec.getByRole("button", { name: /Erfassen/ }).click();
  await page.waitForTimeout(5000);
  o.toast = await toastDe(page);
  return o;
}

function trouverLigne(page, { nom, typ }) {
  return page.locator(`[data-anker="teamleiter-antrag-urlaub"][data-typ="${typ}"]`, { hasText: nom }).first();
}

// ---------------------------------------------------------------
//  S037 — sous p-rolle-verwaltung : le compte Urlaub des cinq MA, une
//  correction bearbeiten/Speichern, le dépôt de la Vorlage officielle.
// ---------------------------------------------------------------
async function s037(page, r) {
  const o = {};
  const nav = await navigieren(page, "/urlaubverw");
  o.nav = nav;
  if (!nav.ok) { r.S037 = o; return; }
  // Deux passes anterieures ont bloque EXACTEMENT sur cette table (150s
  // chacune) — saturation suspectee (COORDINATION.md 15h50), pas forcement
  // permanente : UN reload (qui repaie le cout mais peut tomber sur un
  // lot de requetes moins sature) avant d'abandonner pour de bon.
  const tbl = page.locator('table.tbl.vw-tbl tbody tr').first();
  const premierEssai = await tbl.waitFor({ state: "attached", timeout: 150000 }).then(() => true).catch(() => false);
  o.premier_essai_table_ok = premierEssai;
  if (!premierEssai) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(page, "/urlaubverw");
    await tbl.waitFor({ state: "attached", timeout: 150000 });
  }

  // P01 — le dossier PAR MITARBEITER distingue droit/pris/report : relevé
  // des cinq, par le sélecteur du dossier individuel (data-anker direct sur
  // le bouton, VerwaltungBereich.jsx:1947 — pas de <label> à lui lire).
  const noms = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
  o.comptes_releves = {};
  for (const nom of noms) {
    const choix = await josanWahlParAncre(page, "verwaltung-urlaub-dossier-wahl", nom);
    if (!choix.ok) { o.comptes_releves[nom] = { erreur: choix.grund }; continue; }
    await page.waitForTimeout(500);
    // Le dossier (titre + sélecteur + IIFE de la fiche, VerwaltungBereich.jsx
    // :1942-2130) est le PREMIER `.ln-panel` de cet onglet — le bloc Vorlage
    // au-dessus (ligne 1920) est un simple `.kf-item-z`, pas un `.ln-panel`.
    const panneau = page.locator(".ln-panel").first();
    o.comptes_releves[nom] = await panneau.innerText().catch(() => null);
  }

  // P02 — bearbeiten/Speichern : une ligne existante (Alice Muster), on
  // RÉENREGISTRE LES MÊMES VALEURS (aucune figure réelle du jeu modifiée :
  // d'autres trains — Lohn — lisent ce compte, une valeur inventée le
  // fausserait pour eux). Ce qui est prouvé ici est le ROND-TRIP
  // bearbeiten->Speichern->persistance, pas un nouveau chiffre.
  const ligneAlice = page.locator("tr", { hasText: "Alice Muster" }).first();
  const avant = {
    anspruch: await ligneAlice.locator('td[data-lbl]').nth(1).innerText().catch(() => null),
    genommen: await ligneAlice.locator('td[data-lbl]').nth(2).innerText().catch(() => null),
    uebertrag: await ligneAlice.locator('td[data-lbl]').nth(3).innerText().catch(() => null),
  };
  o.alice_avant = avant;
  const btnBearbeiten = ligneAlice.locator('[data-anker="verwaltung-urlaubskonto-bearbeiten"]');
  o.bearbeiten_visible = await btnBearbeiten.count().then((n) => n > 0);
  if (o.bearbeiten_visible) {
    await btnBearbeiten.click();
    await page.waitForTimeout(300);
    // Les champs se relisent tels quels : on clique Speichern SANS rien
    // changer (le rond-trip prouve la persistance, pas une correction
    // inventée). Le bouton porte "✓ Speichern" (VerwaltungBereich.jsx:2103),
    // pas le mot seul — d'où le motif sans ancrage de début/fin.
    await ligneAlice.getByRole("button", { name: /Speichern/ }).click();
    o.toast_speichern = await toastDe(page);
    await page.waitForTimeout(500);
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await navigieren(page, "/urlaubverw");
  await page.locator('table.tbl.vw-tbl tbody tr').first().waitFor({ state: "attached", timeout: 150000 });
  const ligneAliceApres = page.locator("tr", { hasText: "Alice Muster" }).first();
  o.alice_apres_reload = {
    anspruch: await ligneAliceApres.locator('td[data-lbl]').nth(1).innerText().catch(() => null),
    genommen: await ligneAliceApres.locator('td[data-lbl]').nth(2).innerText().catch(() => null),
    uebertrag: await ligneAliceApres.locator('td[data-lbl]').nth(3).innerText().catch(() => null),
  };
  o.p02_persistance_identique = JSON.stringify(avant) === JSON.stringify(o.alice_apres_reload);

  // P03 — la Vorlage officielle : dépôt d'un petit fichier d'exercice,
  // nommé comme tel (aucune donnée réelle), puis relu.
  const inputVorlage = page.locator('input[type="file"]').first();
  const cheminTest = join(DIR, "vorlage-exercice.pdf");
  writeFileSync(cheminTest, Buffer.from("%PDF-1.4\n% SIM5 exercice S037 — fichier d'essai, aucune donnee reelle\n%%EOF\n"));
  await inputVorlage.setInputFiles(cheminTest).catch((e) => { o.vorlage_erreur = e.message; });
  await page.waitForTimeout(3000);
  o.vorlage_toast = await toastDe(page);
  o.vorlage_visible_apres = await page.locator("button", { hasText: "vorlage-exercice" }).count().then((n) => n > 0).catch(() => null);

  // P04 / N01 / N02 — changement d'année : BLANC NOMME, pas simule par une
  // horloge truquee (interdit absolu des consignes). La fixture joue en
  // 2026, aucun palier annuel n'est traversé dans la fenêtre du jeu.
  o.p04_changement_annee = "BLANC NOMME, PAS UN ECHEC : le changement d'annee ne peut pas se simuler en changeant l'horloge du poste (interdit par CONSIGNES-SIM5.md section 6 et par le texte meme de S037.N02). La periode jouee par SIM5 (KW45 2026) ne traverse aucun palier annuel reel. A reprendre si/quand la campagne atteint reellement un 31.12/01.01.";

  r.S037 = o;
}

// ---------------------------------------------------------------
//  S039 (volet Verwaltung) — la saisie telefonisch des trois cas.
// ---------------------------------------------------------------
async function s039Verwaltung(page, r) {
  const o = {};
  // Cas 1 : refus motive sur une periode DISTINCTE (Elena Beispiel, date
  // d'exercice propre, sans collision avec aucune autre ligne).
  o.refus_elena = await telefonischErfassen(page, { nom: "Elena Beispiel", typ: "urlaub", von: "2026-11-23", bis: "2026-11-24", notiz: "SIM5 chapitre 8 (S039) — cas destine a un refus motive sur periode distincte" });
  // Cas 2 : un second Urlaub qui CHEVAUCHE celui deja GENEHMIGT de Cem
  // Muster (2026-11-10, pose par la session jumelle) — seul mecanisme
  // reel de l'app pour la "precision demandee" (abwesenheitUeberschneidung
  // -> rueckfrage automatique, pas un bouton de question libre : verifie
  // par lecture de code, App.jsx:13427-13448).
  o.chevauchement_cem = await telefonischErfassen(page, { nom: "Cem Muster", typ: "urlaub", von: "2026-11-10", bis: "2026-11-10", notiz: "SIM5 chapitre 8 (S039) — second Urlaub volontairement chevauchant, pour declencher la Rueckfrage automatique" });
  // Cas 3 : un Urlaub simple pour Benoit Muster, destine a etre GENEHMIGT
  // puis STORNIERT (S041), sur une periode d'exercice propre.
  o.pour_storno_benoit = await telefonischErfassen(page, { nom: "Benoit Muster", typ: "urlaub", von: "2026-11-25", bis: "2026-11-25", notiz: "SIM5 chapitre 8 (S041) — destine a etre accorde puis annule pour prouver le storno" });
  r.S039_saisie = o;
}

// ---------------------------------------------------------------
//  Decisions chefin — in Pruefung, refus motive, approbation qui
//  declenche la Rueckfrage, approbation puis storno.
// ---------------------------------------------------------------
async function decisionsChefin(page, r) {
  const o = {};
  // Mesure du 22.10 (ce passage) : le premier chargement complet de l'app
  // (tous les `app_state` depuis ce conteneur cloud) prend jusqu'a 90-95 s.
  // UN `page.reload()` repaie ce cout EN ENTIER — donc UN SEUL en fin de
  // passage (persistance vraie), jamais entre deux decisions : entre deux
  // gestes de la MEME session, l'etat React deja mis a jour par `setStatus`
  // suffit a lire ce que l'ecran affiche reellement, sans repayer la charge.
  await navigieren(page, "/antr");
  await page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });

  // --- Elena : in Pruefung, PUIS Ablehnen motive (S039.P02, P05) ---
  const ligneElena = trouverLigne(page, { nom: "Elena Beispiel", typ: "urlaub" });
  o.elena_ligne_trouvee = await ligneElena.count().then((n) => n > 0);
  if (o.elena_ligne_trouvee) {
    await ligneElena.getByRole("button", { name: /in Prüfung/ }).click().catch(() => {});
    await page.waitForTimeout(3000);
    o.elena_toast_in_pruefung = await toastDe(page);
    const ligneElenaReprise = trouverLigne(page, { nom: "Elena Beispiel", typ: "urlaub" });
    o.elena_statut_apres_in_pruefung = await ligneElenaReprise.innerText().catch(() => null);
    // Le refus : la boite `frage()` s'ouvre au clic "Ablehnen" (antragAblehnen,
    // App.jsx:13394) — okLabel y est EXACTEMENT "Ablehnen" (pas "Ja,
    // ablehnen"), le champ est un <textarea> mehrzeilig obligatoire.
    const btnAblehnen = ligneElenaReprise.getByRole("button", { name: /^Ablehnen$/ });
    if (await btnAblehnen.count()) {
      await btnAblehnen.click();
      await page.waitForTimeout(500);
      const boite = page.locator(".frage-box");
      const motif = "SIM5 S039 — periode d'exercice, refus motive pour prouver la conservation du motif";
      await boite.locator(".frage-voll").fill(motif).catch(() => {});
      await boite.getByRole("button", { name: /^Ablehnen$/ }).click().catch(() => {});
      await page.waitForTimeout(3000);
      o.elena_toast_ablehnen = await toastDe(page);
    }
  }
  const ligneElenaApres = trouverLigne(page, { nom: "Elena Beispiel", typ: "urlaub" });
  o.elena_statut_apres_decision = await ligneElenaApres.innerText().catch(() => null);

  // --- Cem (chevauchement) : Genehmigen -> doit tomber en Rueckfrage ---
  const ligneCem2 = page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="urlaub"]', { hasText: "Cem Muster" });
  const nbCem = await ligneCem2.count();
  o.nb_lignes_cem_urlaub_avant_decision = nbCem;
  // La ligne EN ATTENTE (celle qu'on vient de creer) est la seule encore
  // "eingereicht" -- on cible par le bouton Genehmigen encore présent.
  let decide = false;
  for (let i = 0; i < nbCem; i++) {
    const l = ligneCem2.nth(i);
    const btn = l.getByRole("button", { name: /^Genehmigen$/ });
    if (await btn.count()) {
      await btn.click();
      decide = true;
      await page.waitForTimeout(5000);
      o.cem_toast_tentative_genehmigen = await toastDe(page);
      break;
    }
  }
  o.cem_decision_tentee = decide;
  const lignesCemApres = page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="urlaub"]', { hasText: "Cem Muster" });
  const nCemApres = await lignesCemApres.count();
  o.cem_lignes_apres_decision = [];
  for (let i = 0; i < nCemApres; i++) o.cem_lignes_apres_decision.push(await lignesCemApres.nth(i).innerText().catch(() => null));

  // --- Benoit : Genehmigen PUIS Storno motive (S041) ---
  const ligneBenoit = trouverLigne(page, { nom: "Benoit Muster", typ: "urlaub" });
  o.benoit_ligne_trouvee = await ligneBenoit.count().then((n) => n > 0);
  if (o.benoit_ligne_trouvee) {
    const btnGen = ligneBenoit.getByRole("button", { name: /^Genehmigen$/ });
    if (await btnGen.count()) { await btnGen.click(); await page.waitForTimeout(4000); o.benoit_toast_genehmigen = await toastDe(page); }
  }
  const ligneBenoitApres = trouverLigne(page, { nom: "Benoit Muster", typ: "urlaub" });
  o.benoit_statut_apres_genehmigen = await ligneBenoitApres.innerText().catch(() => null);
  // → stornieren (App.jsx:13656) : okLabel "Ja, stornieren", motif en
  // <input> simple (pas mehrzeilig) et obligatoire.
  const btnStorno = ligneBenoitApres.getByRole("button", { name: /stornieren/ });
  o.benoit_storno_bouton_visible = await btnStorno.count().then((n) => n > 0);
  if (o.benoit_storno_bouton_visible) {
    await btnStorno.click();
    await page.waitForTimeout(500);
    const boite = page.locator(".frage-box");
    const motif = "SIM5 S041 — storno d'exercice, verification du motif conserve et des jours rendus";
    await boite.locator(".frage-voll").fill(motif).catch(() => {});
    await boite.getByRole("button", { name: /^Ja, stornieren$/ }).click().catch(() => {});
    await page.waitForTimeout(4000);
    o.benoit_toast_storno = await toastDe(page);
  }
  // 25.10.2026, T15 — RETIRÉ : `page.screenshot({fullPage:true})` sur /antr
  // capture TOUT le tableau « OFFEN »/« GENEHMIGT »/… — du personnel RÉEL
  // hors des cinq identités de jeu (déjà constaté et retiré une première
  // fois par la coordination, commit e9e8079ee ; reproduit à l'identique en
  // relançant ce script tel quel, détruit avant tout commit, jamais poussé).
  // CONSIGNES-SIM5.md §7 interdit cette capture. Ne JAMAIS la remettre sans
  // la scoper à l'élément d'UNE seule ligne nommée (comme `trouverLigne`
  // plus bas le fait déjà pour la lecture).

  // UN SEUL reload, a la toute fin : la vraie preuve de persistance porte sur
  // les TROIS decisions a la fois (Elena/Cem/Benoit), pas sur chacune.
  await page.reload({ waitUntil: "domcontentloaded" });
  await navigieren(page, "/antr");
  await page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });
  o.elena_statut_final_apres_reload = await trouverLigne(page, { nom: "Elena Beispiel", typ: "urlaub" }).innerText().catch(() => null);
  const lignesCemFinal = page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="urlaub"]', { hasText: "Cem Muster" });
  const nCemFinal = await lignesCemFinal.count();
  o.cem_lignes_finales_apres_reload = [];
  for (let i = 0; i < nCemFinal; i++) o.cem_lignes_finales_apres_reload.push(await lignesCemFinal.nth(i).innerText().catch(() => null));
  o.benoit_statut_final_apres_reload = await trouverLigne(page, { nom: "Benoit Muster", typ: "urlaub" }).innerText().catch(() => null);

  r.decisions_chefin = o;
}

/** S041.P02 — « les jours rendus au compte sont relus » : le solde de
 *  Benoit Muster, AVANT et APRES le storno, sous p-rolle-verwaltung. */
async function s041ReleveCompte(page, r) {
  const o = {};
  await navigieren(page, "/urlaubverw");
  const tbl = page.locator('table.tbl.vw-tbl tbody tr').first();
  const premierEssai = await tbl.waitFor({ state: "attached", timeout: 150000 }).then(() => true).catch(() => false);
  o.premier_essai_table_ok = premierEssai;
  if (!premierEssai) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(page, "/urlaubverw");
    await tbl.waitFor({ state: "attached", timeout: 150000 });
  }
  const ligne = page.locator("tr", { hasText: "Benoit Muster" }).first();
  o.benoit_compte_apres_storno = {
    genommen: await ligne.locator('td[data-lbl]').nth(2).innerText().catch(() => null),
    rest: await ligne.locator('td[data-lbl]').nth(4).innerText().catch(() => null),
  };
  // 25.10.2026, T15 — RETIRÉ (même motif que plus haut) : `page.screenshot()`
  // sans scope ici capturait le TABLEAU ENTIER /urlaubverw, des dizaines de
  // salariés RÉELS au-dessus de la seule ligne Benoit Muster voulue. La
  // ligne SEULE, jamais la page.
  await ligne.screenshot({ path: join(DIR, "urlaubverw-benoit-apres-storno.png") }).catch(() => {});
  r.S041_releve_compte = o;
}

async function main() {
  mkdirSync(DIR, { recursive: true });
  const executablePath = resoudreCheminChromium();
  const resultat = { quand: new Date().toISOString() };

  // ---- Passe 1 : p-rolle-verwaltung (S037, saisie S039) ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/urlaubverw" });
    try {
      resultat.build_servi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
        const i = s.find((x) => /index-.*\.js/.test(x || ""));
        return i ? i.replace(/^.*\//, "") : null;
      }).catch(() => null);
      // Chaque sous-pas est capture independamment : un timeout sur la table
      // de /urlaubverw (mesure du 22.10, pass precedente : saturation
      // backend suspectee, cf COORDINATION.md 15h50) ne doit pas empecher
      // la saisie telefonisch de S039, qui ne depend pas de cet ecran.
      try { await s037(c.page, resultat); } catch (e) { resultat.erreur_s037 = String(e && e.message || e); }
      try { await s039Verwaltung(c.page, resultat); } catch (e) { resultat.erreur_s039_verwaltung = String(e && e.message || e); }
    } finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe 2 : p-rolle-chefin (decisions) ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
    try { await decisionsChefin(c.page, resultat); }
    catch (e) { resultat.erreur_chefin = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe 3 : p-rolle-verwaltung (relecture du compte apres storno) ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/urlaubverw" });
    try { await s041ReleveCompte(c.page, resultat); }
    catch (e) { resultat.erreur_releve = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  const dirJ = dossierPreuve("chap3-journal");
  const pfad = join(dirJ, `chap8-s037-s039-s041-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap8-s037-s039-s041 : ECHEC FATAL", e); process.exit(2); });
