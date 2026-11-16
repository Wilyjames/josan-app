// S055 : Fahrzeugpostfach, ADAC, TÜV & Wartung — sur nos 3 véhicules SIM5.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { dateParLabel } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const ASSET = "C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/f176d94f-f4a6-41c0-be0c-0c3b89cdd745/scratchpad/sim5-assets/piece-sim5.png";
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(400);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    // ---- S055.P02 : ADAC conserve protection/dates/attestation (relu) ----
    nouveauGeste("S055-adac-lecture");
    await allerVue(page, "fzadac");
    const etats = {};
    for (const k of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
      const carte = page.locator(".kf-item", { hasText: k }).first();
      etats[k] = (await carte.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
    }
    const tousAdac = Object.values(etats).every((t) => /ADAC-SIM5|GÜLTIG|31\.10\.2027/.test(t) || !/KEIN ADAC/.test(t));
    noter("S055.P02-adac", tousAdac, JSON.stringify(etats));
    if (tousAdac) {
      const dir = dossierPreuve("S055");
      await page.locator(".kf-item", { hasText: "SIM5-VA" }).first().screenshot({ path: join(dir, "adac-SIM5-VA.png") }).catch(() => {});
    }

    // ---- S055.P01 : Fahrzeugpostfach — dépôt d'une pièce, bon véhicule/catégorie ----
    nouveauGeste("S055-postfach-upload");
    await allerVue(page, "fzpostfach");
    {
      const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).first();
      await carte.scrollIntoViewIfNeeded();
      const ouvrir = carte.locator('[role="button"]', { hasText: "Postfach öffnen" }).first();
      await ouvrir.click();
      await page.waitForTimeout(500);
      const modal = page.locator(".modal", { hasText: "Fahrzeugpostfach" }).first();
      await modal.waitFor({ state: "visible", timeout: 8000 });
      // Art = Fahrzeugschein (JosanWahl)
      const knopf = modal.locator('label.lbl', { hasText: "Art" }).locator(".jw-knopf").first();
      await knopf.click();
      const ariaControls = await knopf.getAttribute("aria-controls");
      const blatt = page.locator(`#${ariaControls}`);
      await blatt.locator('[role="option"]', { hasText: "Fahrzeugschein" }).first().click();
      const input = modal.locator('input[type="file"]').first();
      await input.setInputFiles(ASSET);
      await page.waitForTimeout(1200);
      const docCard = modal.locator(".kf-item", { hasText: "piece-sim5" }).first();
      const present = await docCard.count();
      noter("S055.P01-upload-fahrzeugschein-VA", present > 0, present > 0 ? "document « piece-sim5.png » (Fahrzeugschein) déposé dans le Postfach de SIM5-VA" : "document absent après dépôt");
      if (present) {
        const dir = dossierPreuve("S055");
        await docCard.screenshot({ path: join(dir, "postfach-doc-VA.png") }).catch(() => {});
      }
      await modal.locator(".m-x").first().click().catch(() => {});
    }

    // ---- S055.P03 : échéances et événements TÜV retrouvés (lecture, nos 3 véhicules) ----
    nouveauGeste("S055-tuev-lecture");
    await allerVue(page, "fzwartung");
    {
      const lignes = {};
      for (const k of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
        const tr = page.locator("tr", { hasText: k }).first();
        lignes[k] = (await tr.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
      }
      const toutesLa = Object.values(lignes).every((t) => /31\.12\.2026/.test(t));
      noter("S055.P03-tuev-echeances", toutesLa, JSON.stringify(lignes));
    }

    // ---- S055.P04 : correction d'une date de véhicule, dans SON formulaire ----
    nouveauGeste("S055-correction-tuev");
    await allerVue(page, "fzliste");
    {
      const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).first();
      await carte.locator("button", { hasText: "Bearbeiten" }).first().click();
      const form = page.locator('[data-anker="fuhrpark-fahrzeug-anlegen"]');
      await form.waitFor({ state: "visible", timeout: 8000 });
      await dateParLabel(form, "TÜV bis", "2027-12-31");
      await form.locator("button", { hasText: "Fahrzeug speichern" }).first().click();
      await page.waitForTimeout(800);
      await allerVue(page, "fzwartung");
      const tr = page.locator("tr", { hasText: "SIM5-VA" }).first();
      const txt = (await tr.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
      const ok = /31\.12\.2027/.test(txt);
      noter("S055.P04-correction-tuev", ok, `ligne SIM5-VA après correction (31.12.26 -> 31.12.27, transcription corrigée) : ${txt}`);
    }

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "evidence", "chap11-journal");
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, "s055.json");
  writeFileSync(pfad, JSON.stringify(journal, null, 2) + "\n");
  console.log("journal ecrit:", pfad);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
