// S1B remesure 25.10 · S042 (le salarie signale sa maladie, Krankmeldung+AU)
// Usage: node s1b-s042-krankmeldung.mjs <compte> <von:YYYY-MM-DD> <bis:YYYY-MM-DD>
import { chromium } from "@playwright/test";
import { writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m02";
const VON = process.argv[3] || "2026-11-17";
const BIS = process.argv[4] || "2026-11-18";
const PNG_1PX_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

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
  const r = { quand: new Date().toISOString(), compte: COMPTE, von: VON, bis: BIS, instance: "S042" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S042-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-testid="antrag-krank"]').first().click({ timeout: 8000 });
    await c.page.waitForTimeout(600);
    const modal = c.page.locator(".modal-bg .modal").first();
    await modal.waitFor({ state: "visible", timeout: 10000 });
    const dateInputs = modal.locator('input[type="date"]');
    await dateInputs.nth(0).fill(VON);
    await dateInputs.nth(1).fill(BIS);
    r.von_lu = await dateInputs.nth(0).inputValue().catch(() => null);
    r.bis_lu = await dateInputs.nth(1).inputValue().catch(() => null);
    const tmp = mkdtempSync(join(tmpdir(), "sim5-s042-"));
    const fotoPath = join(tmp, "au.png");
    writeFileSync(fotoPath, Buffer.from(PNG_1PX_BASE64, "base64"));
    const fileInput = modal.locator('input[type="file"]').first();
    if (await fileInput.count().then(n => n > 0).catch(() => false)) await fileInput.setInputFiles(fotoPath).catch(() => {});
    const textarea = modal.locator("textarea").first();
    if (await textarea.count().then(n => n > 0).catch(() => false)) await textarea.fill(`SIM5 S042 (S1B remesure 25.10) — signalement maladie par le salarie, ${VON}->${BIS}`).catch(() => {});
    await c.page.screenshot({ path: join(dir, "formulaire-rempli.png") }).catch(() => {});
    await modal.getByRole("button", { name: /^Senden$/ }).click({ timeout: 8000 });
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-antr", { timeoutMs: 45000 });
    await c.page.waitForTimeout(1000);
    r.liste_apres_reload = await c.page.locator('[data-testid="antr-meine"]').first().innerText().catch(() => null);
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
