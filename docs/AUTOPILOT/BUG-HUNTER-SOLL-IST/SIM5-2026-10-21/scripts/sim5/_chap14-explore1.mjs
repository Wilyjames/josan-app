// Exploration rapide du chapitre 14 (Material) sous p-rolle-material, AVANT
// d'écrire le script de mesure définitif — ne sert qu'à vérifier les ancres
// réelles de l'écran (aucune écriture n'est attendue ici).
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    r.build_servi = await lireBuild(c.page);
    r.navigation = await navigieren(c.page, "/material");
    await c.page.waitForTimeout(1500);
    const dir = dossierPreuve("chap14-explore");
    await c.page.screenshot({ path: join(dir, "material-woche.png") }).catch(() => {});
    // Onglet Bestand & Radar
    await c.page.locator('[data-anker="mat-volet-bestand"]').click().catch((e) => { r.clic_bestand_erreur = e.message; });
    await c.page.waitForTimeout(1200);
    await c.page.screenshot({ path: join(dir, "material-bestand.png") }).catch(() => {});
    r.inventar_titre = await c.page.locator('[data-anker="mat.inventar"] .sec-t').innerText({ timeout: 4000 }).catch((e) => `ERR:${e.message}`);
    r.nombre_lignes_inventaire = await c.page.locator('[data-anker="mat.inventar"] table tbody tr').count().catch(() => null);
    r.bouton_plus_artikel_visible = await c.page.locator('button:has-text("+ Artikel")').count().catch(() => 0);
    r.premiere_ligne_texte = await c.page.locator('[data-anker="mat.inventar"] table tbody tr').first().innerText({ timeout: 4000 }).catch(() => null);
    // Baustellen connues (pour le formulaire Ausgabe)
    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) {
    r.erreur = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dir = dossierPreuve("chap14-explore");
  const pfad = join(dir, `EXPLORE-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("chap14-explore : ECHEC", e); process.exit(2); });
