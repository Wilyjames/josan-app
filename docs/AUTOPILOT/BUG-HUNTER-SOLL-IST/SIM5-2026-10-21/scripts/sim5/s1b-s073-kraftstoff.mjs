// S1B remesure 24-25.10 · S073 (le salarie prepare sa demande de Kraftstoff)
// Assistant 5 etapes : Schicht -> Start -> Umwege -> Fahrzeug -> Senden.
// Usage: node s1b-s073-kraftstoff.mjs <compte>
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(500); return { ok: true }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, instance: "S073" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S073-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({ timeout: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.getByText("+ Neue Anfrage").first().click({ timeout: 8000 });
    await c.page.waitForTimeout(800);

    // ETAPE 1 -- SCHICHT : pas de Schicht planifiee (blanc KW45 connu), on
    // choisit "Sonstiges" et on remplit le motif obligatoire.
    await c.page.getByText("Sonstiges", { exact: true }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(500);
    await c.page.locator('input[type="text"], textarea').first().fill("SIM5 S073 (S1B remesure) — fahrt fuer das buero, demande complete");
    await c.page.screenshot({ path: join(dir, "etape1.png") }).catch(() => {});
    await c.page.getByRole("button", { name: /Weiter/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1000);

    // ETAPE 2 -- START : Startadresse desormais pre-remplie depuis le profil
    // (S004 joue avant). Ziel-adresse = l'adresse du bureau/depot, a saisir.
    r.etape2_texte = await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("Von wo startest du?") - 20, t.indexOf("Von wo startest du?") + 400)).catch(() => null);
    const zielInput = c.page.locator('label:has-text("Ziel-Adresse") input, label:has-text("ZIEL-ADRESSE") input').first();
    const zielPresent = await zielInput.count().then(n => n > 0).catch(() => false);
    r.ziel_input_present = zielPresent;
    if (zielPresent) {
      const vide = (await zielInput.inputValue().catch(() => "")) === "";
      if (vide) await zielInput.fill("Hauptbahnhof, 67346 Speyer").catch(() => {});
    }
    await c.page.screenshot({ path: join(dir, "etape2.png") }).catch(() => {});
    await c.page.getByRole("button", { name: /Weiter/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1000);
    r.etape2_erreur = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);

    await c.page.screenshot({ path: join(dir, "etape3-ou-blocage.png") }).catch(() => {});
    r.texte_apres_etape2 = await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("JOSAN DENKT MIT"), t.indexOf("JOSAN DENKT MIT") + 1500)).catch(() => null);
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
