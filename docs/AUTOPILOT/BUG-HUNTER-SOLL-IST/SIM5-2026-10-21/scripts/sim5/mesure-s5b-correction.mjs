// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S5B — correction isolée
//  (« ✎ Fahrt bearbeiten ») sur la Fahrt TRIP-B déjà créée (Musterstadt B,
//  03.11.2026, Cem Muster), SANS toucher au panneau Mitfahrer en même temps.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { klicken } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");
const OUT_DIR = join(RUN_DIR, "REMESURE-24-10", "S5B");
const EVIDENCE_DIR = join(OUT_DIR, "evidence", "S065-correction");

async function capture(page, nom) {
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  const p = join(EVIDENCE_DIR, `${nom}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => {});
  return p;
}
async function setDatum(page, iso) {
  const loc = page.locator(".fg-bereich input[type='date']").first();
  await loc.waitFor({ state: "attached", timeout: 8000 });
  await loc.evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, iso);
  await page.waitForTimeout(700);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), etapes: [] };
  const log = (nom, data) => { r.etapes.push({ nom, ...data }); console.log(`  ${nom} : ${JSON.stringify(data).slice(0, 300)}`); };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft");
    const { page } = c;
    page.on("response", async (res) => {
      if (res.request().method() === "PATCH" && /fahrgemeinschaft/i.test(res.url())) {
        log("reponse_patch", { url: res.url(), status: res.status() });
      }
    });
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1200);
    await klicken(page, "fg.reiter-fahrten").catch(() => {});
    await page.waitForTimeout(500);
    await setDatum(page, "2026-11-03");

    const fahrtCard = page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt B" }).first();
    await fahrtCard.waitFor({ state: "visible", timeout: 10000 });
    log("avant", { texte: await fahrtCard.innerText() });

    await fahrtCard.locator("button", { hasText: "Fahrt bearbeiten" }).first().click();
    await page.waitForTimeout(800);
    await capture(page, "01-panneau-ouvert");

    const abfahrtEdit = fahrtCard.locator("label:has-text('Abfahrt'):not(:has-text('Abfahrtsort')) input.inp").first();
    await abfahrtEdit.waitFor({ state: "visible", timeout: 5000 });
    await abfahrtEdit.fill("");
    await abfahrtEdit.fill("07:45");
    const valeurAvantSpeichern = await abfahrtEdit.inputValue();
    log("valeur_remplie", { valeurAvantSpeichern });
    await capture(page, "02-rempli");

    await fahrtCard.locator("button.btn-prim", { hasText: "Speichern" }).click();
    await page.waitForTimeout(2000);
    const toast = await page.evaluate(() => (document.querySelector(".toast, [role='alert']") || {}).innerText || null);
    log("apres_speichern", { toast });
    await capture(page, "03-apres-speichern");
    const texteApres = await fahrtCard.innerText();
    log("texte_apres_speichern", { texteApres });

    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await page.waitForTimeout(2500);
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1000);
    await klicken(page, "fg.reiter-fahrten").catch(() => {});
    await page.waitForTimeout(500);
    await setDatum(page, "2026-11-03");
    const carteFinale = await page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt B" }).first().innerText();
    await capture(page, "04-apres-reload");
    log("apres_reload", { carteFinale });
  } catch (e) {
    r.erreur_fatale = e.message;
    console.error(`ERREUR : ${e.message}`);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const rapport = join(OUT_DIR, "mesure-correction.json");
  writeFileSync(rapport, JSON.stringify(r, null, 2) + "\n");
  console.log(`rapport écrit : ${rapport}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((e) => { console.error(`mesure-s5b-correction.mjs : ${e.message}`); process.exit(2); });
}
