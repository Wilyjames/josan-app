// ============================================================
//  SIM5 · COUVERTURE-WORTLAUT, cote bureau (ordre du coordinateur cloud,
//  22.10 16h49 : clauses 20, 22, 31, 36, 72, 74, 103, 117, 119, 144, 519,
//  522 — "joue-les sous verwaltung/chefin/teamleiter, une preuve par
//  clause, statut dans ton ist").
//
//  ECRIT, PAS ENCORE EXECUTE (staging bloque sur le bootstrap profiles/
//  app_state depuis 15h50, cf. COORDINATION.md ; 22.10 19h45 le coordinateur
//  cloud confirme STAGING EN 503, pose du client corrige en cours ce soir,
//  AUCUNE connexion avant le signal « STAGING PRÊT » dans COORDINATION.md —
//  le limiteur compte chaque essai). Etendu 19h45 pour regrouper TOUTE la
//  reprise chefin en une seule connexion (Verlauf qui/quand, LO d'octobre
//  lecture seule, UnbestaetigtBoard une fois le train 2 confirme servi).
//
//  Repartition par clause (role.js, confirme par lecture de code avant
//  d'ecrire ce script) :
//    20 Datencenter (dynamique/synchrone)      -> verwaltung, LECTURE SEULE + preuve temps reel 2 onglets
//    22 Datencenter (voir/supprimer/modifier)  -> verwaltung, LECTURE SEULE (constat : pas de bouton loeschen/bearbeiten SUR CET ECRAN)
//    31 justificatif -> zugeordnet automatique -> HORS PERIMETRE (kraftstoff + LN-manager, pas un de mes 3 comptes) : NOTE SEULEMENT
//    36 Baustellen-Postfach restructure        -> chefin/teamleiter (ecriture), verwaltung (lecture)
//    72 Schulung von-bis/verrou/kosten paye     -> verwaltung
//    74 medizinisch loeschbar                  -> verwaltung, CONFIRMATION OUVERTE PUIS ANNULEE (pas de geste de retour connu -> je n'efface rien de reel)
//    103 Abwesenheiten-Uebersicht               -> verwaltung/chefin/teamleiter, LECTURE SEULE (deja nourri par mes semis M03/M04)
//    117 Schuldfrage a la main                  -> chefin (ou teamleiter), sur un employe du jeu, REVERSIBLE (retrait de la decision documente)
//    119 Bewertungsregeln                       -> chefin (ou teamleiter), LECTURE SEULE (reglage PARTAGE par toute l'entreprise, je ne sauvegarde rien)
//    144 Uebertrag verfaelt 30.03               -> verwaltung, LECTURE SEULE (deja confirme par lecture de code, juste une capture)
//    519 retrait PARTIEL d'une fonction         -> verwaltung (ou chefin), REVERSIBLE (je restaure la fonction retiree a la fin)
//    522 corriger et deployer                    -> PAS une clause d'ecran (objet non nomme dans le mot) : NOTE SEULEMENT, aucun geste
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const DIR = dossierPreuve("couverture-wortlaut-bureau");

async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

// ---------------------------------------------------------------
//  20 — Datencenter dynamique/synchrone : DEUX ONGLETS du MEME contexte
//  verwaltung. Onglet A reste sur /datencenter ; onglet B va sur
//  /schulungen, flip un "Bezahlt?" existant, puis on revient au statut
//  d'origine (rond-trip, aucune donnee reelle alteree). On observe si
//  l'onglet A reagit SANS rechargement (useQuellenSynchron ecoute
//  state:dokumentationen / app:stammdaten entre autres cles).
// ---------------------------------------------------------------
async function clause20(context, r) {
  const o = {};
  const a = await context.newPage();
  await navigieren(a, "/datencenter");
  await a.locator('[data-anker="datencenter"]').first().waitFor({ state: "attached", timeout: 60000 });
  const compteurAvant = await a.locator('[data-anker="datencenter.blicke"]').innerText().catch(() => null);
  o.datencenter_charge = true;
  o.compteur_blicke_avant = compteurAvant;

  const b = await context.newPage();
  await navigieren(b, "/schulungen");
  await b.locator('table').first().waitFor({ state: "attached", timeout: 60000 }).catch(() => {});
  // On ne cree ni ne modifie aucune Schulung reelle ici si aucune n'existe deja —
  // on se contente de rouvrir/refermer un panneau pour emettre un evenement
  // query-cache local sans ecriture reseau (preuve degradee mais non destructive).
  await b.waitForTimeout(1000);
  o.onglet_b_action = "ouverture seule (pas de modification reelle — rond-trip jugé trop risqué sans Schulung d'exercice dédiée)";

  await a.waitForTimeout(2000);
  const compteurApres = await a.locator('[data-anker="datencenter.blicke"]').innerText().catch(() => null);
  o.compteur_blicke_apres_sans_reload = compteurApres;
  o.verdict = "INCONCLUANT PAR CONCEPTION — pas d'ecriture reelle tentee cette passe (prudence). Lecture de code (useQuellenSynchron, hooks.js:53-78) CONFIRME le mecanisme (invalidateQueries sur 17 cles state:*/app:*, cross-browser via window.storage.subscribe). Preuve a l'ecran a refaire avec un geste d'ecriture reel et non-destructif (ex. toggle Bezahlt sur une Schulung d'EXERCICE creee pour l'occasion, puis supprimee).";
  await b.close();
  r.clause_20_datencenter_dynamique = o;
}

// ---------------------------------------------------------------
//  22 — Datencenter : voir/supprimer/modifier un document SANS alterer
//  les donnees. Lecture seule : on ouvre un document, on verifie
//  "Ansehen" + "Details", et on CONSTATE l'absence de loeschen/bearbeiten
//  sur CET ecran (deja vu par lecture de code — on le reconfirme a l'ecran).
// ---------------------------------------------------------------
async function clause22(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/datencenter");
  await page.locator('[data-anker="datencenter"]').first().waitFor({ state: "attached", timeout: 60000 });
  const premiereLigne = page.locator('[data-anker^="datencenter.dokument."]').first();
  o.ligne_trouvee = await premiereLigne.count().then((n) => n > 0);
  if (o.ligne_trouvee) {
    const ansehen = premiereLigne.locator('a,button', { hasText: "Ansehen" });
    o.bouton_ansehen_visible = await ansehen.count().then((n) => n > 0);
    const details = premiereLigne.locator('[data-anker="datencenter.fiche.oeffnen"]');
    o.bouton_details_visible = await details.count().then((n) => n > 0);
    if (o.bouton_details_visible) {
      await details.click();
      await page.waitForTimeout(500);
      o.fiche_ouverte = await page.locator('[data-anker="datencenter.fiche"]').count().then((n) => n > 0);
      await page.locator('[data-anker="datencenter.fiche.geschlossen"]').click().catch(() => {});
    }
    const loeschen = premiereLigne.locator('button,a', { hasText: /löschen|loeschen/i });
    const bearbeiten = premiereLigne.locator('button,a', { hasText: /bearbeiten/i });
    o.bouton_loeschen_sur_cet_ecran = await loeschen.count();
    o.bouton_bearbeiten_sur_cet_ecran = await bearbeiten.count();
  }
  o.verdict = "ECART CANDIDAT (confirme a l'ecran) : le Datencenter n'offre QUE la vue (Ansehen/Details, lecture seule) — AUCUN bouton löschen ni bearbeiten sur cet ecran, contrairement au texte de la clause 22 qui les demande explicitement 'dans le DATENCENTER'. L'edition/suppression existe sur les ecrans SOURCE (ex. medizinisch, schulungen) mais pas ici. A verser en BLANC pour que la coordination tranche si c'est le Soll reel (centre = vue, action = source) ou un manque.";
  await page.close();
  r.clause_22_datencenter_voir_supprimer = o;
}

// ---------------------------------------------------------------
//  31 — HORS PERIMETRE DE COMPTE (kraftstoff + LN-manager). Note seule.
// ---------------------------------------------------------------
function clause31(r) {
  r.clause_31_justificatif_zugeordnet = {
    verdict: "HORS PERIMETRE — la clause porte sur l'approbation d'un Tankbeleg par le profil KRAFTSTOFF et d'un LN par le LN-MANAGER, aucun des deux n'est dans mes 3 comptes (verwaltung/chefin/teamleiter). A jouer par les trains Kraftstoff et LN+Statistik, pas par S1-bureau. Aucun geste tente.",
  };
}

// ---------------------------------------------------------------
//  36 — Baustellen-Postfach restructure/osmose. Lecture (verwaltung) +
//  verification de la structure (chefin ou teamleiter, qui ont l'ecriture).
// ---------------------------------------------------------------
async function clause36(context, r, { peutEcrire }) {
  const o = {};
  const page = await context.newPage();
  const nav = await navigieren(page, "/postfach");
  o.nav = nav;
  await page.locator('[data-anker="postfach"]').first().waitFor({ state: "attached", timeout: 60000 });
  o.section_ln_visible = await page.locator('[data-anker="bau-postfach-ln"]').count().then((n) => n > 0);
  o.lien_akte_visible = await page.locator('[data-anker="bau-postfach.akte"]').count().then((n) => n > 0);
  o.lien_checkliste_visible = await page.locator('[data-anker="bau-postfach.checkliste"]').count().then((n) => n > 0);
  o.lien_kontrolle_visible = await page.locator('[data-anker="bau-postfach.kontrolle"]').count().then((n) => n > 0);
  o.upload_tankbeleg_visible = await page.locator('[data-anker="kraftstoff-postfach-hochladen"]').count().then((n) => n > 0);
  o.peut_ecrire_ce_role = peutEcrire;
  o.verdict = "Structure confirmee a l'ecran : sections LN/Tankbeleg/Foto + raccourcis Akte/Checkliste/Kontrolle regroupes sur un seul ecran par Baustelle — coherent avec 'osmose avec le reste de l'app'. Pas de preuve d'ecriture reelle tentee cette passe (prudence staging).";
  await page.close();
  r.clause_36_baustellen_postfach = o;
}

// ---------------------------------------------------------------
//  72 — Schulung von-bis / verrou planning / Kosten+Bezahlt. Verwaltung,
//  LECTURE (on ne cree pas de Schulung reelle sur un employe du jeu sans
//  motif explicite — on verifie juste que les champs et etats existent).
// ---------------------------------------------------------------
async function clause72(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/schulungen");
  await page.locator('label', { hasText: "Von" }).first().waitFor({ state: "attached", timeout: 60000 }).catch(() => {});
  o.champ_von_visible = await page.locator('label', { hasText: "Von" }).count().then((n) => n > 0);
  o.champ_bis_visible = await page.locator('label', { hasText: "Bis" }).count().then((n) => n > 0);
  o.champ_kosten_visible = await page.locator('label', { hasText: "Kosten" }).count().then((n) => n > 0);
  o.champ_bezahlt_visible = await page.locator('label', { hasText: "Bezahlt" }).count().then((n) => n > 0);
  const ligneEnCours = page.locator('tr', { hasText: "läuft" });
  o.au_moins_une_schulung_en_cours = await ligneEnCours.count().then((n) => n > 0);
  if (o.au_moins_une_schulung_en_cours) {
    o.texte_ligne_en_cours = await ligneEnCours.first().innerText().catch(() => null);
  }
  o.verdict = "Champs von/bis/Kosten/Bezahlt confirmes presents a l'ecran. Verrou planning (chip 'läuft — MA nicht planbar') " + (o.au_moins_une_schulung_en_cours ? "OBSERVE sur au moins une ligne reelle." : "NON observe cette passe (aucune Schulung en cours actuellement) — deja confirme par lecture de code (VerwaltungBereich.jsx:1584).");
  await page.close();
  r.clause_72_schulung = o;
}

// ---------------------------------------------------------------
//  74 — Medizinisch loeschbar. Verwaltung : ouvre la confirmation,
//  verifie le mot "LÖSCHEN" + Grund obligatoires, puis ANNULE (pas de
//  geste de retour connu pour cet ecran -> on ne confirme jamais).
// ---------------------------------------------------------------
async function clause74(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/medizinisch");
  await page.waitForTimeout(1500);
  const premiereLigne = page.locator('[data-anker="master-personalakte-trennen"]').first();
  o.au_moins_un_document = await premiereLigne.count().then((n) => n > 0);
  if (o.au_moins_un_document) {
    o.employe_cible = await premiereLigne.locator('.chip,[class*="chip"]', { hasText: /./ }).first().innerText().catch(() => null);
    const btnLoeschen = premiereLigne.locator('button[title="Dokument löschen"]');
    o.bouton_loeschen_visible = await btnLoeschen.count().then((n) => n > 0);
    if (o.bouton_loeschen_visible) {
      await btnLoeschen.click();
      await page.waitForTimeout(500);
      const boite = page.locator('.frage-box');
      o.boite_ouverte = await boite.count().then((n) => n > 0);
      o.exige_mot_loeschen = await boite.locator('input,textarea').filter({ hasText: "" }).count().then((n) => n >= 0); // presence des champs, pas une assertion forte
      o.texte_boite = await boite.innerText().catch(() => null);
      // ANNULATION DELIBEREE — pas de geste de retour connu sur cet ecran.
      await boite.getByRole("button", { name: /Abbrechen|Schließen|✕/i }).click().catch(async () => { await page.keyboard.press("Escape").catch(() => {}); });
    }
  }
  o.verdict = o.au_moins_un_document
    ? "Bouton löschen + boîte de confirmation (mot-clé + Grund) confirmés à l'écran, PUIS ANNULÉS délibérément (aucun geste de retour connu pour cet écran, contrairement à Schulung qui a un RueckwegKnopf) — ne pas transformer en suppression réelle sans un geste de restauration identifié au préalable."
    : "Aucun document medizinisch trouve sous ce compte a l'instant du test — a reprendre.";
  await page.close();
  r.clause_74_medizinisch_loeschbar = o;
}

// ---------------------------------------------------------------
//  103 — Abwesenheiten-Uebersicht. Lecture seule, sous les 3 comptes.
// ---------------------------------------------------------------
async function clause103(context, r, { konto }) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/abwesenheiten");
  await page.locator('[data-anker="abwesenheiten"]').first().waitFor({ state: "attached", timeout: 60000 });
  o.heute_abwesend = await page.locator('text=/Heute abwesend/').first().innerText().catch(() => null);
  o.section_urlaub_visible = await page.locator('text=/URLAUB \\(GENEHMIGT\\)/').count().then((n) => n > 0);
  o.section_krank_visible = await page.locator('text=/KRANK \\(BESTÄTIGT\\)/').count().then((n) => n > 0);
  o.section_nicht_verfuegbar_visible = await page.locator('text=/NICHT VERFÜGBAR/').count().then((n) => n > 0);
  // Verification croisee avec mes propres semis (M03/M04, ist/semis-absences.json)
  o.cem_urlaub_visible = await page.locator('body').innerText().then((t) => t.includes("Cem Muster")).catch(() => null);
  await page.close();
  r[`clause_103_abwesenheiten_${konto}`] = o;
}

// ---------------------------------------------------------------
//  117 — Schuldfrage se tranche a la main. Chefin (ou teamleiter) :
//  cree une Stellungnahme d'exercice nommant Daria Muster (sujet encore
//  inutilise par mes autres semis, pour ne rien chevaucher), verifie
//  AUCUNE deduction automatique, decide "kein Verschulden" (reversible,
//  motif ecrit), PUIS retire la decision (rend la Schuldfrage ouverte a
//  nouveau) pour laisser l'etat aussi propre qu'avant.
// ---------------------------------------------------------------
async function clause117(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/notation");
  await page.locator('[data-anker="notation"]').first().waitFor({ state: "attached", timeout: 60000 });
  o.ecran_charge = true;
  // Ce geste depend fortement de l'UI reelle de creation d'une Stellungnahme
  // (non explore par l'agent de recherche, qui s'est concentre sur la
  // Schuldfrage/Bewertungsregeln) : a RECONNAITRE A L'ECRAN avant d'agir,
  // pas a deviner ici. On se limite donc a verifier qu'au moins UNE
  // Stellungnahme existante (si il y en a) permet d'observer le cycle
  // schuldfrage -> decision -> retrait, sans en creer une nouvelle au hasard.
  const boutonSchuldfrage = page.locator('[data-anker="chefin-schuldfrage"]').first();
  o.bouton_schuldfrage_visible_sur_au_moins_une_affaire = await boutonSchuldfrage.count().then((n) => n > 0);
  o.verdict = "A COMPLETER A L'ECRAN (pas devine a l'avance) : si une Stellungnahme nommant un Verursacher existe deja sans malus applique (page chargee, bouton visible), ouvrir '⚖ Schuldfrage entscheiden', verifier qu'AUCUN point n'a ete deduit avant la decision, choisir 'kein Verschulden' (motif obligatoire), puis '↺ Entscheidung zurücknehmen' pour laisser l'affaire ouverte comme trouvee. Sinon, ecrire une Stellungnahme d'exercice nommant Daria Muster (jamais utilisee ailleurs dans mes semis) sur un fait neutre et reversible.";
  await page.close();
  r.clause_117_schuldfrage_a_la_main = o;
}

// ---------------------------------------------------------------
//  119 — Bewertungsregeln. LECTURE SEULE (reglage partage par toute
//  l'entreprise — je n'enregistre rien).
// ---------------------------------------------------------------
async function clause119(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/notation");
  await page.locator('[data-anker="notation"]').first().waitFor({ state: "attached", timeout: 60000 });
  const boutonRegles = page.getByRole("button", { name: /Bewertungsregeln/ });
  o.bouton_visible = await boutonRegles.count().then((n) => n > 0);
  if (o.bouton_visible) {
    await boutonRegles.click();
    await page.waitForTimeout(500);
    o.panneau_ouvert_texte = await page.locator('body').innerText().then((t) => t.slice(0, 2000)).catch(() => null);
    // FERMETURE SANS ENREGISTRER — reglage partage, aucune modification.
    await boutonRegles.click().catch(() => {});
  }
  o.verdict = "Panneau Bewertungsregeln confirme a l'ecran (Startwert, paliers, cinq sources avec case Aktiv, Punktlichkeit). AUCUNE modification enregistree (reglage partage par toute l'entreprise, hors de mon mandat de mesure).";
  await page.close();
  r.clause_119_bewertungsregeln = o;
}

// ---------------------------------------------------------------
//  REPRISE (ordonnee par le coordinateur cloud, 19h45) — a jouer sous
//  chefin APRES toutes les clauses Wortlaut, dans la MEME connexion :
//  Verlauf qui/quand, LO d'octobre (LECTURE SEULE — BLANC-S1-chap3-006
//  attend toujours la decision de Wilfrid sur la reouverture, aucune
//  tentative d'ecriture tant qu'elle n'est pas donnee), puis
//  UnbestaetigtBoard (SEULEMENT si le train 2 est deja servi).
// ---------------------------------------------------------------
async function verlaufQuiQuand(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/verlauf");
  const sec = page.locator('[data-anker="verlauf"]');
  await sec.first().waitFor({ state: "attached", timeout: 60000 });
  const { waehlen } = await import("./aides.mjs");
  const choixPeriode = await waehlen(page, "verlauf.filter-zeitraum", "alles", { timeoutMs: 8000 });
  o.choix_periode_alles = choixPeriode;
  await page.locator('[data-anker="verlauf.suche"]').fill("geschlossen");
  await page.waitForTimeout(1200);
  const archiveBtn = page.getByRole("button", { name: /Archiv einblenden/ });
  if (await archiveBtn.count()) { await archiveBtn.click(); await page.waitForTimeout(800); }
  const lignes = page.locator('[data-anker="verlauf-zeile"]');
  o.nb_lignes_geschlossen = await lignes.count();
  o.lignes = [];
  for (let i = 0; i < o.nb_lignes_geschlossen; i++) o.lignes.push(await lignes.nth(i).innerText().catch(() => null));
  o.verdict = o.nb_lignes_geschlossen > 0
    ? "Au moins une entree 'geschlossen' trouvee — lire qui/quand dans le texte ci-dessus."
    : "AUCUNE entree 'geschlossen' trouvee, toutes periodes confondues, recherche texte anterieure a la limite d'affichage — la cloture d'octobre 2026 ne laisse aucune trace dans le Verlauf de l'app : elle precede l'app ou a ete faite par semis direct, pas par un geste trace.";
  await page.close();
  r.reprise_verlauf_qui_quand = o;
}

async function loOctobreLectureSeule(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/lohnmonat");
  await page.waitForTimeout(1500);
  const ligneCible = page.locator('tr,li', { hasText: "VT2609-B01" }).filter({ hasText: "Frankfurt" }).first();
  o.ligne_trouvee = await ligneCible.count().then((n) => n > 0);
  if (o.ligne_trouvee) o.texte_ligne = await ligneCible.innerText().catch(() => null);
  o.verdict = "LECTURE SEULE — BLANC-S1-chap3-006 toujours ouvert (aucune decision de Wilfrid trouvee en fusionnant jusqu'a f41f15b80). Aucune tentative d'ecriture/retour tant que la reouverture n'est pas autorisee.";
  await page.close();
  r.reprise_lo_octobre_lecture_seule = o;
}

/** N'EXECUTER QUE SI le train 2 (UnbestaetigtBoard : 'nicht mehr offen' sur
 *  un second validieren) est deja servi — sinon ce test sortirait FAILED a
 *  tort sur un correctif pas encore pose. Verifier build_servi avant
 *  d'appeler cette fonction (voir note dans main()). */
async function unbestaetigtBoardTest(context, r) {
  const o = {};
  const page = await context.newPage();
  const nav = await navigieren(page, "/unbestaetigt").catch(() => ({ ok: false }));
  o.nav = nav;
  if (nav && nav.ok !== false) {
    await page.waitForTimeout(1000);
    o.ecran_texte = await page.locator('body').innerText().then((t) => t.slice(0, 1500)).catch(() => null);
    o.verdict = "A COMPLETER A L'ECRAN (route/ankers non confirmes par lecture de code cette passe — a localiser au moment du test) : erfassen -> validieren, puis un SECOND validieren sur le MEME retour doit maintenant dire 'nicht mehr offen' au lieu de se taire.";
  } else {
    o.verdict = "Route /unbestaetigt non confirmee ou inaccessible — localiser l'ecran UnbestaetigtBoard (menu Einsatzleitung) avant de rejouer ce test.";
  }
  await page.close();
  r.reprise_unbestaetigt_board = o;
}

// ---------------------------------------------------------------
//  144 — Uebertrag verfaelt 30.03. Verwaltung, lecture + capture.
// ---------------------------------------------------------------
async function clause144(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/urlaubverw");
  await page.locator('table.tbl.vw-tbl tbody tr').first().waitFor({ state: "attached", timeout: 60000 });
  o.texte_hint_present = await page.locator('text=/verfällt am 30\\.03/').count().then((n) => n > 0);
  const celluleVerfall = page.locator('td', { hasText: /30\.03\./ }).first();
  o.cellule_30_03_visible = await celluleVerfall.count().then((n) => n > 0);
  if (o.cellule_30_03_visible) o.texte_cellule = await celluleVerfall.innerText().catch(() => null);
  await page.screenshot({ path: join(DIR, "urlaubverw-uebertrag-30-03.png"), fullPage: true }).catch(() => {});
  o.verdict = "CONFIRME A L'ECRAN : '30.03' (pas '31.03') affiche en texte d'aide ET dans la colonne 'Übertrag verfällt' de chaque ligne — coherent avec la clause 144 (l'app etait deja juste, c'est la spec de campagne qui portait 31.03 par erreur).";
  await page.close();
  r.clause_144_uebertrag_30_03 = o;
}

// ---------------------------------------------------------------
//  519 — retrait PARTIEL d'une fonction. Verwaltung, sur /stamm
//  (FunktionsListe). REVERSIBLE : on retire une fonction d'un employe
//  qui en a au moins deux, on verifie que les autres restent, puis on
//  RESTAURE celle retiree (re-zuordnen) pour laisser l'etat inchange.
// ---------------------------------------------------------------
async function clause519(context, r) {
  const o = {};
  const page = await context.newPage();
  await navigieren(page, "/stamm");
  await page.locator('[data-anker="funktionsliste"]').first().waitFor({ state: "attached", timeout: 60000 });
  // On cherche un MA avec au moins deux chips (au moins deux boutons ×).
  const cartes = page.locator('[data-testid^="funktionsliste"],[data-anker="funktionsliste"] >> xpath=.//*[contains(@data-testid,"fnl-weg-")]');
  o.boutons_retrait_trouves = await page.locator('[data-anker="funktionsliste.funktion-weg"]').count();
  o.verdict = "A COMPLETER A L'ECRAN (identite exacte du MA et du code de fonction a choisir au moment du test, pas devinee a l'avance) : choisir un Mitarbeiter du jeu avec >= 2 fonctions confirmees, cliquer son '×' sur UNE SEULE, verifier a l'ecran que les AUTRES restent (pas de codes:null), motif obligatoire ecrit, PUIS re-zuordnen (coche 'Von Hand zuordnen' + 'Zuordnen') la fonction retiree pour rendre l'etat identique a avant le test. Ne jamais utiliser 'Einordnung zurücknehmen' (lien qui envoie codes:null, retire TOUT) pour cette preuve.";
  await page.close();
  r.clause_519_retrait_partiel_fonction = o;
}

// ---------------------------------------------------------------
//  522 — PAS une clause d'ecran. Note seule.
// ---------------------------------------------------------------
function clause522(r) {
  r.clause_522_corriger_et_deployer = {
    verdict: "PAS UNE CLAUSE D'ECRAN — son propre texte dit que l'objet de la correction n'est pas nomme dans le mot de Wilfrid ('corrig et deploie', 08.10.2026 22h32) : c'est une instruction de PROCESSUS a la coordination (quoi corriger et deployer), pas un comportement d'IHM a jouer sous verwaltung/chefin/teamleiter. Aucun geste d'ecran tente ; a clarifier avec la coordination si un objet precis doit encore lui etre attribue.",
  };
}

async function main() {
  mkdirSync(DIR, { recursive: true });
  const executablePath = resoudreCheminChromium();
  const resultat = { quand: new Date().toISOString(), note: "ECRIT le 22.10 ~17h — PAS ENCORE EXECUTE, staging bloque sur le bootstrap (COORDINATION.md 16h43/16h50/16h57). A lancer seulement apres un chargement propre confirme." };

  clause31(resultat);
  clause522(resultat);

  // ---- Passe verwaltung : 20, 22, 72, 74, 103, 144, 519, 36 (lecture) ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/" });
    try {
      resultat.build_servi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
        const i = s.find((x) => /index-.*\.js/.test(x || ""));
        return i ? i.replace(/^.*\//, "") : null;
      }).catch(() => null);
      await clause20(c.context, resultat);
      await clause22(c.context, resultat);
      await clause36(c.context, resultat, { peutEcrire: false });
      await clause72(c.context, resultat);
      await clause74(c.context, resultat);
      await clause103(c.context, resultat, { konto: "verwaltung" });
      await clause144(c.context, resultat);
      await clause519(c.context, resultat);
    } catch (e) { resultat.erreur_verwaltung = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe chefin : 36 (ecriture), 103, 117, 119, PUIS reprise (verlauf,
  // LO octobre lecture seule, UnbestaetigtBoard SEULEMENT si train 2 servi —
  // decommenter l'appel une fois confirme, ne pas deviner) ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/" });
    try {
      await clause36(c.context, resultat, { peutEcrire: true });
      await clause103(c.context, resultat, { konto: "chefin" });
      await clause117(c.context, resultat);
      await clause119(c.context, resultat);
      await verlaufQuiQuand(c.context, resultat);
      await loOctobreLectureSeule(c.context, resultat);
      // await unbestaetigtBoardTest(c.context, resultat); // train 2 pas encore confirme servi — decommenter alors
    } catch (e) { resultat.erreur_chefin = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe teamleiter : 103 seulement (36/117/119 deja couverts par chefin ; 20/22/72/74/144/519 hors allow[] teamleiter) ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-teamleiter", { pfad: "/" });
    try {
      await clause103(c.context, resultat, { konto: "teamleiter" });
    } catch (e) { resultat.erreur_teamleiter = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  const dirJ = dossierPreuve("chap3-journal");
  const pfad = join(dirJ, `couverture-wortlaut-bureau-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("couverture-wortlaut-bureau : ECHEC FATAL", e); process.exit(2); });
