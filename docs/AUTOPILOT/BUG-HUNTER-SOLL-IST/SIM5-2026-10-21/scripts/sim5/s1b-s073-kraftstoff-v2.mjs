// S1B remesure · S073, reprise a l'etape 2 (etape 1 deja validee en
// brouillon par un essai precedent). Remplit Ziel-Adresse, avance etape par
// etape jusqu'a Senden ou jusqu'a un blocage reel, capture chaque etape.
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

async function etapeActive(page) {
  // le libelle de l'etape active est en gras/colore sous un numero plein ;
  // plus simple : lire le texte sous le libellé "JOSAN DENKT MIT" et chercher
  // le dernier numero sans coche juste avant un titre en MAJUSCULES seul.
  const texte = await page.locator("body").innerText().catch(() => "");
  for (const nom of ["SCHICHT", "START", "UMWEGE", "FAHRZEUG", "SENDEN"]) {
    const idx = texte.indexOf(nom);
    if (idx === -1) continue;
  }
  return texte;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, instance: "S073", etapes: [] };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-S073v2-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.waitForTimeout(800);
    await c.page.locator('[data-anker="ma-antrag-kraftstoff"]').first().click({ timeout: 8000 });
    await c.page.waitForTimeout(800);
    await c.page.getByText("+ Neue Anfrage").first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1000);

    // Si l'etape 1 (Sonstiges) est encore a faire, la faire ; sinon ignorer.
    const sonstiges = c.page.getByText("Sonstiges", { exact: true }).first();
    if (await sonstiges.count().then(n => n > 0).catch(() => false)) {
      await sonstiges.click({ timeout: 4000 }).catch(() => {});
      await c.page.waitForTimeout(400);
      const grundField = c.page.locator('input[type="text"], textarea').first();
      if (await grundField.count().then(n => n > 0).catch(() => false)) {
        const val = await grundField.inputValue().catch(() => "");
        if (!val) await grundField.fill("SIM5 S073 (S1B remesure) — fahrt fuer das buero, demande complete");
      }
      await c.page.getByRole("button", { name: /Weiter/ }).first().click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(1000);
    }

    // ETAPE 2 -- START
    const zielInput = c.page.locator('input[placeholder*="Bahnhofstr"]').first();
    if (await zielInput.count().then(n => n > 0).catch(() => false)) {
      const val = await zielInput.inputValue().catch(() => "");
      if (!val) await zielInput.fill("Rathausplatz 1, 67346 Speyer");
    }
    await c.page.screenshot({ path: join(dir, "etape-start.png") }).catch(() => {});
    r.etapes.push({ nom: "start", texte: await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("Von wo"), t.indexOf("Von wo") + 500)).catch(() => null) });
    await c.page.getByRole("button", { name: /Weiter/ }).first().click({ timeout: 8000 });
    await c.page.waitForTimeout(1000);
    r.erreur_apres_start = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
    await c.page.screenshot({ path: join(dir, "etape-umwege.png") }).catch(() => {});

    // ETAPE 3 -- UMWEGE (probablement optionnelle : skip si pas de champ requis)
    r.etapes.push({ nom: "umwege", texte: await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("JOSAN DENKT MIT"), t.indexOf("JOSAN DENKT MIT") + 1200)).catch(() => null) });
    const weiterUmwege = c.page.getByRole("button", { name: /Weiter/ }).first();
    if (await weiterUmwege.count().then(n => n > 0).catch(() => false)) {
      await weiterUmwege.click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(1000);
    }
    r.erreur_apres_umwege = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
    await c.page.screenshot({ path: join(dir, "etape-fahrzeug.png") }).catch(() => {});

    // ETAPE 4 -- FAHRZEUG
    r.etapes.push({ nom: "fahrzeug", texte: await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("JOSAN DENKT MIT"), t.indexOf("JOSAN DENKT MIT") + 1200)).catch(() => null) });
    const weiterFahrzeug = c.page.getByRole("button", { name: /Weiter/ }).first();
    if (await weiterFahrzeug.count().then(n => n > 0).catch(() => false)) {
      await weiterFahrzeug.click({ timeout: 8000 }).catch(() => {});
      await c.page.waitForTimeout(1000);
    }
    r.erreur_apres_fahrzeug = await c.page.locator('[role="alert"]').first().innerText().catch(() => null);
    await c.page.screenshot({ path: join(dir, "etape-senden.png") }).catch(() => {});

    // ETAPE 5 -- SENDEN (lecture seule cette fois, pas d'envoi reel sans
    // confirmation visuelle du recapitulatif)
    r.etapes.push({ nom: "senden", texte: await c.page.locator("body").innerText().then(t => t.slice(t.indexOf("JOSAN DENKT MIT"), t.indexOf("JOSAN DENKT MIT") + 1800)).catch(() => null) });
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
