// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S5B — p-rolle-fahrgemeinschaft
//  Complément : le monde SIM5 (Baustellen A/B/C, M01-M05) est-il semé sur la
//  semaine KW45 (02-06.11.2026) même s'il est absent au jour T0 (24.10) ?
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { klicken } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");
const OUT_DIR = join(RUN_DIR, "REMESURE-24-10", "S5B");
const EVIDENCE_DIR = join(OUT_DIR, "evidence", "KW45");

async function capturePage(page, nom) {
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  const p = join(EVIDENCE_DIR, `${nom}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => {});
  return p;
}

async function setDatum(page, iso) {
  const loc = page.locator(".fg-bereich input[type='date']").first();
  await loc.waitFor({ state: "attached", timeout: 8000 });
  await loc.evaluate((el, v) => {
    const proto = window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, iso);
  await page.waitForTimeout(900);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = { quand: new Date().toISOString(), konto: "p-rolle-fahrgemeinschaft", jours: {} };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft");
    const { page } = c;
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1200);
    resultats.ecran_present = await page.evaluate(() => !!document.querySelector(".fg-bereich")).catch(() => false);

    for (const jour of ["2026-11-02", "2026-11-03", "2026-11-04", "2026-11-05", "2026-11-06"]) {
      try {
        await klicken(page, "fg.reiter-vorschlaege").catch(() => {});
        await page.waitForTimeout(400);
        await setDatum(page, jour);
        const texteV = await page.evaluate(() => {
          const el = document.querySelector(".fg-bereich");
          return el ? el.innerText.slice(0, 1500) : null;
        });
        await klicken(page, "fg.reiter-fahrten").catch(() => {});
        await page.waitForTimeout(500);
        const texteF = await page.evaluate(() => {
          const el = document.querySelector(".fg-bereich");
          return el ? el.innerText.slice(0, 1500) : null;
        });
        const capture = await capturePage(page, `fahrten-${jour}`);
        resultats.jours[jour] = { texte_vorschlaege: texteV, texte_fahrten: texteF, capture };
        console.log(`  ${jour} : capturé`);
      } catch (e) {
        resultats.jours[jour] = { erreur: e.message };
        console.log(`  ${jour} : ÉCHEC — ${e.message}`);
      }
    }
  } catch (e) {
    resultats.erreur_fatale = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const rapport = join(OUT_DIR, "mesure-kw45.json");
  writeFileSync(rapport, JSON.stringify(resultats, null, 2) + "\n");
  console.log(`rapport écrit : ${rapport}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((e) => { console.error(`mesure-s5b-kw45.mjs : ${e.message}`); process.exit(2); });
}
