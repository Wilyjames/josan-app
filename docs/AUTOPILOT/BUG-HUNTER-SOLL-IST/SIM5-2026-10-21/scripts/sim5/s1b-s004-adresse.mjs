// S1B remesure 24.10-25.10 · S004/S012 (profil) — le salarie saisit sa
// propre adresse de depart (Startpunkt/Adresse) selon la fixture, champ
// autoservice qui "atterrit aussitot" dans les Stammdaten (texte de l'app).
// Usage: node s1b-s004-adresse.mjs <compte> "<adresse>"
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const ADRESSE = process.argv[3] || "Bahnhofstr. 5, 67346 Speyer";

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
  const r = { quand: new Date().toISOString(), compte: COMPTE, adresse: ADRESSE, instance: "S004/S012 (profil, Startpunkt/Adresse)" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S004-adresse-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-profil");
    const label = c.page.locator('label:has-text("Startpunkt")').first();
    await label.waitFor({ state: "visible", timeout: 15000 });
    const champ = label.locator("input").first();
    r.valeur_avant = await champ.inputValue().catch(() => null);
    await champ.fill(ADRESSE);
    await champ.blur().catch(() => {});
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-saisie.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-profil", { timeoutMs: 45000 });
    const label2 = c.page.locator('label:has-text("Startpunkt")').first();
    await label2.waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
    const champ2 = label2.locator("input").first();
    r.valeur_apres_reload = await champ2.inputValue().catch(() => null);
    r.banniere_incomplet_encore_presente = await c.page.getByText("Keine Startadresse hinterlegt").count().then((n) => n > 0).catch(() => null);
    await c.page.locator(".macontent").first().screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
