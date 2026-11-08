// ============================================================
//  SIM5-2026-10-21 · VERIFICATION CIBLEE avant de jouer S070/S071 — le
//  balayage large de M01 (22.10 13h07) montrait "0 offene Positionen" sur
//  l'onglet Material, alors que le train Material (sim5/kap-14-material,
//  ist/kapitel-14.json) a PROUVE a l'ecran (meme build_servi,
//  index-DDW1eYaE.js) que S069-M01 a sorti 3 unites de MAT-DUR-01 vers M01
//  (Verfugbar 10->7, Draussen 0->3, confirme par rechargement). Avant de
//  conclure a un ecart, on relit avec une attente LONGUE (le squelette
//  mat.laedt peut rester affiche plusieurs secondes sous charge) et on
//  capture le texte COMPLET de la section Material, pas seulement 1200ms
//  apres le clic d'onglet.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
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
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), compte: "p-sim5-m01" };
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const dir = dossierPreuve("S070-S071-verif-m01");
  try {
    r.build_servi = await lireBuild(c.page);
    r.nav = await cliquerOnglet(c.page, "ma-tab-material");
    // Attente LONGUE, avec sondage du squelette (skel-karte) toutes les secondes.
    const debut = Date.now();
    let dernierEtat = null;
    for (let i = 0; i < 20; i++) {
      await c.page.waitForTimeout(1000);
      const squelettePresent = await c.page.locator(".skel-karte").count().then((n) => n > 0).catch(() => false);
      const texte = await c.page.locator(".macontent").first().innerText().catch(() => null);
      dernierEtat = { apres_ms: Date.now() - debut, squelette_present: squelettePresent, texte: (texte || "").slice(0, 2500) };
      if (!squelettePresent) break;
    }
    r.etat_final = dernierEtat;
    r.uebergabe_section_present = /ÜBERGABE AM EINSATZORT BESTÄTIGEN/i.test(dernierEtat?.texte || "");
    r.noch_bei_mir_zero = /NOCH BEI MIR \(0\)/i.test(dernierEtat?.texte || "");
    await c.page.locator(".macontent").first().screenshot({ path: join(dir, "material-apres-attente-longue.png") }).catch(() => {});

    // Rechargement complet + relecture (doctrine campagne).
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await cliquerOnglet(c.page, "ma-tab-material", { timeoutMs: 45000 });
    await c.page.waitForTimeout(3000);
    r.texte_apres_reload = await c.page.locator(".macontent").first().innerText().then((t) => t.slice(0, 2500)).catch(() => null);
    await c.page.locator(".macontent").first().screenshot({ path: join(dir, "material-apres-reload.png") }).catch(() => {});
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
