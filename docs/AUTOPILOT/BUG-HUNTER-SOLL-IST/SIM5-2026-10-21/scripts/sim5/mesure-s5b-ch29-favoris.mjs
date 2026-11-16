// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S5B — chapitre 29, part S5B :
//  favori sur l'écran Fahrgemeinschaft, persistance après rechargement.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { klicken } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");
const OUT_DIR = join(RUN_DIR, "REMESURE-24-10", "S5B");
const EVIDENCE_DIR = join(OUT_DIR, "evidence", "CH29-favoris");

async function capture(page, nom) {
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  const p = join(EVIDENCE_DIR, `${nom}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => {});
  return p;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), etapes: [] };
  const log = (nom, data) => { r.etapes.push({ nom, ...data }); console.log(`  ${nom} : ${JSON.stringify(data).slice(0, 250)}`); };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft");
    const { page } = c;
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1200);
    const favBtn = page.locator("button[title], button", { hasText: "☆" }).first();
    const favoriAvant = await page.evaluate(() => !!document.querySelector('[data-anker="menue-favoriten"]')).catch(() => false);
    log("favoris_presents_avant", { favoriAvant });
    const etoile = page.locator(".side-ordnung, header, .topbar, body").locator("button:has-text('☆'), button:has-text('★')").first();
    await etoile.click({ timeout: 8000 }).catch((e) => log("etoile_echec", { grund: e.message }));
    await page.waitForTimeout(800);
    await capture(page, "01-apres-favori");
    const favoriApres = await page.evaluate(() => {
      const grp = document.querySelector('[data-anker="menue-favoriten"]');
      return grp ? grp.innerText.slice(0, 300) : null;
    });
    log("favoris_apres_clic", { favoriApres });

    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await page.waitForTimeout(2500);
    await page.waitForSelector(".side, nav.side, aside.side", { timeout: 60000 }).catch((e) => log("maison_pas_posee", { grund: e.message }));
    await page.waitForTimeout(1500);
    const favoriApresReload = await page.evaluate(() => {
      const grp = document.querySelector('[data-anker="menue-favoriten"]');
      return grp ? grp.innerText.slice(0, 300) : null;
    });
    await capture(page, "02-apres-reload");
    log("favoris_apres_reload", { favoriApresReload });
  } catch (e) {
    r.erreur_fatale = e.message;
    console.error(`ERREUR : ${e.message}`);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const rapport = join(OUT_DIR, "mesure-ch29-favoris.json");
  writeFileSync(rapport, JSON.stringify(r, null, 2) + "\n");
  console.log(`rapport écrit : ${rapport}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((e) => { console.error(`mesure-s5b-ch29-favoris.mjs : ${e.message}`); process.exit(2); });
}
