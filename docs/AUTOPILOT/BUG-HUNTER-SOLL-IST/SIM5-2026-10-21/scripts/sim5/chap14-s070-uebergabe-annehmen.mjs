// ============================================================
//  SIM5-2026-10-21 · S070-M0x (DEMANDES-MA.jsonl, train material) —
//  Mitarbeiter -> Material -> section « ÜBERGABE AM EINSATZORT
//  BESTÄTIGEN » : confirmer la réception du matériel sorti par S069.
//  Mécanisme lu dans src/modules/material/components/MaterialMaBereich.jsx
//  (lignes 213-390) : chaque carte propose ✓ Alles annehmen (accepte tout,
//  pas de motif requis) / ◐ Nur teilweise (quantité reçue, motif requis dans
//  « Zustand / Besonderheiten ») / ✗ Ablehnen (motif Pflicht, confirmation
//  « Material wirklich KOMPLETT ablehnen? »).
//
//  Avant tout geste d'écriture : vérifie qu'au moins une carte existe --
//  si la section est absente ou vide, on s'arrête et on le dit (pas de
//  tentative d'écriture sur un état qu'on n'a pas vu), c'est la discordance
//  déjà notée (ist/demandes-ma.json, S070-M0x/S071-M0x/S068.P03).
//
//  Usage : node chap14-s070-uebergabe-annehmen.mjs <compte> [annexe=voll|teilweise|refus]
//  Défaut : voll (✓ Alles annehmen), le geste le plus simple à prouver.
//  Lecture seule si aucune carte n'est trouvée.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const ANNEXE = process.argv[3] || "voll";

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
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(500); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, annexe: ANNEXE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S070-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-material");
    if (!r.nav.ok) throw new Error("navigation vers l'onglet Material refusee (timeout)");

    // Attente longue avec sondage du squelette, comme chap14-s070-s071-verif-m01.mjs.
    let dernierTexte = null, squelettePresent = true;
    for (let i = 0; i < 20 && squelettePresent; i++) {
      await c.page.waitForTimeout(1000);
      squelettePresent = await c.page.locator(".skel-karte").count().then((n) => n > 0).catch(() => false);
      dernierTexte = await c.page.locator(".macontent").first().innerText().catch(() => null);
    }
    r.texte_avant = (dernierTexte || "").slice(0, 2000);
    await c.page.locator(".macontent").first().screenshot({ path: join(dir, "material-avant.png") }).catch(() => {});

    const carte = c.page.locator("article.ma-mat-card").filter({ hasText: "Vom Lager übermittelt" }).first();
    r.carte_presente = await carte.count().then((n) => n > 0).catch(() => false);
    if (!r.carte_presente) {
      r.conclusion = "AUCUNE carte Übergabe trouvee -- rien ecrit, discordance deja notee (S070-M0x/S071-M0x/S068.P03) a confirmer/infirmer separement.";
      r.ecritures = ecritures;
      writeFileSync(join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(r, null, 2) + "\n");
      console.log(JSON.stringify(r, null, 2));
      return;
    }

    await carte.screenshot({ path: join(dir, "carte-avant-geste.png") }).catch(() => {});

    if (ANNEXE === "voll") {
      const boutonAnnehmen = carte.getByRole("button", { name: "✓ Alles annehmen" });
      await boutonAnnehmen.click();
      // frage() ouvre une confirmation "Material geprüft und ALLES erhalten?"
      const confirm = c.page.getByRole("button", { name: /Ja, alles erhalten/ });
      await confirm.waitFor({ state: "visible", timeout: 8000 });
      await confirm.click();
    } else if (ANNEXE === "refus") {
      const notiz = carte.locator('label:has-text("Zustand / Besonderheiten") input');
      await notiz.fill("SIM5 S070 -- test du refus : constat de livraison incomplete au point de depot.");
      const boutonRefuser = carte.getByRole("button", { name: "✗ Ablehnen" });
      await boutonRefuser.click();
      const confirm = c.page.getByRole("button", { name: /Ja, komplett ablehnen/ });
      await confirm.waitFor({ state: "visible", timeout: 8000 });
      await confirm.click();
    } else {
      throw new Error(`annexe "${ANNEXE}" non implementee dans ce script (voll|refus seulement)`);
    }

    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-geste.png") }).catch(() => {});

    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-material", { timeoutMs: 45000 });
    await c.page.waitForTimeout(3000);
    r.texte_apres_reload = await c.page.locator(".macontent").first().innerText().then((t) => t.slice(0, 2000)).catch(() => null);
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
