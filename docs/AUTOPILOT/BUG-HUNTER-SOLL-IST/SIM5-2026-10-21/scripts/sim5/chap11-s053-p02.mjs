// S053.P02 : correction d'une période, puis retrait motivé d'une période créée
// par erreur — sur SIM5-VA, sans toucher la période réelle (Alice Muster,
// 02.11-02.11, fixture).
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { dateParLabel, choisirParLabel } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s053-p02.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(600);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    nouveauGeste("S053-correction-retrait");
    await allerVue(page, "fzzuord");
    const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VA" }).first();
    await carte.waitFor({ state: "visible", timeout: 15000 });

    // déjà une période de test au dossier (reprise) ?
    await carte.locator("button", { hasText: "Historie" }).first().click();
    await page.waitForTimeout(400);
    let ligneTest = carte.locator(".fp-hist-z", { hasText: "Cem Muster" }).first();
    if (!(await ligneTest.count())) {
      await carte.locator("button", { hasText: "Neue Periode" }).first().click();
      await page.waitForTimeout(300);
      const rChoix = await choisirParLabel(page, carte, "Fahrer für Periode", "Cem Muster");
      noter("S053.P02-creation-essai", rChoix.ok, rChoix.ok ? "choix du fahrer ok" : rChoix.grund);
      await dateParLabel(carte, "Von", "2026-10-01");
      await dateParLabel(carte, "Bis", "2026-10-01");
      await carte.locator('[data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern"]').first().click();
      await page.waitForTimeout(1000);
      const refus = await refusGelesen(page).catch(() => null);
      console.log("refus apres creation periode test:", refus);
      await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
      await page.waitForTimeout(300);
      ligneTest = carte.locator(".fp-hist-z", { hasText: "Cem Muster" }).first();
    }
    const presente = await ligneTest.count();
    noter("S053.P02-periode-test-presente", presente > 0, presente > 0 ? "période de test (Cem Muster) présente au dossier" : "introuvable");
    if (!presente) throw new Error("pas de période de test à corriger/retirer");

    // Correction : la date « bis » était fausse — on la corrige.
    await ligneTest.locator("button", { hasText: "bearbeiten" }).first().click();
    await page.waitForTimeout(300);
    await dateParLabel(ligneTest, "Bis", "2026-10-02");
    await ligneTest.locator("button", { hasText: "Speichern" }).first().click();
    await page.waitForTimeout(1000);
    const apresMaj = (await carte.locator(".fp-hist-z", { hasText: "Cem Muster" }).first().innerText().catch(() => "")).replace(/\s+/g, " ");
    const corrigee = /02\.10\.26/.test(apresMaj) || /02\.10\.2026/.test(apresMaj);
    noter("S053.P02-correction", corrigee, `période après correction (01.10->02.10) : ${apresMaj}`);

    // Retrait motivé.
    const ligneTest2 = carte.locator(".fp-hist-z", { hasText: "Cem Muster" }).first();
    await ligneTest2.locator("button", { hasText: "löschen" }).first().click();
    await page.waitForTimeout(500);
    const dlg = page.locator('[role="dialog"]').first();
    await dlg.waitFor({ state: "visible", timeout: 8000 });
    await dlg.locator('input[aria-label="Grund"]').fill("Période de test de la mesure S053.P02 (train Fuhrpark, chapitre 11) : vérifie le mécanisme de correction et de retrait motivé, sans rapport avec la période réelle d'Alice Muster. Retirée après vérification.");
    const okBtn = dlg.locator("button", { hasText: "Zuordnung löschen" }).first();
    await wiederholtPruefen(async () => ({ ok: !(await okBtn.isDisabled()) }), { timeoutMs: 4000, taktMs: 200 });
    await okBtn.click();
    await wiederholtPruefen(async () => ({ ok: (await page.locator('[role="dialog"]').count()) === 0 }), { timeoutMs: 8000, taktMs: 300 });
    await page.waitForTimeout(800);
    const dispa = await carte.locator(".fp-hist-z", { hasText: "Cem Muster" }).count();
    noter("S053.P02-retrait-motive", dispa === 0, dispa === 0 ? "période de test retirée avec motif" : "toujours visible après la tentative de retrait");

    // La période réelle (Alice Muster) doit rester intacte.
    const reelle = await carte.locator(".fp-hist-z", { hasText: "Alice Muster" }).count();
    noter("S053.P02-periode-reelle-intacte", reelle > 0, `période réelle (Alice Muster) toujours présente : ${reelle > 0}`);
    if (dispa === 0 && reelle > 0) {
      const dir = dossierPreuve("S053");
      await carte.screenshot({ path: join(dir, "correction-retrait-VA.png") }).catch(() => {});
    }
    await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  mkdirSync(join(RUN_DIR, "evidence", "chap11-journal"), { recursive: true });
  const avantJ = existsSync(pfadJournal) ? JSON.parse(readFileSync(pfadJournal, "utf8")) : [];
  writeFileSync(pfadJournal, JSON.stringify([...avantJ, ...journal], null, 2) + "\n");
  console.log("journal ecrit:", pfadJournal);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
