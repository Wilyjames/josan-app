// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · BALAYAGE COMPLET (ordre du
//  coordinateur cloud, 22.10 16h00, relayé aussi en message direct) :
//  7 onglets Material, conservation du stock, unités (m/Stück/Box),
//  rattachement des noms (clause 555), PSA (lecture, domaine Verwaltung
//  hors de mon compte), semis des articles manquants (mètres, Box).
//
//  ⚠ BASCULE DE BUILD : index-DDW1eYaE.js -> index-BOLsSWdi.js (22.10
//  15h50, lot CPU, « les deux mondes servent le même code », vérifié par
//  GET anonyme avant ce script). Tout ce qui a été mesuré sur l'ancien
//  build est REJOUÉ ici sur le nouveau.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = "index-6_SYAMZ3.js"; // cc61e6dc6, POSE FAITE train 2 (staging+prod), 23.10 02h18 UTC

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreChargement(page, { maxSecondes = 540 } = {}) {
  for (let i = 0; i < maxSecondes / 5; i++) {
    await page.waitForTimeout(5000);
    const texte = await page.locator("body").innerText().then((t) => t.slice(0, 150)).catch(() => "");
    if (!/wird geladen/i.test(texte)) return true;
  }
  return false;
}

async function waehlenDans(page, wrapperLocator, optionText, { exact = false } = {}) {
  const knopf = wrapperLocator.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(300);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: optionText }).first();
  await opt.waitFor({ state: "visible", timeout: 8000 });
  const texte = (await opt.innerText()).trim();
  if (exact && texte !== optionText) throw new Error(`option « ${optionText} » : correspondance partielle (« ${texte} »)`);
  await opt.click();
  await page.waitForTimeout(250);
}

async function creerArtikel(page, { name, einheit, bestand, mindest, standort }) {
  await page.locator('button:has-text("+ Artikel")').click();
  await page.waitForTimeout(500);
  const form = page.locator(".kf-item.blau .fp-form");
  await form.locator('label:has-text("Bezeichnung") input').fill(name);
  await form.locator('label', { hasText: /^Einheit$/ }).locator("input").fill(einheit);
  await form.locator('label:has-text("Gesamtbestand") input').fill(String(bestand));
  if (mindest != null) await form.locator('label:has-text("Mindestbestand") input').fill(String(mindest));
  if (standort != null) await form.locator('label:has-text("Standort im Lager") input').fill(standort);
  await page.locator('button:has-text("Speichern")').click();
  const ecrit = await schreibungenAbwarten(page, { timeoutMs: 40000 });
  await page.waitForTimeout(800);
  return ecrit;
}

async function selectionnerSemaine(page, kwTexte) {
  await page.locator(".wp .jw-knopf").first().click();
  await page.waitForTimeout(300);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: kwTexte }).first();
  await opt.waitFor({ state: "visible", timeout: 8000 });
  await opt.click();
  await page.waitForTimeout(500);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("chap14-balayage-7-onglets");
  try {
    const nav = await navigieren(c.page, "/material");
    R.navigation = nav;
    R.charge_dans_les_temps = await attendreChargement(c.page);
    if (!R.charge_dans_les_temps) throw new Error("écran bloqué sur « wird geladen » après 180s — ARRET, environnement trop chargé.");
    R.build_servi = await lireBuild(c.page);
    if (R.build_servi !== BUILD_ATTENDU) { R.avertissement_build = `attendu ${BUILD_ATTENDU}, observé ${R.build_servi}`; }

    // ===== Onglet 1 : Bestand & Radar (inventaire, conservation, PSA) =====
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1500);
    const lignesInv = c.page.locator('[data-anker="mat.inventar"] table tbody tr');
    const nInv = await lignesInv.count();
    R.inventaire = [];
    for (let i = 0; i < nInv; i++) {
      const cols = await lignesInv.nth(i).locator("td").allInnerTexts();
      R.inventaire.push(cols.map((s) => s.replace(/\s+/g, " ").trim()));
    }
    R.psa_ex_01_present = R.inventaire.some((r) => r[0] && r[0].includes("PSA-EX-01"));
    R.mat_dur_01 = R.inventaire.find((r) => r[0] === "MAT-DUR-01") || null;
    await c.page.locator('[data-anker="mat.inventar"]').screenshot({ path: join(dir, "1-bestand-inventaire.png") }).catch(() => {});

    // Conservation du stock sur MAT-DUR-01 : Gesamt = Draußen + Defekt + Verfügbar.
    if (R.mat_dur_01) {
      const g = Number(String(R.mat_dur_01[3]).replace(/\D/g, ""));
      const d = Number(R.mat_dur_01[4]) || 0;
      const def = /^\d+$/.test(R.mat_dur_01[5]) ? Number(R.mat_dur_01[5]) : 0;
      const v = Number(R.mat_dur_01[6]) || 0;
      R.conservation_mat_dur_01 = { gesamt: g, draussen: d, defekt: def, verfuegbar: v, somme: d + def + v, conforme: g === d + def + v };
    }

    // Semis : article en MÈTRES (unité absente de l'inventaire courant).
    const aDejaMetre = R.inventaire.some((r) => /\bm\b/.test(r[3] || ""));
    R.semis_article_metre = { deja_present: aDejaMetre };
    if (!aDejaMetre) {
      R.semis_article_metre.creation = await creerArtikel(c.page, {
        name: "SIM5-KABEL-METRE-01", einheit: "m", bestand: 200, mindest: 20, standort: "Lager (SIM5 ch.14, sonde unité m)",
      });
      await c.page.waitForTimeout(800);
      const ligneM = c.page.locator('[data-anker="mat.inventar"] table tbody tr', { hasText: "SIM5-KABEL-METRE-01" }).first();
      R.semis_article_metre.ligne_creee = await ligneM.count();
      await ligneM.screenshot({ path: join(dir, "1b-article-metre.png") }).catch(() => {});
    }

    // ===== Onglet 2 : Woche (bearbeiten) — vérifier persistance des semis post-bascule, + Box ATWS =====
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1200);
    await selectionnerSemaine(c.page, "KW 45");
    const titres = ["Musterstadt A - déroulement nominal", "Musterstadt B - imprévus", "Musterstadt C - évolution de commande"];
    R.semis_post_bascule = [];
    for (const [i, t] of titres.entries()) {
      const bloc = c.page.locator('[data-anker="mat.baustelle"]', { hasText: t }).first();
      const n = await bloc.locator('[data-anker="mat.position"]').count().catch(() => 0);
      R.semis_post_bascule.push({ baustelle: t, positions: n });
      // Capture bornée au seul bloc Baustelle/article (zone matériel), jamais la fenêtre entière.
      await bloc.screenshot({ path: join(dir, `2-woche-kw45-${String.fromCharCode(65 + i)}.png`) }).catch(() => {});
    }

    // Semis Box : ajouter une position ATWS (article réel) avec un nombre de Box, sur Baustelle A.
    try {
      const blocA = c.page.locator('[data-anker="mat.baustelle"]', { hasText: titres[0] }).first();
      await blocA.locator('[data-anker="mat.position-neu"]').click();
      await c.page.waitForTimeout(700);
      const ligne = blocA.locator('[data-anker="mat.position"]').last();
      await ligne.locator("td").nth(1).locator("input").fill("ATWS SE");
      await c.page.waitForTimeout(400);
      await ligne.locator("td").nth(2).locator("input").fill("2");
      await c.page.waitForTimeout(300);
      const champBox = ligne.locator('td').nth(3).locator("input");
      R.semis_box = { champ_box_visible: await champBox.count() > 0 };
      if (await champBox.count()) {
        await champBox.fill("3");
        R.semis_box.rempli = true;
      }
      await c.page.waitForTimeout(2500);
      await ligne.screenshot({ path: join(dir, "2b-semis-box-atws.png") }).catch(() => {});
    } catch (e) { R.semis_box = { erreur: e.message }; }

    // ===== Onglet 3 : Verlauf =====
    await c.page.locator('[data-anker="mat-volet-woche"]').click().catch(() => {});
    await c.page.waitForTimeout(500);
    const verlaufBtn = c.page.locator('button', { hasText: /^Verlauf$/ }).first();
    if (await verlaufBtn.count()) {
      await verlaufBtn.click();
      await c.page.waitForTimeout(1500);
      R.verlauf_entries = await c.page.locator('.tbl tbody tr').count().catch(() => 0);
      await c.page.screenshot({ path: join(dir, "3-verlauf.png"), fullPage: false }).catch(() => {});
    }

    // ===== Onglet 4 : Material-Lage mit Verbrauch =====
    await c.page.locator('[data-anker="mat-volet-verbrauch"]').click().catch(() => {});
    await c.page.waitForTimeout(1500);
    R.verbrauch_charge = await c.page.locator("body").innerText().then((t) => t.length > 200).catch(() => false);
    await c.page.screenshot({ path: join(dir, "4-verbrauch.png"), fullPage: false }).catch(() => {});

    // ===== Onglet 5 : QR-Verfolgung (mouvements, carte article) =====
    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click().catch(() => {});
    await c.page.waitForTimeout(1500);
    await c.page.locator("button", { hasText: /^📦 Artikel$/ }).first().click().catch(() => {});
    await c.page.waitForTimeout(1000);
    const carteMatDur = c.page.locator(".mat-qr-karte", { hasText: "MAT-DUR-01" }).first();
    R.qr_carte_mat_dur_01_presente = await carteMatDur.count();
    await carteMatDur.screenshot({ path: join(dir, "5-qr-carte-mat-dur-01.png") }).catch(() => {});

    // ===== Onglet 6 : Lage & Analyse =====
    await c.page.locator("button", { hasText: /Lage & Analyse/ }).click().catch(() => {});
    await c.page.waitForTimeout(1500);
    R.lage_analyse_charge = await c.page.locator("body").innerText().then((t) => t.length > 200).catch(() => false);
    await c.page.screenshot({ path: join(dir, "6-lage-analyse.png"), fullPage: false }).catch(() => {});

    // ===== Onglet 7 : Lager-Abgleich (re-vérification post-bascule) =====
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1800);
    await c.page.screenshot({ path: join(dir, "7-lager-abgleich-vue-ensemble.png") }).catch(() => {});
    R.abgleich_post_bascule = {
      articles_planifies: await c.page.locator('[data-anker="mat.abgleich.zeile"]').count().catch(() => 0),
      sans_article: await c.page.locator('[data-anker="mat.abgleich.ohne-artikel"] .kf-item').allInnerTexts().catch(() => []),
      groupes_unification: await c.page.locator('[data-anker="mat.abgleich.namensgruppe"]').allInnerTexts().catch(() => []),
    };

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
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-balayage-7-onglets : ECHEC FATAL", e); process.exit(2); });
