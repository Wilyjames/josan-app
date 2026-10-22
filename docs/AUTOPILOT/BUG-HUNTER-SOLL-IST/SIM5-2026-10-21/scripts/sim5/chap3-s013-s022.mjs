// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 3-4 (S013, S014, S016, S017, S019, S020, S022)
//  — toutes sous p-rolle-verwaltung, un seul compte, plusieurs ecrans.
//
//  Enchainement reel joue :
//   S013 : /stamm -> Nachweise & Zertifikate (retrouve le Nachweis depose en
//          S012 par M01/M02) PUIS /dokumente -> Dokument hinzufuegen (type
//          Pruefungsschein attendu, dates de la fixture, EXERCICE - M0x).
//   S014 : sur le document cree pour M01, geprueft (direct) ; pour M02,
//          unklar (motif obligatoire) — deux chemins distincts du contrat.
//   S016 : /datencenter, recherche "Muster", Prufen sur la piece de M01,
//          Bearbeitungsstand + Notiz.
//   S017 : /schulungen, + Schulung pour Cem Muster (M03), Von/Bis
//          2026-11-05, 4 h/jour, 100 EUR — PAS de Baustelle (B n'existe pas
//          encore avant le chapitre 5/6 : blanc nomme, pas invente). Puis
//          correction d'une donnee (Notiz) et relecture.
//   S019 : /medizinisch, Bahnarzt-Untersuchung pour M01.
//   S020 : /psakleidung, PSA-EX-01 (Bestand 10), Bestellung (5 x 4 EUR =
//          20 EUR), livraison, retour motive, nouvelle livraison — garde
//          anti-doublon.
//   S022 : /dokumente, retrait motive du document de M02 (S013), puis
//          Wiederherstellen motive depuis la corbeille.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, wiederholtPruefen, waehlen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}
async function attendre(page, selecteur, timeoutMs = 45000) {
  return wiederholtPruefen(async () => ({ ok: (await page.locator(selecteur).count()) > 0 }), { timeoutMs, taktMs: 1200 });
}
async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

export async function s013(page, r, dir) {
  const pieces = {};
  for (const ma of [{ id: "M01", nom: "Alice Muster", type: "Prüfungsschein 150 SA Sakra" },
    { id: "M02", nom: "Benoit Muster", type: "Prüfungsschein 100 SI Sicherungsposten" }]) {
    const p = {};
    try {
      await navigieren(page, "/stamm");
      await attendre(page, 'section.sec:has(span.sec-n:text("🎓"))');
      const sec = page.locator('section.sec:has(span.sec-n:text("🎓"))').first();
      await sec.locator(".jw-knopf, select").first().click().catch(() => {});
      // JosanWahl : feuille role=listbox posee dans <body>.
      const option = page.locator('[role="option"]', { hasText: ma.nom }).first();
      if (await option.count()) { await option.click(); } else {
        // repli : select natif ?
        const native = sec.locator("select").first();
        if (await native.count()) await native.selectOption({ label: ma.nom }).catch(() => {});
      }
      await page.waitForTimeout(800);
      p.texte_zert = await sec.innerText().catch(() => null);
      p.nachweis_retrouve = (p.texte_zert || "").includes(ma.type);

      // --- Dokumente & Scheine : Dokument hinzufugen ---
      await navigieren(page, "/dokumente");
      await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
      const selMa = await waehlen(page, "verwaltung.ma-wahl", ma.nom, { timeoutMs: 10000 });
      p.selection_dokumente = selMa;
      await page.waitForTimeout(800);
      const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
      await kasten.locator('[data-anker="verwaltung.dokument-neu"]').click();
      await page.waitForTimeout(400);
      const form = page.locator('[data-anker="verwaltung.dokument-form"]');
      await form.locator(".jw-knopf").first().click();
      await page.waitForTimeout(300);
      const optType = page.locator('[role="option"]', { hasText: ma.type }).first();
      p.option_type_trouvee = await optType.count().then((n) => n > 0);
      if (p.option_type_trouvee) await optType.click();
      await form.locator('input[type="date"]').nth(0).fill("2026-09-21");
      await form.locator('input[type="date"]').nth(1).fill("2027-11-02");
      await form.locator("textarea").fill(`EXERCICE - ${ma.id}`);
      await form.locator('[data-anker="verwaltung.dokument-speichern"]').click();
      await page.waitForTimeout(1500);
      p.toast = await toastDe(page);
      const dir2 = dossierPreuve("S013-" + ma.id);
      const ligne = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: ma.type }).first();
      p.ligne_visible = await ligne.count().then((n) => n > 0);
      if (p.ligne_visible) await ligne.screenshot({ path: join(dir2, "document-cree.png") }).catch(() => {});
      await page.reload({ waitUntil: "domcontentloaded" });
      await navigieren(page, "/dokumente");
      await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
      await waehlen(page, "verwaltung.ma-wahl", ma.nom, { timeoutMs: 10000 });
      await page.waitForTimeout(800);
      const ligneApres = page.locator('[data-anker="verwaltung.unterlagenkasten"] [data-anker="verwaltung.dokument"]', { hasText: ma.type }).first();
      p.persiste_apres_reload = await ligneApres.count().then((n) => n > 0);
    } catch (e) { p.erreur = e.message; }
    pieces[ma.id] = p;
  }
  r.S013 = pieces;
}

async function s014(page, r) {
  const o = {};
  try {
    await navigieren(page, "/dokumente");
    await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(page, "verwaltung.ma-wahl", "Alice Muster", { timeoutMs: 10000 });
    await page.waitForTimeout(800);
    const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const ligneM01 = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 150 SA Sakra" }).first();
    o.m01_trouve = await ligneM01.count().then((n) => n > 0);
    if (o.m01_trouve) {
      await ligneM01.locator('[data-anker="verwaltung.dokument-geprueft"]').click();
      await page.waitForTimeout(1000);
      o.m01_toast = await toastDe(page);
      o.m01_statut_texte = await ligneM01.locator('[data-anker="verwaltung.dokument.status"]').innerText().catch(() => null);
    }
  } catch (e) { o.erreur_m01 = e.message; }
  try {
    await waehlen(page, "verwaltung.ma-wahl", "Benoit Muster", { timeoutMs: 10000 });
    await page.waitForTimeout(800);
    const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const ligneM02 = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 100 SI Sicherungsposten" }).first();
    o.m02_trouve = await ligneM02.count().then((n) => n > 0);
    if (o.m02_trouve) {
      await ligneM02.locator('[data-anker="verwaltung.dokument-unklar"]').click();
      await page.waitForTimeout(500);
      const dialog = page.locator('.frage-bg[role="dialog"]').first();
      o.m02_dialogue = await dialog.count().then((n) => n > 0);
      if (o.m02_dialogue) {
        await dialog.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 chapitre 3 (S014) — pièce à vérifier de nouveau, variante B du contrat.");
        await dialog.getByRole("button", { name: "Markieren" }).click();
        await page.waitForTimeout(1000);
        o.m02_toast = await toastDe(page);
      }
      o.m02_statut_texte = await ligneM02.locator('[data-anker="verwaltung.dokument.status"]').innerText().catch(() => null);
    }
  } catch (e) { o.erreur_m02 = e.message; }
  r.S014 = o;
}

async function s016(page, r, dir) {
  const o = {};
  try {
    await navigieren(page, "/datencenter");
    await attendre(page, '[data-anker="datencenter"]');
    await page.waitForTimeout(1500);
    const rechercheToggle = page.locator('[data-anker="datencenter.suche.volltext"]');
    if (await rechercheToggle.count()) await rechercheToggle.click().catch(() => {});
    const champRecherche = page.locator('[data-anker="datencenter"] input[type="text"], [data-anker="datencenter"] input[type="search"]').first();
    o.champ_recherche_trouve = await champRecherche.count().then((n) => n > 0);
    if (o.champ_recherche_trouve) { await champRecherche.fill("Muster"); await page.waitForTimeout(900); }
    // GARDE (incident BLANC-S1-chap3-003, 21.10 passe 4) : sans champ de
    // recherche trouve, les lignes restent NON FILTREES (le staging porte
    // des dizaines de personnes reelles a cote des cinq du jeu) — agir sur
    // la premiere ligne a l'aveugle a deja touche le dossier d'une personne
    // reelle. On n'agit desormais QUE sur une ligne dont le texte contient
    // explicitement un des cinq noms du jeu, jamais sur « la premiere ».
    const NOMS_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
    const lignesBrutes = page.locator('tr[data-anker^="datencenter.dokument."]');
    o.nb_lignes_brutes = await lignesBrutes.count();
    const lignes = o.champ_recherche_trouve
      ? lignesBrutes
      : page.locator('tr[data-anker^="datencenter.dokument."]', { hasText: new RegExp(NOMS_JEU.join("|")) });
    o.nb_lignes_filtrees = await lignes.count();
    if (!o.champ_recherche_trouve && o.nb_lignes_brutes > 0 && o.nb_lignes_filtrees === 0) {
      o.cause = "champ de recherche introuvable ET aucune ligne ne porte un nom du jeu parmi les lignes brutes — ARRET, aucune action sur une personne non identifiee (voir BLANC-S1-chap3-003)";
      r.S016 = o; return;
    }
    if (o.nb_lignes_filtrees > 0) {
      const premiere = lignes.first();
      o.premiere_ligne_contient_nom_du_jeu = NOMS_JEU.some((n) => (o._texte || "").includes(n));
      const idAttr = await premiere.getAttribute("data-anker");
      const docId = idAttr.replace("datencenter.dokument.", "");
      await premiere.locator(`[data-testid="pruefen-${docId}"]`).click();
      await page.waitForTimeout(600);
      const dialog = page.locator(".modal").filter({ hasText: "Dokument prüfen" }).first();
      o.dialogue_ouvert = await dialog.count().then((n) => n > 0);
      if (o.dialogue_ouvert) {
        o.anfordern_disponible = await dialog.locator('[data-anker="verwaltung-datencenter-anfordern"]').count().then((n) => n > 0);
        await waehlen(page, '[data-testid="pruef-status"]', "in_bearbeitung", { timeoutMs: 6000 }).catch((e) => { o.waehlen_statut_erreur = e.message; });
        await dialog.locator('[data-testid="pruef-notiz"]').fill("SIM5 chapitre 3 (S016) — porte alternative du Datencenter, prise en charge.");
        await dialog.locator('[data-testid="pruef-speichern"]').click();
        await page.waitForTimeout(1200);
        o.toast = await toastDe(page);
      }
    } else {
      o.cause = "aucune ligne Datencenter filtree sur « Muster » — la piece de M01 (creee en S013 sous /dokumente) n'apparait pas ici, a verifier (voile de categorie ou domaine « Mein Bereich »)";
    }
  } catch (e) { o.erreur = e.message; }
  r.S016 = o;
}

export async function s017(page, r, dir) {
  const o = {};
  try {
    await navigieren(page, "/schulungen");
    await attendre(page, 'table.tbl.vw-tbl, .empty.vw-leer');
    await page.getByRole("button", { name: "＋ Schulung" }).click();
    await page.waitForTimeout(400);
    const form = page.locator(".fp-form").first();
    await form.locator('label', { hasText: "Thema" }).locator("input").fill("SIM5 — Sicherheitsunterweisung (exercice S017)");
    await form.locator('label:nth-of-type(2) .jw-knopf').click();
    await page.waitForTimeout(300);
    const optCem = page.locator('[role="option"]', { hasText: "Cem Muster" }).first();
    o.option_cem_trouvee = await optCem.count().then((n) => n > 0);
    if (o.option_cem_trouvee) await optCem.click();
    await form.locator('input[type="date"]').nth(0).fill("2026-11-05");
    await form.locator('input[type="date"]').nth(1).fill("2026-11-05");
    await form.locator('input[type="number"]').nth(0).fill("4"); // Stunden/Tag
    await form.locator('input[type="number"]').nth(1).fill("100"); // Kosten EUR
    await form.locator("textarea").fill("SIM5 TRAIN-M03 — Baustelle B pas encore créée au chapitre 5/6 : coût laissé en allgemeine Kosten, à rattacher à B dès que B existe (blanc nommé).");
    await page.getByRole("button", { name: "Speichern" }).first().click();
    await page.waitForTimeout(1200);
    o.toast = await toastDe(page);
    const ligne = page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: "SIM5 — Sicherheitsunterweisung" }).first();
    o.ligne_visible = await ligne.count().then((n) => n > 0);
    if (o.ligne_visible) {
      await ligne.screenshot({ path: join(dir, "schulung-creee.png") }).catch(() => {});
      // correction d'une donnee
      await ligne.locator('[data-anker="verwaltung.schulung-bearbeiten"]').click();
      await page.waitForTimeout(400);
      const form2 = page.locator(".fp-form").first();
      await form2.locator("textarea").fill("SIM5 TRAIN-M03 — corrigé (S017) : notiz précisée après relecture ; Baustelle B toujours pas créée.");
      await page.getByRole("button", { name: "Speichern" }).first().click();
      await page.waitForTimeout(1200);
      o.toast_correction = await toastDe(page);
      const ligneApres = page.locator('tr[data-anker="verwaltung-schulung-anlegen"]', { hasText: "SIM5 — Sicherheitsunterweisung" }).first();
      o.texte_apres_correction = await ligneApres.innerText().catch(() => null);
    }
  } catch (e) { o.erreur = e.message; }
  r.S017 = o;
}

export async function s019(page, r, dir) {
  const o = {};
  try {
    await navigieren(page, "/medizinisch");
    await attendre(page, '[data-anker="verwaltung-medizinisch-hochladen"], .hint');
    const bouton = page.locator('[data-anker="verwaltung-medizinisch-hochladen"]');
    o.bouton_visible = await bouton.count().then((n) => n > 0);
    if (!o.bouton_visible) { o.cause = "aucun type medizinisch disponible (medTypen vide) — voir le hint affiche"; r.S019 = o; return; }
    await bouton.click();
    await page.waitForTimeout(400);
    const form = page.locator(".fp-form").first();
    await form.locator('label:nth-of-type(1) .jw-knopf').click();
    await page.waitForTimeout(300);
    const optAlice = page.locator('[role="option"]', { hasText: "Alice Muster" }).first();
    if (await optAlice.count()) await optAlice.click();
    await form.locator('label:nth-of-type(2) .jw-knopf').click();
    await page.waitForTimeout(300);
    const optBahnarzt = page.locator('[role="option"]', { hasText: "Bahnarzt-Untersuchung" }).first();
    o.option_bahnarzt_trouvee = await optBahnarzt.count().then((n) => n > 0);
    if (o.option_bahnarzt_trouvee) await optBahnarzt.click();
    await form.locator('input[type="date"]').nth(0).fill("2026-09-21");
    await form.locator('input[type="date"]').nth(1).fill("2027-11-02");
    await page.getByRole("button", { name: "Speichern" }).first().click();
    await page.waitForTimeout(1200);
    o.toast = await toastDe(page);
    const ligne = page.locator('[data-anker="master-personalakte-trennen"]', { hasText: "Alice Muster" }).first();
    o.ligne_visible = await ligne.count().then((n) => n > 0);
    if (o.ligne_visible) {
      await ligne.locator('[data-anker="verwaltung-medizinisch-oeffnen"]').click();
      await page.waitForTimeout(800);
      o.toast_ouverture = await toastDe(page);
    }
  } catch (e) { o.erreur = e.message; }
  r.S019 = o;
}

export async function s020(page, r, dir) {
  const o = {};
  try {
    await navigieren(page, "/psakleidung");
    await attendre(page, '.sec-h');
    await page.getByRole("button", { name: "＋ PSA-Artikel" }).click();
    await page.waitForTimeout(400);
    let form = page.locator(".fp-form").first();
    await form.locator('label', { hasText: "Bezeichnung" }).locator("input").fill("PSA-EX-01");
    await form.locator('label', { hasText: "Einheit" }).locator("input").fill("Stück");
    // "Bestand" matche aussi "Mindestbestand" (hasText est une sous-chaine) :
    // violation de mode strict corrigee en prenant la PREMIERE occurrence
    // (l'ordre reel du formulaire place Bestand avant Mindestbestand).
    await form.locator('label', { hasText: "Bestand" }).locator("input").first().fill("10");
    await form.locator('label', { hasText: "Mindestbestand" }).locator("input").fill("2");
    await page.getByRole("button", { name: "Speichern" }).first().click();
    await page.waitForTimeout(1200);
    o.toast_artikel = await toastDe(page);
    const ligneArt = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).first();
    o.artikel_visible = await ligneArt.count().then((n) => n > 0);
    o.bestand_initial = await ligneArt.innerText().catch(() => null);

    await page.locator('[data-anker="verwaltung-psa-bestellung-anlegen"]').click();
    await page.waitForTimeout(400);
    form = page.locator(".fp-form").last();
    await form.locator('label:nth-of-type(1) .jw-knopf').click();
    await page.waitForTimeout(300);
    const optArt = page.locator('[role="option"]', { hasText: "PSA-EX-01" }).first();
    o.option_artikel_trouvee = await optArt.count().then((n) => n > 0);
    if (o.option_artikel_trouvee) await optArt.click();
    await form.locator('label', { hasText: "Menge" }).locator("input").fill("5");
    await form.locator('label', { hasText: "Lieferant" }).locator("input").fill("SIM5 Fournisseur Test");
    await form.locator('label', { hasText: "Betrag" }).locator("input").fill("20");
    await form.locator('input[type="date"]').fill("2026-10-21");
    await page.getByRole("button", { name: "Speichern" }).first().click();
    await page.waitForTimeout(1200);
    o.toast_bestellung = await toastDe(page);
    const ligneBest = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).last();
    o.bestellung_visible = await ligneBest.count().then((n) => n > 0);

    await ligneBest.locator('[data-anker="verwaltung.verwaltung.psa-bestellung-liefern"]').click();
    await page.waitForTimeout(1200);
    o.toast_livraison = await toastDe(page);
    const ligneArtApres = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).first();
    o.bestand_apres_livraison = await ligneArtApres.innerText().catch(() => null);
    await ligneArtApres.screenshot({ path: join(dir, "psa-apres-livraison.png") }).catch(() => {});

    // Retour motive
    const ligneBestApres = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).last();
    const retourBtn = ligneBestApres.locator('[data-testid^="psa-lieferung-zurueck-"]');
    o.retour_bouton_visible = await retourBtn.count().then((n) => n > 0);
    if (o.retour_bouton_visible) {
      await retourBtn.click();
      await page.waitForTimeout(500);
      const dialog = page.locator('.frage-bg[role="dialog"]').first();
      if (await dialog.count()) {
        await dialog.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 chapitre 4 (S020.P02) — retour motivé pour tester la non-duplication.");
        await dialog.getByRole("button", { name: "Zurücknehmen" }).click();
        await page.waitForTimeout(1200);
        o.toast_retour = await toastDe(page);
      }
    }
    const ligneArtApresRetour = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).first();
    o.bestand_apres_retour = await ligneArtApresRetour.innerText().catch(() => null);

    // Nouvelle livraison (meme Bestellung, repassee « bestellt »)
    const ligneBestRetour = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).last();
    const livrerBtn2 = ligneBestRetour.locator('[data-anker="verwaltung.verwaltung.psa-bestellung-liefern"]');
    o.livrer_de_nouveau_visible = await livrerBtn2.count().then((n) => n > 0);
    if (o.livrer_de_nouveau_visible) {
      await livrerBtn2.click();
      await page.waitForTimeout(1200);
      o.toast_nouvelle_livraison = await toastDe(page);
    }
    const ligneArtFinal = page.locator("tr[data-verwaltung-key]", { hasText: "PSA-EX-01" }).first();
    o.bestand_final = await ligneArtFinal.innerText().catch(() => null);
    await ligneArtFinal.screenshot({ path: join(dir, "psa-final.png") }).catch(() => {});
  } catch (e) { o.erreur = e.message; }
  r.S020 = o;
}

async function s022(page, r) {
  const o = {};
  try {
    await navigieren(page, "/dokumente");
    await attendre(page, 'table.tbl.vw-tbl tbody tr[data-verwaltung-key]');
    await waehlen(page, "verwaltung.ma-wahl", "Benoit Muster", { timeoutMs: 10000 });
    await page.waitForTimeout(800);
    const kasten = page.locator('[data-anker="verwaltung.unterlagenkasten"]');
    const ligne = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 100 SI Sicherungsposten" }).first();
    o.ligne_trouvee = await ligne.count().then((n) => n > 0);
    if (!o.ligne_trouvee) { r.S022 = o; return; }
    await ligne.locator('[data-anker="verwaltung.verwaltung.dokument-loeschen"]').click();
    await page.waitForTimeout(500);
    const dialog = page.locator('.frage-bg[role="dialog"]').first();
    o.dialogue_retrait = await dialog.count().then((n) => n > 0);
    if (o.dialogue_retrait) {
      await dialog.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 chapitre 4 (S022) — retrait d'exercice, à restaurer immédiatement.");
      await dialog.getByRole("button", { name: /^OK, löschen$/ }).click().catch(async () => {
        await dialog.locator(".btn-prim").click();
      });
      await page.waitForTimeout(1200);
      o.toast_retrait = await toastDe(page);
    }
    const absentDeLaListeActive = await kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 100 SI Sicherungsposten" }).count();
    o.absent_liste_active = absentDeLaListeActive === 0;
    const archive = page.locator("details.vw-archiv", { hasText: "Archivierte Dokumente" }).first();
    o.details_archiv_trouve = await archive.count().then((n) => n > 0);
    if (o.details_archiv_trouve) {
      await archive.locator("summary").click().catch(() => {});
      const ligneArchivee = archive.locator('[data-archiv]', { hasText: "Prüfungsschein 100 SI Sicherungsposten" }).first();
      o.ligne_archivee_visible = await ligneArchivee.count().then((n) => n > 0);
      if (o.ligne_archivee_visible) {
        await ligneArchivee.getByRole("button", { name: /Wiederherstellen/ }).click();
        await page.waitForTimeout(500);
        const dialog2 = page.locator('.frage-bg[role="dialog"]').first();
        if (await dialog2.count()) {
          await dialog2.locator("input.frage-voll, textarea.frage-voll").fill("SIM5 chapitre 4 (S022) — restauration de l'exercice.");
          await dialog2.getByRole("button", { name: "Wiederherstellen" }).click();
          await page.waitForTimeout(1200);
          o.toast_restauration = await toastDe(page);
        }
      }
    }
    const ligneRestauree = kasten.locator('[data-anker="verwaltung.dokument"]', { hasText: "Prüfungsschein 100 SI Sicherungsposten" }).first();
    o.restauree_dans_liste_active = await ligneRestauree.count().then((n) => n > 0);
    if (o.restauree_dans_liste_active) o.statut_apres_restauration = await ligneRestauree.locator('[data-anker="verwaltung.dokument.status"]').innerText().catch(() => null);
  } catch (e) { o.erreur = e.message; }
  r.S022 = o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/stamm" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S013-S022");
  try {
    resultat.build_servi = await lireBuild(c.page);
    await s013(c.page, resultat, dir);
    await s014(c.page, resultat);
    await s016(c.page, resultat, dir);
    await s017(c.page, resultat, dir);
    await s019(c.page, resultat, dir);
    await s020(c.page, resultat, dir);
    await s022(c.page, resultat);
    resultat.refus_lu = await refusGelesen(c.page).catch(() => null);
    resultat.ecritures = ecritures;
  } catch (e) { resultat.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const dirJ = dossierPreuve("chap3-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S013-S022-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
// GARDE D'IMPORT (ajoutée le 22.10 par S1-bureau, passe « priorité S028 ») :
// chap3-reprise-droits.mjs importe s013/s017/s019/s020 de ce module pour les
// rejouer un par un sans réinventer leurs sélecteurs. Sans cette garde,
// CET IMPORT LANCERAIT TOUT CE main() EN SECOND, un navigateur de plus sur
// le même compte p-rolle-verwaltung — exactement la collision de jeton que
// la règle des comptes interdit. Même recette que comptes.mjs/aides.mjs.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error("chap3 S013-S022 : ECHEC FATAL", e); process.exit(2); });
}
