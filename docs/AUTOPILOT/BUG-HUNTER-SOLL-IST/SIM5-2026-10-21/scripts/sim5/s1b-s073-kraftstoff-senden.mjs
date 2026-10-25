// S1B remesure · S073, finalise et ENVOIE la demande Kraftstoff (reprise du
// brouillon deja avance jusqu'a l'etape 5 par s1b-s073-kraftstoff-v2.mjs).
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

async function naviguerJusquaSenden(page) {
  await cliquerOnglet(page, "ma-tab-antr");
  await page.waitForTimeout(800);
  await page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({ timeout: 8000 });
  await page.waitForTimeout(800);
  await page.getByText("+ Neue Anfrage").first().click({ timeout: 8000 });
  await page.waitForTimeout(1000);
  // avance tant que "Weiter" existe et que "Anfrage senden" n'est pas encore la
  for (let i = 0; i < 6; i++) {
    const senden = page.getByRole("button", { name: /Anfrage senden/ });
    if (await senden.count().then(n => n > 0).catch(() => false)) return true;
    const sonstiges = page.getByText("Sonstiges", { exact: true }).first();
    if (await sonstiges.count().then(n => n > 0).catch(() => false)) {
      await sonstiges.click({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(400);
      const grundField = page.locator('input[type="text"], textarea').first();
      if (await grundField.count().then(n => n > 0).catch(() => false)) {
        const val = await grundField.inputValue().catch(() => "");
        if (!val) await grundField.fill("SIM5 S073 (S1B remesure) — fahrt fuer das buero, demande complete");
      }
    }
    const zielInput = page.locator('input[placeholder*="Bahnhofstr"]').first();
    if (await zielInput.count().then(n => n > 0).catch(() => false)) {
      const val = await zielInput.inputValue().catch(() => "");
      if (!val) await zielInput.fill("Rathausplatz 1, 67346 Speyer");
    }
    const weiter = page.getByRole("button", { name: /Weiter/ }).first();
    if (await weiter.count().then(n => n > 0).catch(() => false)) {
      await weiter.click({ timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(900);
    } else {
      break;
    }
  }
  return await page.getByRole("button", { name: /Anfrage senden/ }).count().then(n => n > 0).catch(() => false);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, instance: "S073" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S073-senden-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.senden_atteint = await naviguerJusquaSenden(c.page);
    if (!r.senden_atteint) throw new Error("etape Senden non atteinte");
    r.recap_texte = await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("Alles prüfen"), t.indexOf("Alles prüfen") + 900)).catch(() => null);
    await c.page.screenshot({ path: join(dir, "avant-envoi.png") }).catch(() => {});
    await c.page.getByRole("button", { name: /Anfrage senden/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-antr", { timeoutMs: 45000 });
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({ timeout: 8000 }).catch(() => {});
    await c.page.waitForTimeout(1200);
    r.meine_anfragen_apres_reload = await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("MEIN KRAFTSTOFF"), t.indexOf("MEIN KRAFTSTOFF") + 700)).catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
