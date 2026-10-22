// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 12 (TRAIN UNTERKUNFT) · RECONNAISSANCE.
//  Lecture seule : aucune écriture. Observe l'écran réel avant toute
//  conclusion (CONSIGNES-SIM5.md §0 : la preuve d'écran vient avant tout
//  raisonnement).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), konto: "p-rolle-unterkunft" };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);
    r.navigation = await navigieren(c.page, "/unterkunft");
    await c.page.waitForTimeout(1500);
    const dir = dossierPreuve("chap12-recon");

    // Onglets visibles (segments du Bereich)
    r.segments = {};
    for (const seg of ["entscheidung", "uebersicht", "haeuser", "zuordnungen", "vertraege"]) {
      r.segments[seg] = await c.page.locator(`[data-anker="unterkunft.seg-${seg}"]`).count().then((n) => n > 0);
    }

    // --- Onglet Unterkünfte (haeuser) : les logements existants ---
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click().catch(() => {});
    await c.page.waitForTimeout(900);
    const cartes = await c.page.locator('[data-anker="unterkunft.haeuser.karte"]').count();
    r.haeuser_cartes_count = cartes;
    r.haeuser_texte = await c.page.locator('[data-anker="unterkunft.haeuser.karte"]').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, " ").trim().slice(0, 400)));
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().screenshot({ path: join(dir, "haeuser-onglet.png") }).catch((e) => { r.capture_haeuser_erreur = e.message; });

    // --- Onglet Baustellen (zuordnungen) ---
    await c.page.locator('[data-anker="unterkunft.seg-zuordnungen"]').click().catch(() => {});
    await c.page.waitForTimeout(900);
    r.zuordnungen_texte = await c.page.evaluate(() => (document.querySelector(".app, #root, body")?.innerText || "").slice(0, 0)); // ne rien lire en brut ici (piege de lecture)
    const zuordnungenSection = c.page.locator("section, div").filter({ hasText: /Baustellen/i }).first();
    r.zuordnungen_capture_tentee = true;
    await c.page.screenshot({ path: join(dir, "zuordnungen-onglet-pleine-page.png"), fullPage: false }).catch(() => {});

    // --- Onglet Verträge & Zahlungen (vertraege) ---
    await c.page.locator('[data-anker="unterkunft.seg-vertraege"]').click().catch(() => {});
    await c.page.waitForTimeout(900);
    await c.page.screenshot({ path: join(dir, "vertraege-onglet-pleine-page.png"), fullPage: false }).catch(() => {});

    // --- Onglet Übersicht ---
    await c.page.locator('[data-anker="unterkunft.seg-uebersicht"]').click().catch(() => {});
    await c.page.waitForTimeout(900);
    r.uebersicht_kennzahl_kapazitaet = await c.page.locator('[data-anker="unterkunft.uebersicht.kennzahl.kapazitaet"]').innerText({ timeout: 4000 }).catch(() => null);
    await c.page.locator('[data-anker="unterkunft.uebersicht.kennzahlen"]').screenshot({ path: join(dir, "uebersicht-kennzahlen.png") }).catch(() => {});

    // --- Onglet Entscheidung ---
    await c.page.locator('[data-anker="unterkunft.seg-entscheidung"]').click().catch(() => {});
    await c.page.waitForTimeout(900);
    r.entscheidung_present = await c.page.locator('[data-anker="unterkunft-entscheidung"]').count().then((n) => n > 0);
    r.entscheidung_liste_count = await c.page.locator('[data-anker="unterkunft-entscheidung.fall"]').count().catch(() => 0);
    r.entscheidung_leer = await c.page.locator('[data-anker="unterkunft-entscheidung.leer"]').count().then((n) => n > 0).catch(() => false);
    await c.page.locator('[data-anker="unterkunft-entscheidung"]').screenshot({ path: join(dir, "entscheidung-onglet.png") }).catch((e) => { r.capture_entscheidung_erreur = e.message; });

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
    r.ecritures_au_chargement = ecritures;
    off();
  } catch (e) {
    r.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("chap12-journal");
  const pfad = join(dirJ, `RECON-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("chap12-recon : ECHEC FATAL", e); process.exit(2); });
