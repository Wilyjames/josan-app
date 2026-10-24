// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S5B — TRIP-C de la fixture
//  (04.11.2026, Baustelle C, M05 conducteur, aucun passager) — pour couvrir
//  DEP-fahrgemeinschaft-M05, objet NEUF et propre, jamais touché avant.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { klicken } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");
const OUT_DIR = join(RUN_DIR, "REMESURE-24-10", "S5B");
const EVIDENCE_DIR = join(OUT_DIR, "evidence", "TRIP-C");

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
async function josanWahlChoisir(page, container, labelText, texteCherche) {
  const knopf = container.locator(`label:has-text("${labelText}") button.jw-knopf`).first();
  await knopf.waitFor({ state: "visible", timeout: 8000 });
  await knopf.click();
  await page.waitForTimeout(400);
  const blattId = await knopf.getAttribute("aria-controls");
  const blatt = page.locator(`#${blattId}`);
  const options = await blatt.locator('button[role="option"]').allTextContents();
  const match = options.find((o) => o.includes(texteCherche));
  if (!match) { await page.keyboard.press("Escape").catch(() => {}); return { ok: false, options }; }
  await blatt.locator('button[role="option"]', { hasText: match.trim() }).first().click();
  return { ok: true, options };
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
    await klicken(page, "fg.reiter-fahrten").catch(() => {});
    await page.waitForTimeout(500);
    await setDatum(page, "2026-11-04");

    const dejaLa = await page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt C" }).count();
    if (dejaLa > 0) {
      log("deja_cree", { note: "objet déjà créé par une course précédente de ce script" });
    } else {
      const baustelleOptions = await page.evaluate(() => {
        const dl = document.querySelector("#fg-baustellen");
        return dl ? Array.from(dl.options).map((o) => o.value) : [];
      });
      const neueFahrtCard = page.locator(".fg-bereich .uk-karte.no-print", { hasText: "Neue Fahrt" });
      const baustelleVoulue = baustelleOptions.find((b) => /Musterstadt C/i.test(b)) || "";
      await neueFahrtCard.locator("input[list='fg-baustellen']").fill(baustelleVoulue);
      const choixFahrer = await josanWahlChoisir(page, neueFahrtCard, "Fahrer", "Elena Beispiel");
      const choixFahrzeug = await josanWahlChoisir(page, neueFahrtCard, "Fahrzeug", "VC");
      await neueFahrtCard.locator("input[type='number']").first().fill("5");
      const abfahrtInputs = neueFahrtCard.locator("input.inp:not([type]):not([list])");
      await abfahrtInputs.nth(0).fill("07:00");
      await abfahrtInputs.nth(1).fill("Betriebshof");
      log("formulaire_rempli", { baustelleVoulue, choixFahrer, choixFahrzeug });
      await capture(page, "01-formulaire-rempli");
      await neueFahrtCard.locator("button.btn-prim", { hasText: "Anlegen" }).click();
      await page.waitForTimeout(2500);
    }

    const fahrtCard = page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt C" }).first();
    await fahrtCard.waitFor({ state: "visible", timeout: 15000 }).catch((e) => log("carte_introuvable", { grund: e.message }));
    const carteTexte = await fahrtCard.innerText().catch(() => null);
    log("etat_final", { carteTexte });
    await capture(page, "02-etat-final");

    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await page.waitForTimeout(2500);
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1000);
    await klicken(page, "fg.reiter-fahrten").catch(() => {});
    await page.waitForTimeout(500);
    await setDatum(page, "2026-11-04");
    const carteApresReload = await page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt C" }).first().innerText().catch(() => null);
    log("apres_reload", { carteApresReload });
    await capture(page, "03-apres-reload");
  } catch (e) {
    r.erreur_fatale = e.message;
    console.error(`ERREUR : ${e.message}`);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const rapport = join(OUT_DIR, "mesure-tripc.json");
  writeFileSync(rapport, JSON.stringify(r, null, 2) + "\n");
  console.log(`rapport écrit : ${rapport}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((e) => { console.error(`mesure-s5b-tripc.mjs : ${e.message}`); process.exit(2); });
}
