// S1B remesure 25.10 · S049 (le salarie demande un Vorschuss)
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
  const r = { quand: new Date().toISOString(), compte: COMPTE, instance: "S049" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S049-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.waitForTimeout(800);
    await c.page.locator(".antr-vorschuss").first().click({ timeout: 8000 });
    await c.page.waitForTimeout(800);
    const betragInput = c.page.locator('input[inputmode="decimal"]').first();
    r.betrag_input_present = await betragInput.count().then(n => n > 0).catch(() => false);
    if (r.betrag_input_present) await betragInput.fill("150");
    const grundInput = c.page.locator('textarea').first();
    if (await grundInput.count().then(n => n > 0).catch(() => false)) {
      await grundInput.fill("SIM5 S049 (S1B remesure 25.10) — demande de Vorschuss, test auto-service");
    }
    await c.page.screenshot({ path: join(dir, "formulaire-rempli.png") }).catch(() => {});
    await c.page.getByRole("button", { name: /Antrag senden/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    r.erreur_formulaire = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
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
