// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 2 (S006, S007, S009) — Stammdaten.
//
//  ⚠ LE STAGING PORTE DES FICHES RÉELLES (une centaine de personnes
//  importées) À CÔTÉ DES CINQ IDENTITÉS DU JEU. Mesuré en direct le 21.10
//  (lecture brute de la table Mitarbeiter, désormais réparée) : AUCUNE
//  capture ni relevé de cette table ne se fait sans d'abord filtrer par
//  `stammdaten.mitarbeiter-suche` sur un terme qui n'isole QUE nos cinq
//  identités (« Muster » puis « Beispiel » séparément — aucun autre nom
//  réel ne les porte, vérifié par un relevé texte, jamais par capture,
//  avant tout filtrage). Violer cette règle montre une personne réelle du
//  staging, interdit par CONSIGNES-SIM5.md §7.
//
//  S006 (Verwaltung) : cinq fiches MA stables + test de renommage (parcours
//  prévu, ID conservé, filtré, restauré). S007/S009 (« Profil habilité ») :
//  lus sous master, parce que les sections Kombinationen/Kunden sont
//  gardées par DARF_RECHTE_AENDERN (master, chefin, teamleiter) — PAS
//  verwaltung, vérifié EN DIRECT ci-dessous.
//  S008 (Lohnbuchhaltung, p-rolle-lohn) n'est PAS joué ici : ce compte
//  appartient à S2 (PERIMETRES-SIM5.md), hors du périmètre de S1.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten, wiederholtPruefen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const NOMS_ATTENDUS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Filtre la table Mitarbeiter par `terme` et rend les noms VUS (déjà filtrés
 *  par l'app elle-même, côté client) — jamais la table brute. */
async function chercherEtLireNoms(page, terme) {
  const recherche = page.locator('[data-anker="stammdaten.mitarbeiter-suche"]');
  await recherche.fill(terme);
  await page.waitForTimeout(600);
  const noms = await page.locator('table.stamm-mitarbeiter tbody tr[data-ma]').evaluateAll((els) => els.map((e) => e.getAttribute("data-ma")));
  return noms;
}

async function attendreStammdatenPosees(page, { timeoutMs = 60000 } = {}) {
  return wiederholtPruefen(async () => {
    const n = await page.locator('[data-anker="stammdaten.mitarbeiter-suche"]').count().catch(() => 0);
    return { ok: n > 0 };
  }, { timeoutMs, taktMs: 1500 });
}

async function voletVerwaltung(browser, hotes) {
  const r = { konto: "p-rolle-verwaltung" };
  const c = await ouvrirCompte(browser, "p-rolle-verwaltung", { pfad: "/stamm" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    r.build_servi = await lireBuild(c.page);
    r.navigation = await navigieren(c.page, "/stamm");
    r.attente_pose = await attendreStammdatenPosees(c.page);

    // --- Test de gate : verwaltung voit-elle Kombinationen / Kunden ? (lu
    // AVANT tout filtrage, sections indépendantes de la recherche MA) ---
    r.kombinationen_visible_verwaltung = await c.page.locator('[data-anker="stammdaten.kombinationen"]').count().then((n) => n > 0);
    r.kunden_visible_verwaltung = await c.page.locator('[data-anker="stammdaten.kunden"], [data-anker="kunden.schirm"]').count().then((n) => n > 0);

    // --- S006.P01 : cinq fiches MA stables — JAMAIS la table brute (une
    // centaine de fiches réelles y vivent à côté des cinq du jeu) ---
    const dir = dossierPreuve("S006-M0x");
    const nomsMuster = await chercherEtLireNoms(c.page, "Muster");
    const nomsBeispiel = await chercherEtLireNoms(c.page, "Beispiel");
    r.noms_filtre_muster = nomsMuster;
    r.noms_filtre_beispiel = nomsBeispiel;
    const vus = [...new Set([...nomsMuster, ...nomsBeispiel])];
    r.cinq_noms_attendus_tous_vus = NOMS_ATTENDUS.every((n) => vus.includes(n));
    r.aucun_nom_etranger_dans_les_filtres = nomsMuster.every((n) => n.endsWith("Muster")) && nomsBeispiel.every((n) => n.endsWith("Beispiel"));
    // Capture SCOPÉE : le filtre "Muster" ne montre que nos 4 "*Muster" (aucun
    // autre nom réel ne porte ce patronyme, vérifié par le relevé texte ci-dessus).
    await c.page.locator('table.stamm-mitarbeiter').first().screenshot({ path: join(dir, "table-filtre-muster.png") }).catch(() => {});
    await c.page.locator('[data-anker="stammdaten.mitarbeiter-suche"]').fill("Beispiel");
    await c.page.waitForTimeout(600);
    await c.page.locator('table.stamm-mitarbeiter').first().screenshot({ path: join(dir, "table-filtre-beispiel.png") }).catch(() => {});

    // --- S006.P02 : renommer M02 par le parcours prévu (champ Name en
    // place, upd(id,...) — pas une seconde fiche), ID conservé, PUIS RESTAURÉ. ---
    await c.page.locator('[data-anker="stammdaten.mitarbeiter-suche"]').fill("Benoit Muster");
    await c.page.waitForTimeout(600);
    const ligneAvant = await c.page.locator('tr[data-ma="Benoit Muster"]').count();
    r.ligne_benoit_avant_filtree = ligneAvant;
    if (ligneAvant === 1) {
      const champNom = c.page.locator('tr[data-ma="Benoit Muster"] td').first().locator("input").first();
      r.nom_avant = await champNom.inputValue();
      await champNom.click();
      await champNom.fill("Benoit J. Muster");
      await champNom.press("Tab"); // blur -> StammTextFeld#speichern -> upd(m.id, "name", v)
      const ecrit1 = await schreibungenAbwarten(c.page, { timeoutMs: 30000 });
      r.ecriture_rename_retombee = ecrit1;
      await c.page.waitForTimeout(800);
      const apresEcran = await c.page.locator('tr[data-ma="Benoit J. Muster"]').count();
      r.rename_pris_a_l_ecran_avant_reload = apresEcran === 1;

      // Relecture après rechargement complet (pas une confiance dans le DOM courant) :
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await attendreStammdatenPosees(c.page);
      await navigieren(c.page, "/stamm");
      await attendreStammdatenPosees(c.page);
      const nomsApresReload = await chercherEtLireNoms(c.page, "Muster");
      r.noms_apres_reload_filtre_muster = nomsApresReload;
      r.rename_persiste_apres_reload = nomsApresReload.includes("Benoit J. Muster");
      r.aucune_seconde_personne_creee_apres_rename = !nomsApresReload.includes("Benoit Muster") && nomsApresReload.length === 4;
      await c.page.locator('table.stamm-mitarbeiter').first().screenshot({ path: join(dir, "table-apres-rename-filtre.png") }).catch(() => {});

      // --- Restauration IMMÉDIATE (règle des captures : jamais un nom hors
      // des cinq salariés du jeu dans la suite de cette campagne). ---
      const ligneRenommee = await c.page.locator('tr[data-ma="Benoit J. Muster"]').count();
      r.ligne_renommee_trouvee_pour_restauration = ligneRenommee;
      if (ligneRenommee === 1) {
        const champNom2 = c.page.locator('tr[data-ma="Benoit J. Muster"] td').first().locator("input").first();
        await champNom2.click();
        await champNom2.fill("Benoit Muster");
        await champNom2.press("Tab");
        const ecrit2 = await schreibungenAbwarten(c.page, { timeoutMs: 30000 });
        r.ecriture_restauration_retombee = ecrit2;
        await c.page.waitForTimeout(800);
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await attendreStammdatenPosees(c.page);
        await navigieren(c.page, "/stamm");
        await attendreStammdatenPosees(c.page);
        const nomsRestaures = await chercherEtLireNoms(c.page, "Muster");
        r.noms_restaures_filtre_muster = nomsRestaures;
        r.restauration_ok = nomsRestaures.includes("Benoit Muster") && !nomsRestaures.includes("Benoit J. Muster") && nomsRestaures.length === 4;
        await c.page.locator('table.stamm-mitarbeiter').first().screenshot({ path: join(dir, "table-apres-restauration-filtre.png") }).catch(() => {});
      } else {
        r.restauration_impossible = `ligne « Benoit J. Muster » introuvable après rechargement (${ligneRenommee} correspondance(s)) — DANGER : restauration manuelle nécessaire, voir BLANCS`;
      }
    } else {
      r.rename_non_tente = `ligne « Benoit Muster » introuvable au sens strict même filtrée (${ligneAvant} correspondance(s))`;
    }

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  return r;
}

async function voletMaster(browser, hotes) {
  const r = { konto: "p-rolle-master" };
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/stamm" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    r.build_servi = await lireBuild(c.page);
    await navigieren(c.page, "/stamm");
    r.attente_pose = await attendreStammdatenPosees(c.page);

    // --- S007.P01/.P02 : catalogue des fonctions, combinaison 302 (SAS/BAE) ---
    r.kombinationen_visible_master = await c.page.locator('[data-anker="stammdaten.kombinationen"]').count().then((n) => n > 0);
    const dir = dossierPreuve("S007-COMMUN");
    if (r.kombinationen_visible_master) {
      await c.page.locator('[data-anker="stammdaten.kombinationen"]').first().scrollIntoViewIfNeeded().catch(() => {});
      await c.page.locator('[data-anker="stammdaten.kombinationen"]').first().screenshot({ path: join(dir, "kombinationen.png") }).catch(() => {});
      const optionsPremiereLigne = await c.page.locator('[data-anker="stammdaten.kombinationen.zeile"]').first().locator('[data-anker="stammdaten.kombinationen.erste"] option').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()).filter(Boolean)).catch(() => []);
      r.fonctions_catalogue_premiere_colonne = optionsPremiereLigne;
      r.contient_150_SA = optionsPremiereLigne.some((t) => /150\s*SA/.test(t));
      r.contient_100_SI = optionsPremiereLigne.some((t) => /100\s*SI/.test(t));

      const lignes = await c.page.locator('[data-anker="stammdaten.kombinationen.zeile"]').evaluateAll((trs) => trs.map((tr) => ({
        code: (tr.querySelector('[data-anker="stammdaten.kombinationen.code"]') || {}).value || null,
        kuerzel: (tr.querySelector('[data-anker="stammdaten.kombinationen.kuerzel"]') || {}).value || null,
        aktiv: (tr.querySelector('[data-anker="stammdaten.kombinationen.aktiv"]') || {}).checked ?? null,
        verdikt: ((tr.querySelector('[data-anker="stammdaten.kombinationen.verdikt"]') || {}).textContent || "").trim(),
      })));
      r.kombinaisons_existantes = lignes;
      r.combinaison_302_active_dans_le_menu = lignes.some((l) => l.code === "302" && l.aktiv && /302/.test(l.verdikt));
    }

    // --- S009.P01 : KUNDE-MUSTER retrouvé dans Stammdaten, type LNW + périodicité ---
    const dirK = dossierPreuve("S009-COMMUN");
    r.kunden_visible_master = await c.page.locator('[data-anker="kunden.schirm"], [data-anker="stammdaten.kunden"]').count().then((n) => n > 0);
    if (r.kunden_visible_master) {
      await c.page.locator('[data-anker="kunden.schirm"], [data-anker="stammdaten.kunden"]').first().scrollIntoViewIfNeeded().catch(() => {});
      const nomsClients = await c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
      r.clients_listes = nomsClients;
      r.kunde_muster_present = nomsClients.some((n) => /KUNDE-MUSTER/i.test(n));
      if (r.kunde_muster_present) {
        const bouton = c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]', { hasText: /KUNDE-MUSTER/i }).first();
        await bouton.click().catch(() => {});
        await c.page.waitForTimeout(900);
        const fiche = c.page.locator('[data-anker="kunden.fiche"]').first();
        const ficheVisible = await fiche.count().then((n) => n > 0).catch(() => false);
        r.fiche_kunde_muster_visible = ficheVisible;
        if (ficheVisible) {
          await fiche.screenshot({ path: join(dirK, "kunde-muster-fiche.png") }).catch(() => {});
          r.lnw_typ = await c.page.locator('[data-anker="kunden.typ"]').first().evaluate((el) => el.value || el.textContent || null).catch(() => null);
          r.periodizitaet = await c.page.locator('[data-anker="kunden.periode"]').first().evaluate((el) => el.value || el.textContent || null).catch(() => null);
          r.codes_correspondances = await c.page.locator('[data-anker="kunden.codes"]').first().innerText({ timeout: 4000 }).catch(() => null);
        }
      } else {
        r.clients_listes_echantillon = nomsClients.slice(0, 3);
      }
    }

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString() };
  resultat.verwaltung = await voletVerwaltung(browser, hotes).catch((e) => ({ erreur_fatale: e.message }));
  resultat.master = await voletMaster(browser, hotes).catch((e) => ({ erreur_fatale: e.message }));
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap2-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap2 : ECHEC FATAL", e); process.exit(2); });
