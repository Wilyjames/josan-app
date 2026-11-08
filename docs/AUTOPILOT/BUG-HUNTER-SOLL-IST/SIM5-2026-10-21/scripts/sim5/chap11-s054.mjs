// S054 : le conducteur reprend la remise et la restitution — volet Fuhrpark.
// Übernahme digitale (V-A, V-C), Papier-Protokoll (V-B, convention du site B
// de la fixture : « scan signé de B »), Rückgabe (V-A). Le volet SALARIÉ
// (parcours véhicule/QR depuis Profil, S054.P02) reste hors de ce compte —
// voir DEMANDES-MA.jsonl.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, choisirParLabel, cocherParLabel, signer } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const ASSET = "C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/f176d94f-f4a6-41c0-be0c-0c3b89cdd745/scratchpad/sim5-assets/piece-sim5.png";
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(400);
}

async function protokollSigner(page, { art, maName, km, zustand }) {
  const modal = page.locator(".modal.ma-mat-sheet").first();
  await modal.waitFor({ state: "visible", timeout: 8000 });
  // Bascule Übernahme/Rückgabe si besoin (le sheet choisit déjà le bon art
  // selon l'historique, mais on le FORCE pour jouer le cas voulu).
  await modal.locator("button", { hasText: art === "uebernahme" ? "Übernahme" : "Rückgabe" }).first().click();
  await page.waitForTimeout(200);
  const maField = modal.locator('label.lbl', { hasText: "Mitarbeiter" }).locator("input").first();
  if (await maField.count()) await maField.fill(maName);
  await remplirParLabel(modal, "Kilometerstand", km);
  await remplirParLabel(modal, "Zustand des Fahrzeugs", zustand);
  if (art === "uebernahme") {
    await cocherParLabel(modal, "Ich habe die schriftlichen Bedingungen gelesen", true);
    // Clause standard de prise en charge (aucun dommage à l'état des lieux
    // dans ce cas) : le salarié reconnaît porter dommages/amendes pendant SA
    // période d'usage — refusée sans cette case (« muss bestätigt werden »),
    // mesuré à l'écran dans ce même geste.
    await cocherParLabel(modal, "Ich bestätige: Schäden und Strafen", true);
  }
  const canvas = modal.locator("canvas").first();
  await signer(page, canvas);
  await page.waitForTimeout(300);
  const bouton = modal.locator("button", { hasText: art === "uebernahme" ? "Übernahme verbindlich unterschreiben" : "Rückgabe verbindlich unterschreiben" }).first();
  await bouton.click();
  const r = await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 6000, taktMs: 300 });
  const refus = !r.ok ? await modal.locator(".fp-form-fehler").innerText().catch(() => null) : null;
  if (!r.ok) {
    // Ne pas laisser le sheet ouvert par-dessus l'écran : il mangerait tous
    // les clics du geste suivant (mémoire « ce qui est ouvert par-dessus
    // l'écran mange les clics »).
    await modal.locator("button", { hasText: "Abbrechen" }).first().click().catch(() => {});
    await wiederholtPruefen(async () => ({ ok: (await modal.count()) === 0 }), { timeoutMs: 4000, taktMs: 300 }).catch(() => {});
  }
  return { ferme: r.ok, refus };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    await allerVue(page, "fzprotokoll");

    // ---- V-A : Übernahme digitale, Alice Muster ----
    nouveauGeste("S054-uebernahme-VA");
    {
      const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).filter({ has: page.locator('[role="button"], button', { hasText: "Protokoll unterschreiben" }) }).first();
      await carte.locator('[role="button"], button', { hasText: "Protokoll unterschreiben" }).first().click();
      const r = await protokollSigner(page, { art: "uebernahme", maName: "Alice Muster", km: "100", zustand: "Fahrzeug sauber, keine neuen Kratzer, Warnweste vorhanden (SIM5 chapitre 11)." });
      noter("S054.P01-uebernahme-VA", r.ferme, r.ferme ? "Übernahme signée et enregistrée (Alice Muster, 100 km)" : `refusée : ${r.refus}`);
    }

    // ---- V-B : Papier-Protokoll hochladen (convention site B : scan papier signé) ----
    nouveauGeste("S054-papier-VB");
    {
      const carte = page.locator(".kf-item", { hasText: "SIM5-VB" }).first();
      await carte.locator('[role="button"], button', { hasText: "Papier-Protokoll hochladen" }).first().click();
      await page.waitForTimeout(500);
      const modal = page.locator(".modal", { hasText: "Fahrzeugpostfach" }).first();
      await modal.waitFor({ state: "visible", timeout: 8000 });
      const input = modal.locator('input[type="file"]').first();
      await input.setInputFiles(ASSET);
      await page.waitForTimeout(1200);
      const docCard = modal.locator(".kf-item", { hasText: "piece-sim5" }).first();
      const present = await docCard.count();
      noter("S054.P03-papier-VB", present > 0, present > 0 ? "scan papier déposé comme Übergabeprotokoll de SIM5-VB (support distinct du protocole numérique)" : "dépôt échoué");
      if (present) {
        const dir = dossierPreuve("S054");
        await docCard.screenshot({ path: join(dir, "papier-VB.png") }).catch(() => {});
      }
      await modal.locator(".m-x").first().click().catch(() => {});
    }

    // ---- V-C : Übernahme digitale, Elena Beispiel ----
    nouveauGeste("S054-uebernahme-VC");
    {
      await allerVue(page, "fzprotokoll");
      const carte = page.locator(".kf-item", { hasText: "SIM5-VC" }).first();
      await carte.locator('[role="button"], button', { hasText: "Protokoll unterschreiben" }).first().click();
      const r = await protokollSigner(page, { art: "uebernahme", maName: "Elena Beispiel", km: "50", zustand: "Fahrzeug sauber, aucun dommage visible (SIM5 chapitre 11)." });
      noter("S054.P01-uebernahme-VC", r.ferme, r.ferme ? "Übernahme signée et enregistrée (Elena Beispiel, 50 km)" : `refusée : ${r.refus}`);
    }

    // ---- V-A : Rückgabe après mission ----
    nouveauGeste("S054-rueckgabe-VA");
    {
      await allerVue(page, "fzprotokoll");
      const carte = page.locator(".kf-item", { hasText: "SIM5-VA" }).first();
      await carte.locator('[role="button"], button', { hasText: "Protokoll unterschreiben" }).first().click();
      const r = await protokollSigner(page, { art: "rueckgabe", maName: "Alice Muster", km: "145", zustand: "Fahrzeug zurückgegeben, keine neuen Schäden (SIM5 chapitre 11)." });
      noter("S054.P04-rueckgabe-VA", r.ferme, r.ferme ? "Rückgabe signée et enregistrée (Alice Muster, 145 km)" : `refusée : ${r.refus}`);
    }

    // ---- S054.P05 : relecture des protocoles enregistrés (nos 3 véhicules) ----
    nouveauGeste("S054-relecture-protokolle");
    {
      await allerVue(page, "fzprotokoll");
      const table = page.locator("table", { hasText: "ART" }).first();
      const lignesVA = await table.locator("tr", { hasText: "SIM5-VA" }).count();
      const lignesVB = await table.locator("tr", { hasText: "SIM5-VB" }).count();
      const lignesVC = await table.locator("tr", { hasText: "SIM5-VC" }).count();
      noter("S054.P05-protokolle-relus", lignesVA >= 2 && lignesVB >= 1 && lignesVC >= 1,
        `lignes trouvées — SIM5-VA:${lignesVA} (attendu >=2 : Übernahme+Rückgabe), SIM5-VB:${lignesVB} (papier), SIM5-VC:${lignesVC}`);
      if (lignesVA >= 2) {
        const dir = dossierPreuve("S054");
        const ligneVA = table.locator("tr", { hasText: "SIM5-VA" }).first();
        await ligneVA.screenshot({ path: join(dir, "protokoll-ligne-VA.png") }).catch(() => {});
      }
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
  const pfad = join(dir, "s054.json");
  writeFileSync(pfad, JSON.stringify(journal, null, 2) + "\n");
  console.log("journal ecrit:", pfad);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
