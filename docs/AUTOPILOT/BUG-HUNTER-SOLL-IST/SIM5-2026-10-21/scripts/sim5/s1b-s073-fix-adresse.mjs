// S1B remesure : corrige l'adresse de depart dans le brouillon Kraftstoff
// deja ouvert (le formulaire ne re-tire pas la valeur du profil une fois le
// brouillon cree), puis renvoie.
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const DEPART = process.argv[3];
const ARRIVEE = process.argv[4];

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
  const r = { quand: new Date().toISOString(), compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S073-fix-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({ timeout: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.getByText("+ Neue Anfrage").first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1000);

    // retour a l'etape START en cliquant "Zurück" jusqu'a l'y voir
    for (let i = 0; i < 5; i++) {
      const startVisible = await c.page.getByText("Von wo startest du?").count().then(n => n > 0).catch(() => false);
      if (startVisible) break;
      await c.page.getByRole("button", { name: /^.?.?Zurück$/ }).first().click({ timeout: 4000 }).catch(() => {});
      await c.page.waitForTimeout(600);
    }
    await c.page.screenshot({ path: join(dir, "a-l-etape-start.png") }).catch(() => {});
    if (DEPART) {
      const startInput = c.page.locator('input[placeholder*="Straße"]').first();
      await startInput.fill(DEPART);
    }
    if (ARRIVEE) {
      const zielInput = c.page.locator('input[placeholder*="Bahnhofstr"]').first();
      await zielInput.fill(ARRIVEE);
    }
    // Laisser la recherche d'adresse (geocodage asynchrone, debounce) se
    // resoudre avant de continuer -- attendre que "wird gesucht" disparaisse,
    // jusqu'a 15s, au lieu d'avancer immediatement (cause probable du faux
    // "NICHT GEFUNDEN" vu sur une adresse pourtant reelle et connue).
    let tempsAttente = 0;
    while (tempsAttente < 15000) {
      const enRecherche = await c.page.getByText("Adresse wird gesucht").count().then(n => n > 0).catch(() => false);
      if (!enRecherche) break;
      await c.page.waitForTimeout(1000);
      tempsAttente += 1000;
    }
    r.attente_geocodage_ms = tempsAttente;
    await c.page.screenshot({ path: join(dir, "apres-correction.png") }).catch(() => {});

    // avance jusqu'a Senden
    for (let i = 0; i < 5; i++) {
      const senden = c.page.getByRole("button", { name: /Anfrage senden/ });
      if (await senden.count().then(n => n > 0).catch(() => false)) break;
      const weiter = c.page.getByRole("button", { name: /Weiter/ }).first();
      if (await weiter.count().then(n => n > 0).catch(() => false)) {
        await weiter.click({ timeout: 8000 }).catch(() => {});
        await c.page.waitForTimeout(900);
      } else break;
    }
    r.recap_texte = await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("Alles prüfen"), t.indexOf("Alles prüfen") + 500)).catch(() => null);
    await c.page.screenshot({ path: join(dir, "recap.png") }).catch(() => {});
    await c.page.getByRole("button", { name: /Anfrage senden/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-envoi.png") }).catch(() => {});

    if (r.toast_typ !== "err") {
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
      await cliquerOnglet(c.page, "ma-tab-antr", { timeoutMs: 45000 });
      await c.page.waitForTimeout(800);
      await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(1200);
      r.meine_anfragen_apres_reload = await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("MEIN KRAFTSTOFF"), t.indexOf("MEIN KRAFTSTOFF") + 700)).catch(() => null);
      await c.page.screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
    }
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
