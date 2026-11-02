// ============================================================
//  SIM5-2026-10-21 · RE-MESURE 24.10 · LIGNE S5B — S065 « trajet à la main »
//  Geste d'exercice réel sur un objet NEUF (03.11.2026, Baustelle B,
//  TRIP-B de la fixture : M03 conducteur, M04 passager) — jamais sur
//  TRIP-A (02.11, déjà semé par une autre session, intouché).
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { klicken } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname, "..", "..");
const OUT_DIR = join(RUN_DIR, "REMESURE-24-10", "S5B");
const EVIDENCE_DIR = join(OUT_DIR, "evidence", "S065");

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

// JosanWahl (clause 459) : pas un <select> natif — un bouton .jw-knopf ouvre
// une feuille portée .jw-blatt[role=listbox], retrouvée par aria-controls.
async function josanWahlOptions(page, container, labelText) {
  const knopf = container.locator(`label:has-text("${labelText}") button.jw-knopf`).first();
  await knopf.waitFor({ state: "visible", timeout: 8000 });
  await knopf.click();
  await page.waitForTimeout(400);
  const blattId = await knopf.getAttribute("aria-controls");
  if (!blattId) throw new Error(`« ${labelText} » : aria-controls absent après clic`);
  const blatt = page.locator(`#${blattId}`);
  const options = await blatt.locator('button[role="option"]').allTextContents();
  return { knopf, blatt, options };
}
async function josanWahlChoisir(page, container, labelText, texteCherche) {
  const { knopf, blatt, options } = await josanWahlOptions(page, container, labelText);
  const match = options.find((o) => o.includes(texteCherche));
  if (!match) { await page.keyboard.press("Escape").catch(() => {}); return { ok: false, options }; }
  await blatt.locator('button[role="option"]', { hasText: match.trim() }).first().click();
  return { ok: true, options };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), konto: "p-rolle-fahrgemeinschaft", etapes: [] };
  const log = (nom, data) => { r.etapes.push({ nom, ...data }); console.log(`  ${nom} : ${JSON.stringify(data).slice(0, 200)}`); };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft");
    const { page } = c;
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1200);
    await klicken(page, "fg.reiter-fahrten").catch(() => {});
    await page.waitForTimeout(500);
    await setDatum(page, "2026-11-03");

    const dejaLa = await page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt B" }).count();
    if (dejaLa > 0) {
      log("deja_cree", { note: "une carte « Musterstadt B » existe déjà pour ce jour (course précédente de ce même script) — pas de second Anlegen, on continue sur elle." });
    }

    if (!dejaLa) {
      // ---- Options disponibles (preuve avant tout clic) ----
      const baustelleOptions = await page.evaluate(() => {
        const dl = document.querySelector("#fg-baustellen");
        return dl ? Array.from(dl.options).map((o) => o.value) : [];
      });
      const neueFahrtCard = page.locator(".fg-bereich .uk-karte.no-print", { hasText: "Neue Fahrt" });
      const fahrerR = await josanWahlOptions(page, neueFahrtCard, "Fahrer");
      await page.keyboard.press("Escape").catch(() => {});
      const fahrzeugR = await josanWahlOptions(page, neueFahrtCard, "Fahrzeug");
      await page.keyboard.press("Escape").catch(() => {});
      log("options_avant_saisie", { baustelleOptions, fahrerOptions: fahrerR.options, fahrzeugOptions: fahrzeugR.options });

      // ---- Remplir « Neue Fahrt » : TRIP-B de la fixture (M03/M04, site B) ----
      const baustelleVoulue = baustelleOptions.find((b) => /Musterstadt B/i.test(b)) || baustelleOptions[0] || "";
      await neueFahrtCard.locator("input[list='fg-baustellen']").fill(baustelleVoulue);
      const choixFahrer = await josanWahlChoisir(page, neueFahrtCard, "Fahrer", "Cem Muster");
      const choixFahrzeug = await josanWahlChoisir(page, neueFahrtCard, "Fahrzeug", "VB");
      await neueFahrtCard.locator("input[type='number']").first().fill("9");
      const abfahrtInputs = neueFahrtCard.locator("input.inp:not([type]):not([list])");
      await abfahrtInputs.nth(0).fill("07:00"); // Abfahrt
      await abfahrtInputs.nth(1).fill("Betriebshof"); // Abfahrtsort
      await capture(page, "01-formulaire-rempli");
      log("formulaire_rempli", { baustelleVoulue, choixFahrer, choixFahrzeug });

      const anlegenBtn = neueFahrtCard.locator("button.btn-prim", { hasText: "Anlegen" });
      await anlegenBtn.click();
      await page.waitForTimeout(2500);
      const toastApres = await page.evaluate(() => (document.querySelector(".toast, [role='alert']") || {}).innerText || null);
      await capture(page, "02-apres-anlegen");
      log("apres_anlegen", { toast: toastApres });
    }

    const fahrtCard = page.locator(".fg-bereich .uk-karte", { hasText: "Musterstadt B" }).first();
    await fahrtCard.waitFor({ state: "visible", timeout: 15000 }).catch((e) => log("carte_introuvable", { grund: e.message }));

    // ---- P01 : le trajet conserve ses champs — relire la carte ----
    const carteTexte = await fahrtCard.innerText().catch(() => null);
    log("p01_champs_apres_creation", { carteTexte });

    // ---- Ajouter le passager M04 (Daria Muster) — Mitfahrer ----
    const mitfahrerBtn = fahrtCard.locator("button", { hasText: "Mitfahrer" }).first();
    await mitfahrerBtn.click({ timeout: 10000 }).catch((e) => log("mitfahrer_bouton_echec", { grund: e.message }));
    await page.waitForTimeout(600);
    const choixMa = await josanWahlChoisir(page, fahrtCard, "Mitarbeiter", "Daria Muster").catch((e) => ({ ok: false, grund: e.message }));
    await fahrtCard.locator("button.btn-prim", { hasText: "Einsteigen" }).click({ timeout: 10000 }).catch((e) => log("einsteigen_echec", { grund: e.message }));
    await page.waitForTimeout(1500);
    await capture(page, "03-apres-mitfahrer");
    const carteApresMitfahrer = await fahrtCard.innerText().catch(() => null);
    log("p02_p04_apres_mitfahrer", { choixMa, carteApresMitfahrer });

    // ---- Correction (Fahrt bearbeiten) : changer l'heure de départ ----
    const bearbeitenBtn = fahrtCard.locator("button", { hasText: "Fahrt bearbeiten" }).first();
    await bearbeitenBtn.click({ timeout: 10000 }).catch((e) => log("bearbeiten_bouton_echec", { grund: e.message }));
    await page.waitForTimeout(600);
    const abfahrtEdit = fahrtCard.locator("label:has-text('Abfahrt') input.inp").first();
    await abfahrtEdit.fill("07:30").catch((e) => log("abfahrt_edit_echec", { grund: e.message }));
    await fahrtCard.locator("button.btn-prim", { hasText: "Speichern" }).click({ timeout: 10000 }).catch((e) => log("speichern_echec", { grund: e.message }));
    await page.waitForTimeout(1200);
    const carteApresCorrection = await fahrtCard.innerText().catch(() => null);
    await capture(page, "04-apres-correction");
    log("p03_apres_correction", { carteApresCorrection });

    // ---- Relecture après rechargement (la carte garde-t-elle ses champs ?) ----
    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await page.waitForTimeout(2500);
    await klicken(page, "menue-eintrag-fahrgemeinschaft").catch(() => {});
    await page.waitForTimeout(1000);
    await klicken(page, "fg.reiter-fahrten").catch(() => {});
    await page.waitForTimeout(500);
    await setDatum(page, "2026-11-03");
    const carteApresReload = await page.evaluate(() => {
      const cartes = Array.from(document.querySelectorAll(".fg-bereich .uk-karte"));
      const c = cartes.find((x) => x.innerText.includes("Musterstadt B"));
      return c ? c.innerText : null;
    });
    await capture(page, "05-apres-reload");
    log("relecture_apres_reload", { carteApresReload });
  } catch (e) {
    r.erreur_fatale = e.message;
    console.error(`ERREUR : ${e.message}`);
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const rapport = join(OUT_DIR, "mesure-s065.json");
  writeFileSync(rapport, JSON.stringify(r, null, 2) + "\n");
  console.log(`rapport écrit : ${rapport}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(() => process.exit(0)).catch((e) => { console.error(`mesure-s5b-s065.mjs : ${e.message}`); process.exit(2); });
}
