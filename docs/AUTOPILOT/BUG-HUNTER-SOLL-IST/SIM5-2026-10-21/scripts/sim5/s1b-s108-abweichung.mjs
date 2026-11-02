// S1B remesure 25.10 · S108 (QM — le salarie signale ce qu'il constate).
// Un SEUL signalement reel, autorise par la coordination (d2) pour M01.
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
  const r = { quand: new Date().toISOString(), compte: COMPTE, instance: "S108" };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S108-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await cliquerOnglet(c.page, "ma-tab-heute");
    await c.page.waitForTimeout(1200);
    await c.page.getByRole("button", { name: /Abweichung melden/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1000);
    await c.page.screenshot({ path: join(dir, "formulaire-vide.png") }).catch(() => {});

    // "Was ist passiert ?" -- probablement un selecteur jw-knopf (meme
    // famille que Material/Kraftstoff) ; "Wo ?" et "Beschreibung" des champs
    // texte/textarea.
    const texts = c.page.locator('input[type="text"]:visible, textarea:visible');
    const nTexts = await texts.count().catch(() => 0);
    r.nb_champs_texte = nTexts;
    if (nTexts >= 1) await texts.nth(0).fill("SIM5 S108 (S1B remesure 25.10) — signalement reel autorise par d2").catch(() => {});
    if (nTexts >= 2) await texts.nth(1).fill("Musterstadt A - déroulement nominal").catch(() => {});

    const jwKnopf = c.page.locator('.jw-knopf, button[aria-haspopup="listbox"]').first();
    r.selecteur_present = await jwKnopf.count().then(n => n > 0).catch(() => false);
    if (r.selecteur_present) {
      await jwKnopf.click({ timeout: 4000 }).catch(() => {});
      await c.page.waitForTimeout(500);
      const premiereOption = c.page.locator('[role="option"], li').first();
      if (await premiereOption.count().then(n => n > 0).catch(() => false)) {
        r.option_choisie = await premiereOption.innerText().catch(() => null);
        await premiereOption.click({ timeout: 4000 }).catch(() => {});
      }
    }
    await c.page.screenshot({ path: join(dir, "formulaire-rempli.png") }).catch(() => {});

    await c.page.getByRole("button", { name: /^Melden$/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    r.erreur_formulaire = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-heute", { timeoutMs: 45000 });
    await c.page.waitForTimeout(1200);
    r.texte_heute_apres_reload = await c.page.locator("body").innerText().then(t => { const i = t.indexOf("Abweichung melden"); return t.slice(i, i + 300); }).catch(() => null);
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
