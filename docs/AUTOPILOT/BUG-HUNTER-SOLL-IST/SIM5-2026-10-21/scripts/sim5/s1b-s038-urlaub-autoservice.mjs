// ============================================================
//  S1B remesure 24.10 · S038 (auto-service) — le salarie depose SA PROPRE
//  demande d'Urlaub depuis Mitarbeiter -> Antraege -> Urlaub. Adapte de
//  chap8-s038-m03-autoservice.mjs (sim5/kap-ma, 22.10) pour un compte/une
//  periode generiques, sans chevauchement attendu (verdict ALLOW simple,
//  pas un test du garde-fou n36).
//  Usage: node s1b-s038-urlaub-autoservice.mjs <compte> <von:YYYY-MM-DD> <bis:YYYY-MM-DD>
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const VON = process.argv[3] || "2026-11-12";
const BIS = process.argv[4] || "2026-11-12";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const spaeter = page.getByRole("button", { name: /Später einrichten/ });
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(500); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    if (await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); await page.waitForTimeout(300); continue; }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function compterLignesUrlaub(page) {
  const liste = page.locator('[data-testid="antr-meine"] .antr-item');
  const n = await liste.count().catch(() => 0);
  const textes = [];
  for (let i = 0; i < n; i++) textes.push(await liste.nth(i).innerText().catch(() => null));
  return { nb_total: n, textes };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, von: VON, bis: BIS, instance: "S038" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S038-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.locator('[data-testid="antr-meine"]').first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
    r.avant = await compterLignesUrlaub(c.page);

    const boutonUrlaub = c.page.locator('[data-anker="ma-antrag-urlaub"]');
    await boutonUrlaub.first().waitFor({ state: "visible", timeout: 10000 });
    await boutonUrlaub.first().click();
    await c.page.waitForTimeout(400);
    const modal = c.page.locator(".modal-bg .modal");
    await modal.first().waitFor({ state: "visible", timeout: 10000 });
    // S1B remesure 24.10, build index-Biw7pYda.js : le label "Von"/"Bis" est
    // un SIBLING du champ (pas un wrapper), ex. <label>Von</label><span
    // class="datum-feld"><input type="date">...</span> -- un selecteur
    // `label:has-text("Von") input[type=date]` ne descend donc jamais dans
    // l'input. Les deux dates sont les deux seuls input[type=date] de la
    // modale, dans l'ordre Von puis Bis (confirme par diagnostic DOM).
    const dateInputs = modal.locator('input[type="date"]');
    const vonInput = dateInputs.nth(0);
    const bisInput = dateInputs.nth(1);
    await vonInput.fill(VON);
    await bisInput.fill(BIS);
    r.von_lu = await vonInput.inputValue().catch(() => null);
    r.bis_lu = await bisInput.inputValue().catch(() => null);
    await modal.locator("textarea").first().fill(`SIM5 S038 auto-service (S1B remesure 24.10) — depot par le salarie lui-meme, ${VON}->${BIS}`).catch(() => {});
    await c.page.screenshot({ path: join(dir, "formulaire-rempli.png"), fullPage: false }).catch(() => {});
    await modal.getByRole("button", { name: /^Senden$/ }).click();
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    r.erreur_formulaire = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
    r.modal_encore_ouvert = await modal.count().then((n) => n > 0).catch(() => false);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png"), fullPage: false }).catch(() => {});
    if (r.modal_encore_ouvert) await c.page.locator(".m-x").first().click().catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-antr", { timeoutMs: 45000 });
    await c.page.locator('[data-testid="antr-meine"]').first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
    r.apres_reload = await compterLignesUrlaub(c.page);
    await c.page.locator('[data-testid="antr-meine"]').first().screenshot({ path: join(dir, "antr-meine-apres.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
