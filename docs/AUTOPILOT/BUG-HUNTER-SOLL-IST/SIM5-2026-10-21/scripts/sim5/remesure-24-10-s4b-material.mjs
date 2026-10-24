// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · ligne S4B (sous-agent de d2)
//  Compte : p-rolle-material SEUL. Chapitre 14 (catalogue, QR, sorties,
//  retours, radar) + conservation du stock + clause 525 + GMSR cross-
//  Baustelle (candidat ouvert) + part « chapitre 29 » (soldes ouverts A/B/C).
//  LECTURE SEULE DE BOUT EN BOUT : aucun clic d'écriture, aucun semis.
//  « Staging déjà semé : ne re-sème rien » (brief d2, 24.10).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreChargement(page, { maxSecondes = 180 } = {}) {
  for (let i = 0; i < maxSecondes / 3; i++) {
    await page.waitForTimeout(3000);
    const texte = await page.locator("body").innerText().then((t) => t.slice(0, 150)).catch(() => "");
    if (!/wird geladen/i.test(texte)) return true;
  }
  return false;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString(), ligne: "S4B", compte: "p-rolle-material" };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("remesure-24-10-s4b-material");
  try {
    const nav = await navigieren(c.page, "/material");
    R.navigation = nav;
    R.charge_dans_les_temps = await attendreChargement(c.page);
    if (!R.charge_dans_les_temps) throw new Error("écran bloqué sur « wird geladen » après 180s — ARRET, BLOCKED_ENV.");
    R.build_servi = await lireBuild(c.page);

    // ===== Onglet Bestand & Radar : inventaire + conservation =====
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1500);
    const lignesInv = c.page.locator('[data-anker="mat.inventar"] table tbody tr');
    const nInv = await lignesInv.count();
    R.inventaire = [];
    for (let i = 0; i < nInv; i++) {
      const cols = await lignesInv.nth(i).locator("td").allInnerTexts();
      R.inventaire.push(cols.map((s) => s.replace(/\s+/g, " ").trim()));
    }
    await c.page.locator('[data-anker="mat.inventar"]').screenshot({ path: join(dir, "1-bestand-inventaire.png") }).catch(() => {});
    R.conservation = R.inventaire.map((r) => {
      const gesamt = Number(String(r[3]).replace(/\D/g, ""));
      const draussen = Number(String(r[4]).replace(/\D/g, "")) || 0;
      const defekt = /^\d+$/.test(String(r[5]).trim()) ? Number(r[5]) : 0;
      const verfuegbar = Number(String(r[6]).replace(/[^\d]/g, "")) || 0;
      return { artikel: r[0], gesamt, draussen, defekt, verfuegbar, somme: draussen + defekt + verfuegbar, conforme: gesamt === draussen + defekt + verfuegbar };
    });
    R.conservation_cassee = R.conservation.filter((x) => Number.isFinite(x.gesamt) && !x.conforme);
    R.psa_lignes = R.inventaire.filter((r) => /psa/i.test(r[0] || "") || /psa/i.test(r[1] || "") || /psa/i.test(r[2] || ""));
    R.mat_dur_01 = R.inventaire.find((r) => r[0] === "MAT-DUR-01") || null;

    // Radar (engpass) — déjà sur l'onglet Bestand.
    R.radar_engpass = await c.page.locator('[data-anker="mat.engpass.position"]').allInnerTexts().catch(() => []);

    // ===== Onglet Woche (bearbeiten), KW45, lecture seule des Baustellen =====
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1200);
    try {
      await c.page.locator(".wp .jw-knopf").first().click();
      await c.page.waitForTimeout(300);
      const optKw45 = c.page.locator('[role="listbox"] [role="option"]', { hasText: "KW 45" }).first();
      await optKw45.waitFor({ state: "visible", timeout: 8000 });
      await optKw45.click();
      await c.page.waitForTimeout(800);
      R.semaine_choisie = "KW 45";
    } catch (e) { R.semaine_choisie_erreur = e.message; }
    await c.page.screenshot({ path: join(dir, "2-woche-kw45.png"), fullPage: true }).catch(() => {});
    const baustelleBlocs = c.page.locator('[data-anker="mat.baustelle"]');
    const nB = await baustelleBlocs.count();
    R.woche_baustellen = [];
    for (let i = 0; i < nB; i++) {
      const bloc = baustelleBlocs.nth(i);
      const titre = await bloc.locator("h2,h3,.sec-h,.sec-t").first().innerText().catch(() => "");
      const positions = bloc.locator('[data-anker="mat.position"]');
      const nP = await positions.count();
      const lignes = [];
      for (let j = 0; j < nP; j++) {
        const cols = await positions.nth(j).locator("td").allInnerTexts().catch(() => []);
        lignes.push(cols.map((s) => s.replace(/\s+/g, " ").trim()));
      }
      R.woche_baustellen.push({ titre, positions: nP, lignes });
    }

    // ===== Onglet Verlauf : lecture, filtre sur les 5 sujets du jeu =====
    await c.page.locator('button', { hasText: /^Verlauf$/ }).first().click();
    await c.page.waitForTimeout(1500);
    const sujets = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
    const lignesV = c.page.locator('.tbl tbody tr');
    const nV = await lignesV.count();
    R.verlauf_total_entries = nV;
    R.verlauf_echantillon = [];
    for (let i = 0; i < Math.min(nV, 60); i++) {
      const cols = await lignesV.nth(i).locator("td").allInnerTexts().catch(() => []);
      R.verlauf_echantillon.push(cols.map((s) => s.replace(/\s+/g, " ").trim()));
    }
    R.verlauf_par_sujet = {};
    for (const s of sujets) {
      R.verlauf_par_sujet[s] = R.verlauf_echantillon.filter((l) => l.some((c2) => c2.includes(s))).length;
    }
    await c.page.screenshot({ path: join(dir, "3-verlauf.png"), fullPage: false }).catch(() => {});

    // ===== Onglet Material-Lage mit Verbrauch =====
    await c.page.locator('[data-anker="mat-volet-verbrauch"]').click();
    await c.page.waitForTimeout(1500);
    R.verbrauch_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 400)).catch(() => "");
    await c.page.screenshot({ path: join(dir, "4-verbrauch.png"), fullPage: false }).catch(() => {});

    // ===== Onglet QR-Verfolgung : carte Artikel (clause 525), Journal =====
    await c.page.locator('button', { hasText: /QR-Verfolgung/ }).click();
    await c.page.waitForTimeout(1500);
    const boutonArtikel = c.page.locator("button", { hasText: /^📦 Artikel$/ }).first();
    if (await boutonArtikel.count()) { await boutonArtikel.click(); await c.page.waitForTimeout(1000); }
    const carteMatDur = c.page.locator(".mat-qr-karte", { hasText: "MAT-DUR-01" }).first();
    R.qr_carte_mat_dur_01_presente = await carteMatDur.count();
    if (await carteMatDur.count()) {
      R.qr_mat_dur_01_actions = await carteMatDur.locator("button").allInnerTexts().catch(() => []);
      await carteMatDur.screenshot({ path: join(dir, "5-qr-carte-mat-dur-01.png") }).catch(() => {});
    }
    const boutonJournal = c.page.locator("button", { hasText: /Journal/ }).first();
    if (await boutonJournal.count()) {
      await boutonJournal.click();
      await c.page.waitForTimeout(1000);
      const lignesJ = c.page.locator('[data-anker="material.journal.liste"] table tbody tr');
      const nJ = await lignesJ.count();
      R.qr_journal_total = nJ;
      R.qr_journal_echantillon = [];
      for (let i = 0; i < Math.min(nJ, 60); i++) {
        const cols = await lignesJ.nth(i).locator("td").allInnerTexts().catch(() => []);
        R.qr_journal_echantillon.push(cols.map((s) => s.replace(/\s+/g, " ").trim()));
      }
      await c.page.screenshot({ path: join(dir, "5b-qr-journal.png") }).catch(() => {});
    }

    // ===== Onglet Lage & Analyse =====
    await c.page.locator("button", { hasText: /Lage & Analyse/ }).click();
    await c.page.waitForTimeout(1500);
    R.lage_analyse_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 500)).catch(() => "");
    await c.page.screenshot({ path: join(dir, "6-lage-analyse.png"), fullPage: false }).catch(() => {});

    // ===== Onglet Lager-Abgleich : GMSR cross-Baustelle (candidat ouvert) =====
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1800);
    await c.page.screenshot({ path: join(dir, "7-lager-abgleich-vue-ensemble.png"), fullPage: true }).catch(() => {});
    const zeilesAbgleich = c.page.locator('[data-anker="mat.abgleich.zeile"]');
    const nZ = await zeilesAbgleich.count();
    R.abgleich_zeilesLength = nZ;
    R.abgleich_zeiles = [];
    for (let i = 0; i < nZ; i++) {
      // <details> fermé par défaut : ouvrir le sommaire (clic natif, aucune
      // écriture réseau) pour lire le détail par Baustelle dans le DOM.
      const det = zeilesAbgleich.nth(i);
      await det.locator("summary").click().catch(() => {});
      await c.page.waitForTimeout(150);
      const texte = await det.innerText().catch(() => "");
      R.abgleich_zeiles.push(texte.replace(/\s+/g, " | ").trim());
    }
    await c.page.screenshot({ path: join(dir, "7c-lager-abgleich-detail-ouvert.png"), fullPage: true }).catch(() => {});
    R.abgleich_gmsr = R.abgleich_zeiles.filter((t) => /GMSR/i.test(t));
    R.abgleich_sans_article = await c.page.locator('[data-anker="mat.abgleich.ohne-artikel"] .kf-item').allInnerTexts().catch(() => []);
    R.abgleich_groupes_unification = await c.page.locator('[data-anker="mat.abgleich.namensgruppe"]').allInnerTexts().catch(() => []);
    const gmsrDetail = c.page.locator('[data-anker="mat.abgleich.zeile"]', { hasText: "GMSR" }).first();
    if (await gmsrDetail.count()) { await gmsrDetail.screenshot({ path: join(dir, "7b-gmsr-detail.png") }).catch(() => {}); }

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("remesure-24-10-s4b-material : ECHEC FATAL", e); process.exit(2); });
