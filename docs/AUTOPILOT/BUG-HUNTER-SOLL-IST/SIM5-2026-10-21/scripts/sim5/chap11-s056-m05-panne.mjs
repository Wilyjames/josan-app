// ============================================================
//  SIM5-2026-10-21 · S056-M05 (chapitre 11, DEMANDES-MA.jsonl) — tranche par
//  le coordinateur cloud (COORDINATION.md, 22.10 14h45, point 5) : « S056
//  (panne) pour M05 : se joue sur SIM5-VC, le vehicule reellement « bei
//  mir », marque SUBSTITUT ; il vaut pour le mecanisme, pas pour
//  l'histoire. » M01-M04 restent BLOCKED_ENV (aucun vehicule "bei mir",
//  confirme par S054).
//
//  Geste : Mitarbeiter -> Profil -> MEIN FAHRZEUG -> « Panne melden »,
//  decrire le defaut (Pflicht), Melden, puis relire le toast et le Verlauf.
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
  const r = { quand: new Date().toISOString(), compte: "p-sim5-m05", nom: "Elena Beispiel", vehicule: "SIM5-VC (substitut)" };
  const c = await ouvrirCompte(browser, "p-sim5-m05", { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("S056-M05");
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-profil");
    const sec = c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]');
    const debut = Date.now();
    let pose = false;
    while (Date.now() - debut < 45000) {
      await fensterSchliessen(c.page).catch(() => {});
      if (await sec.count().then((n) => n > 0).catch(() => false)) { pose = true; break; }
      await c.page.waitForTimeout(1000);
    }
    r.section_posee = pose;
    if (!pose) { r.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2000)).catch(() => null); throw new Error("section fuhrpark-qr-selfservice-ma non posee"); }

    await sec.first().screenshot({ path: join(dir, "avant-panne.png") }).catch(() => {});
    r.texte_avant = await sec.first().innerText().catch(() => null);
    r.vehicule_bei_mir = /bei mir/i.test(r.texte_avant || "");
    if (!r.vehicule_bei_mir) throw new Error("aucun vehicule 'bei mir' affiche pour M05 -- ecart par rapport a la mesure precedente");

    const boutonPanne = sec.getByRole("button", { name: /Panne melden/ });
    await boutonPanne.first().click();
    await c.page.waitForTimeout(500);
    const modal = c.page.locator(".modal-bg .modal, [role=dialog]").first();
    await modal.waitFor({ state: "visible", timeout: 8000 });
    r.titre_boite = await modal.innerText().then((t) => t.slice(0, 300)).catch(() => null);
    const champTexte = modal.locator("textarea, input[type=text]").first();
    await champTexte.fill("SIM5 S056-M05 — test du mecanisme de signalement de panne (vehicule substitut SIM5-VC) : voyant moteur allume depuis ce matin.");
    await c.page.screenshot({ path: join(dir, "boite-remplie.png") }).catch(() => {});
    const boutonMelden = modal.getByRole("button", { name: /^Melden$/ });
    await boutonMelden.click();
    await c.page.waitForTimeout(1500);
    r.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    r.toast_typ = await c.page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    await c.page.screenshot({ path: join(dir, "apres-melden.png") }).catch(() => {});

    // Rechargement + relecture : le Verlauf doit porter la panne.
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-profil", { timeoutMs: 45000 });
    await c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]').first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
    r.texte_apres_reload = await c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]').first().innerText().catch(() => null);
    await c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]').first().screenshot({ path: join(dir, "apres-reload.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
