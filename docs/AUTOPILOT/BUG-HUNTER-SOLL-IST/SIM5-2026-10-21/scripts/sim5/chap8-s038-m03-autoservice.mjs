// ============================================================
//  SIM5-2026-10-21 · S038-M03 (auto-service, DEMANDES-MA.jsonl, amendement
//  22.10 14h35) — M03 (Cem Muster) depose SA PROPRE demande d'Urlaub pour
//  2026-11-10 depuis son compte (Mitarbeiter -> Anträge -> Urlaub), MEME
//  PERIODE que celle deja enregistree et approuvee par le chemin bureau
//  (S1-bureau, Telefonisch gemeldet, statut GENEHMIGT confirme par
//  chap8-s038-m03-voit-son-urlaub.mjs).
//
//  Attendu selon l'amendement : le garde-fou n°36 (abwesenheitUeberschneidung,
//  "un jour ne compte jamais deux fois") REFUSE avec un toast de chevauchement
//  -- resultat VALIDE pour S038.N01/N02 (ce depot ne cree pas de doublon),
//  PAS un echec de geste. Lecture ANTE/POST obligatoire : la liste
//  [data-testid="antr-meine"] ne doit porter QU'UNE seule ligne Urlaub pour
//  cette periode apres la tentative (jamais deux).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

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
  const r = { quand: new Date().toISOString(), compte: "p-sim5-m03", nom: "Cem Muster", mission: "S038-M03 auto-service, meme periode que l'Urlaub GENEHMIGT du chemin bureau (2026-11-10)" };
  const c = await ouvrirCompte(browser, "p-sim5-m03", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S038-M03-autoservice");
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
    const vonInput = modal.locator('label:has-text("Von") input[type="date"]').first();
    const bisInput = modal.locator('label:has-text("Bis") input[type="date"]').first();
    await vonInput.fill("2026-11-10");
    await bisInput.fill("2026-11-10");
    r.von_lu = await vonInput.inputValue().catch(() => null);
    r.bis_lu = await bisInput.inputValue().catch(() => null);
    await modal.locator("textarea").first().fill("SIM5 S038-M03 auto-service — test du garde-fou de chevauchement (meme periode que l'Urlaub GENEHMIGT cote bureau)").catch(() => {});
    await c.page.screenshot({ path: join(dir, "formulaire-rempli.png"), fullPage: false }).catch(() => {});
    await modal.getByRole("button", { name: /^Senden$/ }).click();
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    r.erreur_formulaire = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
    r.modal_encore_ouvert = await modal.count().then((n) => n > 0).catch(() => false);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png"), fullPage: false }).catch(() => {});
    if (r.modal_encore_ouvert) await c.page.locator(".m-x").first().click().catch(() => {});

    // Rechargement complet + relecture : jamais deux lignes pour la meme periode.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-antr", { timeoutMs: 45000 });
    await c.page.locator('[data-testid="antr-meine"]').first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
    r.apres_reload = await compterLignesUrlaub(c.page);
    await c.page.locator('[data-testid="antr-meine"]').first().screenshot({ path: join(dir, "antr-meine-apres.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
