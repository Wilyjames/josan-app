// ============================================================
//  S1-bureau · CHAPITRE 8, LE RESTE :
//   (A) S037.P02 rejoue PROPREMENT (Alice Muster) : un vrai changement de
//       valeur (pas un rond-trip a l'identique, qui court-circuite a dessein
//       — repository.js#urlaubSpeichern, "zielErreicht"), avec une attente
//       avant de lire le toast (la premiere tentative lisait le toast sans
//       attendre). Restauration a la valeur EXACTE que le formulaire avait
//       sous les yeux en ouvrant (lue dans l'input lui-meme, PAS devinee
//       depuis l'affichage "—" : VerwaltungBereich.jsx#start prereplit
//       l'Anspruch au standard du contrat quand il est vide, et Speichern
//       ecrit toujours un nombre explicite — "0" serait une FAUSSE
//       restauration).
//   (B) S041.P02 — trois lectures du compte Urlaub de Daria Muster (sujet
//       vierge, aucune Urlaub en cours, sa Krankmeldung du 11.11 est d'un
//       AUTRE type donc hors du perimetre du chevauchement) : AVANT la
//       demande, ENTRE Genehmigen et storno (le point qui manquait a la
//       passe precedente), APRES le storno.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const DIR = dossierPreuve("chap8-reste");

async function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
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

async function josanWahlParLabel(page, labelTexte, cibleTexte, { timeoutMs = 8000 } = {}) {
  const label = page.locator("label", { hasText: labelTexte }).first();
  const knopf = label.locator(".jw-knopf").first();
  return ouvrirEtChoisir(page, knopf, cibleTexte, { timeoutMs, nomPourErreur: labelTexte });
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

async function attendreTableUrlaub(page) {
  await navigieren(page, "/urlaubverw");
  const tbl = page.locator('table.tbl.vw-tbl tbody tr').first();
  const premier = await tbl.waitFor({ state: "attached", timeout: 150000 }).then(() => true).catch(() => false);
  if (!premier) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(page, "/urlaubverw");
    await tbl.waitFor({ state: "attached", timeout: 150000 });
  }
  return { premier };
}

function ligneCompte(page, nom) {
  const ligne = page.locator("tr", { hasText: nom }).first();
  return {
    ligne,
    lire: async () => ({
      anspruch: await ligne.locator('td[data-lbl]').nth(1).innerText().catch(() => null),
      genommen: await ligne.locator('td[data-lbl]').nth(2).innerText().catch(() => null),
      uebertrag: await ligne.locator('td[data-lbl]').nth(3).innerText().catch(() => null),
      rest: await ligne.locator('td[data-lbl]').nth(4).innerText().catch(() => null),
    }),
  };
}

// ---------------------------------------------------------------
//  (A) S037.P02, rejoue proprement — p-rolle-verwaltung
// ---------------------------------------------------------------
async function s037P02Propre(page, r) {
  const o = {};
  await attendreTableUrlaub(page);
  const { ligne, lire } = ligneCompte(page, "Alice Muster");
  o.avant_affiche = await lire();

  const btnBearbeiten = ligne.locator('[data-anker="verwaltung-urlaubskonto-bearbeiten"]');
  o.bearbeiten_visible = await btnBearbeiten.count().then((n) => n > 0);
  if (!o.bearbeiten_visible) { r.S037_P02_rejoue = o; return; }

  await btnBearbeiten.click();
  await page.waitForTimeout(300);
  const champAnspruch = ligne.locator('td[data-lbl]').nth(1).locator('input');
  // LA VALEUR EXACTE que le formulaire a sous les yeux en ouvrant (le
  // préremplissage au standard du contrat si le champ est vide,
  // VerwaltungBereich.jsx#start) — c'est CELLE-LÀ qu'il faut remettre pour
  // une vraie restauration, pas "0" devine depuis l'affichage "—".
  const valeurOrigineInput = await champAnspruch.inputValue().catch(() => null);
  o.entwurf_origine_lu_dans_le_formulaire = valeurOrigineInput;

  // UN VRAI CHANGEMENT : Anspruch -> une valeur distincte de l'origine (un
  // chiffre de "correction de l'exercice", prevu par le texte source de
  // S037 — "corrections de l'exercice"). Alice Muster n'a aucune demande
  // Urlaub en cours (relu avant ce geste), aucun autre train ne lit ce
  // compte PENDANT la fenetre de cette preuve (quelques secondes).
  const valeurTest = (Number(valeurOrigineInput) || 0) + 3;
  await champAnspruch.fill(String(valeurTest));
  await page.waitForTimeout(200);
  await ligne.getByRole("button", { name: /Speichern/ }).click();
  await page.waitForTimeout(2500);
  o.toast_apres_changement = await toastDe(page);

  // Relecture SANS reload (etat React) : le changement doit deja s'y voir.
  o.apres_changement_sans_reload = await lire();

  // Relecture AVEC un vrai reload : la vraie preuve de persistance.
  await page.reload({ waitUntil: "domcontentloaded" });
  await attendreTableUrlaub(page);
  const apres1 = ligneCompte(page, "Alice Muster");
  o.apres_reload = await apres1.lire();
  o.persistance_prouvee = o.apres_reload.anspruch === String(valeurTest) && o.apres_reload.anspruch !== o.avant_affiche.anspruch;

  // ---- Remise EXACTE a l'origine (meme valeur que `valeurOrigineInput`,
  // pas une estimation) ----
  const btnBearbeiten2 = apres1.ligne.locator('[data-anker="verwaltung-urlaubskonto-bearbeiten"]');
  o.remise_bearbeiten_visible = await btnBearbeiten2.count().then((n) => n > 0);
  if (o.remise_bearbeiten_visible) {
    await btnBearbeiten2.click();
    await page.waitForTimeout(300);
    const champAnspruch2 = apres1.ligne.locator('td[data-lbl]').nth(1).locator('input');
    await champAnspruch2.fill(String(valeurOrigineInput ?? ""));
    await page.waitForTimeout(200);
    await apres1.ligne.getByRole("button", { name: /Speichern/ }).click();
    await page.waitForTimeout(2500);
    o.toast_remise = await toastDe(page);
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await attendreTableUrlaub(page);
  const apresFinal = ligneCompte(page, "Alice Muster");
  o.apres_remise_et_reload = await apresFinal.lire();
  o.remise_confirmee = o.apres_remise_et_reload.anspruch === o.avant_affiche.anspruch;

  r.S037_P02_rejoue = o;
}

// ---------------------------------------------------------------
//  (B) S041.P02 — trois lectures (Daria Muster, sujet vierge)
// ---------------------------------------------------------------
async function s041LectureAvant_Verwaltung(page, r) {
  await attendreTableUrlaub(page);
  const { lire } = ligneCompte(page, "Daria Muster");
  r.S041_releve = { avant_demande: await lire() };
}

async function s041Saisie(page, r) {
  r.saisie = await telefonischErfassen(page, { nom: "Daria Muster", typ: "urlaub", von: "2026-11-26", bis: "2026-11-26", notiz: "SIM5 S041 — lecture intermediaire du compte (sujet vierge, periode d'exercice propre, distincte de toute autre periode jouee)" });
}

async function s041GenehmigenEtLectureIntermediaire(page, r) {
  const o = {};
  await navigieren(page, "/antr");
  await page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });
  const ligne = trouverLigne(page, { nom: "Daria Muster", typ: "urlaub" });
  o.ligne_trouvee = await ligne.count().then((n) => n > 0);
  if (o.ligne_trouvee) {
    const btn = ligne.getByRole("button", { name: /^Genehmigen$/ });
    if (await btn.count()) { await btn.click(); await page.waitForTimeout(4000); o.toast_genehmigen = await toastDe(page); }
  }
  r.decision_genehmigen = o;
}

async function s041LectureIntermediaire(page, r) {
  await attendreTableUrlaub(page);
  const { lire } = ligneCompte(page, "Daria Muster");
  r.S041_releve.entre_genehmigen_et_storno = await lire();
}

async function s041StornoEtLectureFinale(page, r) {
  const o = {};
  await navigieren(page, "/antr");
  await page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });
  const ligne = trouverLigne(page, { nom: "Daria Muster", typ: "urlaub" });
  const btnStorno = ligne.getByRole("button", { name: /stornieren/ });
  o.storno_bouton_visible = await btnStorno.count().then((n) => n > 0);
  if (o.storno_bouton_visible) {
    await btnStorno.click();
    await page.waitForTimeout(500);
    const boite = page.locator(".frage-box");
    await boite.locator(".frage-voll").fill("SIM5 S041 — storno, verification du credit du jour au compte").catch(() => {});
    await boite.getByRole("button", { name: /^Ja, stornieren$/ }).click().catch(() => {});
    await page.waitForTimeout(4000);
    o.toast_storno = await toastDe(page);
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await navigieren(page, "/antr");
  await page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 150000 });
  o.statut_final_apres_reload = await trouverLigne(page, { nom: "Daria Muster", typ: "urlaub" }).innerText().catch(() => null);
  r.decision_storno = o;

  await attendreTableUrlaub(page);
  const { lire } = ligneCompte(page, "Daria Muster");
  r.S041_releve.apres_storno = await lire();
  await page.screenshot({ path: join(DIR, "urlaubverw-daria-apres-storno.png") }).catch(() => {});
}

async function main() {
  mkdirSync(DIR, { recursive: true });
  const executablePath = resoudreCheminChromium();
  const resultat = { quand: new Date().toISOString() };

  // ---- Passe 1 : p-rolle-verwaltung — (A) + lecture AVANT de (B) + saisie ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/urlaubverw" });
    try {
      resultat.build_servi = await c.page.evaluate(() => {
        const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
        const i = s.find((x) => /index-.*\.js/.test(x || ""));
        return i ? i.replace(/^.*\//, "") : null;
      }).catch(() => null);
      try { await s037P02Propre(c.page, resultat); } catch (e) { resultat.erreur_s037 = String(e && e.message || e); }
      try { await s041LectureAvant_Verwaltung(c.page, resultat); } catch (e) { resultat.erreur_s041_avant = String(e && e.message || e); }
      try { await s041Saisie(c.page, resultat); } catch (e) { resultat.erreur_s041_saisie = String(e && e.message || e); }
    } catch (e) { resultat.erreur_verwaltung = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe 2 : p-rolle-chefin — Genehmigen ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
    try { await s041GenehmigenEtLectureIntermediaire(c.page, resultat); }
    catch (e) { resultat.erreur_chefin_genehmigen = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe 3 : p-rolle-verwaltung — lecture INTERMEDIAIRE ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/urlaubverw" });
    try { await s041LectureIntermediaire(c.page, resultat); }
    catch (e) { resultat.erreur_lecture_intermediaire = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  // ---- Passe 4 : p-rolle-chefin — storno ----
  {
    const browser = await chromium.launch({ headless: true, executablePath });
    const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
    try { await s041StornoEtLectureFinale(c.page, resultat); }
    catch (e) { resultat.erreur_storno = String(e && e.message || e); }
    finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  }

  const dirJ = dossierPreuve("chap3-journal");
  const pfad = join(dirJ, `chap8-reste-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap8-reste : ECHEC FATAL", e); process.exit(2); });
