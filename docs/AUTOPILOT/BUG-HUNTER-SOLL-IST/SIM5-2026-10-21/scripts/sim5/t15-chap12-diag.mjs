// ============================================================
//  T15 · CHAPITRE 12 · Diagnostic AVANT tout geste — module Unterkunft
//  jamais joué par ce lot. Trouver : le chemin d'écran (une seule vue
//  "unterkunft", cinq onglets internes unterkunft.seg-*, pas un menu
//  replié comme Fuhrpark), l'état existant (combien de logements, de
//  contrats), et si le mois réel courant (octobre 2026, déjà fermé côté
//  Fuhrpark) bloque aussi les gestes d'ici.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

async function attendrePageChargee(page) {
  await wiederholtPruefen(async () => {
    const t = await page.locator("body").innerText().catch(() => "");
    return { ok: !/wird geladen/i.test(t) };
  }, { timeoutMs: 30000, taktMs: 800 });
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-unterkunft", { pfad: "/unterkunft" });
  try {
    await attendrePageChargee(c.page);
    await c.page.waitForTimeout(4000); // toast périmé du tout premier chargement (constat chapitre 11)
    resultat.pfad = await c.page.evaluate(() => location.pathname);
    resultat.segs = await c.page.locator('[data-anker^="unterkunft.seg-"]').evaluateAll((els) => els.map((e) => e.getAttribute("data-anker")));

    // ---- Onglet Unterkünfte (Haeuser) ----
    await c.page.locator('[data-anker="unterkunft.seg-haeuser"]').click();
    await c.page.locator('[data-anker="unterkunft.haeuser"]').first().waitFor({ state: "attached", timeout: 15000 });
    resultat.nb_logements = await c.page.locator('[data-anker="unterkunft.haeuser.karte"]').count();
    resultat.bouton_neu_present = await c.page.locator('[data-anker="unterkunft.haeuser.neu"]').count().then((n) => n > 0);

    // ---- Onglet Baustellen (Zuordnungen) ----
    await c.page.locator('[data-anker="unterkunft.seg-zuordnungen"]').click();
    await c.page.waitForTimeout(600);
    resultat.zuordnungen_texte_court = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 300);

    // ---- Onglet Verträge & Zahlungen ----
    await c.page.locator('[data-anker="unterkunft.seg-vertraege"]').click();
    await c.page.waitForTimeout(600);
    resultat.nb_vertraege = await c.page.locator('[data-anker="verwaltung-unterkunft-vertrag"]').count();

    // ---- Onglet Übersicht ----
    await c.page.locator('[data-anker="unterkunft.seg-uebersicht"]').click();
    await c.page.locator('[data-anker="unterkunft.uebersicht.kennzahlen"]').first().waitFor({ state: "attached", timeout: 15000 });
    resultat.uebersicht_leer = await c.page.locator('[data-anker="unterkunft.uebersicht.leer"]').count().then((n) => n > 0);

    // ---- Onglet Entscheidung ----
    await c.page.locator('[data-anker="unterkunft.seg-entscheidung"]').click();
    await c.page.waitForTimeout(600);
    resultat.entscheidung_liste_present = await c.page.locator('[data-anker="unterkunft-entscheidung.liste"]').count().then((n) => n > 0);
    resultat.entscheidung_leer = await c.page.locator('[data-anker="unterkunft-entscheidung.leer"]').count().then((n) => n > 0);
    resultat.entscheidung_kandidat_neu_present = await c.page.locator('[data-anker="unterkunft-entscheidung.kandidat-neu"]').count().then((n) => n > 0);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap12-journal");
  const pfad = join(dirJ, `diag-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
