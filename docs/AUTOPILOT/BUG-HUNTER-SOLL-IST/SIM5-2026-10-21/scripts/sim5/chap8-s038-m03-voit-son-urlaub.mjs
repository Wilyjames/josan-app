// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 8/9 (balayage S1-MA, mission 22.10 apres-midi)
//  — M03 (Cem Muster) voit-il, DEPUIS SON PROPRE COMPTE (p-sim5-m03), la
//  demande d'Urlaub du 2026-11-10 saisie et approuvee par le chemin bureau
//  (S1-bureau, COORDINATION.md 22.10 14h35) ?
//
//  Lecture seule, un seul compte (p-sim5-m03, a moi). Ecran : onglet
//  Anträge ("ma-tab-antr"), liste [data-testid="antr-meine"]
//  (App.jsx:21605, filtre gleicherName(a.name,name) -- la MEME liste que
//  celle qui montrerait un depot via S038 auto-service).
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

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: "p-sim5-m03", nom: "Cem Muster", mission: "M03 voit-il son Urlaub 2026-11-10 (chemin bureau, GENEHMIGT) ?" };
  const c = await ouvrirCompte(browser, "p-sim5-m03", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S038-M03-voit-son-urlaub");
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-antr");
    const liste = c.page.locator('[data-testid="antr-meine"]');
    const debut = Date.now();
    let pose = false;
    while (Date.now() - debut < 45000) {
      await fensterSchliessen(c.page).catch(() => {});
      if (await liste.count().then((n) => n > 0).catch(() => false)) { pose = true; break; }
      await c.page.waitForTimeout(1000);
    }
    r.liste_posee = pose;
    r.attente_liste_ms = Date.now() - debut;
    if (pose) {
      r.liste_texte = await liste.first().innerText().catch((e) => `erreur: ${e.message}`);
      const items = liste.first().locator(".antr-item");
      r.nb_items = await items.count().catch(() => null);
      // Cherche une ligne Urlaub portant la date 2026-11-10 (format affiche
      // par la maison, le texte brut de l'ancre suffit a verifier sa presence).
      r.item_urlaub_10_11_present = /10\.11\.2026|2026-11-10/.test(r.liste_texte || "") && /Urlaub/i.test(r.liste_texte || "");
      await liste.first().screenshot({ path: join(dir, "antr-meine-m03.png") }).catch(() => {});
    } else {
      r.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2000)).catch(() => null);
      await c.page.screenshot({ path: join(dir, "antr-sans-liste-m03.png"), fullPage: true }).catch(() => {});
    }
    // Rechargement + relecture (doctrine de la campagne : une lecture seule
    // ne suffit pas, il faut la confirmer apres un rechargement complet).
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-antr", { timeoutMs: 45000 });
    const listeApres = c.page.locator('[data-testid="antr-meine"]');
    r.liste_posee_apres_reload = await listeApres.count().then((n) => n > 0).catch(() => false);
    if (r.liste_posee_apres_reload) {
      r.liste_texte_apres_reload = await listeApres.first().innerText().catch((e) => `erreur: ${e.message}`);
      r.item_urlaub_10_11_present_apres_reload = /10\.11\.2026|2026-11-10/.test(r.liste_texte_apres_reload || "") && /Urlaub/i.test(r.liste_texte_apres_reload || "");
      await listeApres.first().screenshot({ path: join(dir, "antr-meine-m03-apres-reload.png") }).catch(() => {});
    }
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
