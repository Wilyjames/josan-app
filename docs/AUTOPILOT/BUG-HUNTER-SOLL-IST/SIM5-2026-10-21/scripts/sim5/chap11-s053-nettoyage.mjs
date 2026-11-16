// Nettoyage final de SIM5-VA : retire la periode de test (Cem Muster) et
// l'affectation « sofort » accidentelle (Alice Muster, AKTIV depuis
// aujourd'hui — un artefact des essais de mesure, pas la fixture), pour ne
// garder que la seule periode reelle (Alice Muster, 02.11-02.11).
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s053-nettoyage.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => ({ ok: (await page.evaluate(() => document.body.innerText.length)) > 500 }), { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(600);
}

async function retirerLigne(page, carte, matcheur, motif) {
  const ligne = carte.locator(".fp-hist-z", matcheur).first();
  if (!(await ligne.count())) return { ok: true, grund: "déjà absente" };
  await ligne.locator("button", { hasText: "löschen" }).first().click();
  const dlg = page.locator('[role="dialog"]').first();
  await dlg.waitFor({ state: "visible", timeout: 8000 });
  const champ = dlg.locator('input[aria-label="Grund"], textarea[aria-label="Grund"]').first();
  await champ.waitFor({ state: "visible", timeout: 5000 });
  await champ.fill(motif);
  await page.waitForTimeout(300);
  const okBtn = dlg.locator("button.btn-prim").first();
  await wiederholtPruefen(async () => ({ ok: !(await okBtn.isDisabled()) }), { timeoutMs: 5000, taktMs: 200 });
  await okBtn.click();
  const r = await wiederholtPruefen(async () => ({ ok: (await page.locator('[role="dialog"]').count()) === 0 }), { timeoutMs: 10000, taktMs: 300 });
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    nouveauGeste("S053-nettoyage-final");
    await allerVue(page, "fzzuord");
    const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VA" }).first();
    await carte.waitFor({ state: "visible", timeout: 15000 });
    await carte.locator("button", { hasText: "Historie" }).first().click();
    await page.waitForTimeout(500);

    const motifTest = "Nettoyage (train Fuhrpark, chapitre 11) : artefact de la mesure S053.P02 (essai de correction/retrait), sans rapport avec la fixture.";
    const r1 = await retirerLigne(page, carte, { hasText: "Cem Muster" }, motifTest);
    noter("nettoyage-cem-muster", r1.ok, JSON.stringify(r1));
    await page.waitForTimeout(500);

    const motifSofort = "Nettoyage (train Fuhrpark, chapitre 11) : affectation « sofort » posée par erreur pendant les essais de mesure S053 — la seule affectation voulue pour SIM5-VA est la période du 02.11.2026 au 02.11.2026 (Alice Muster, fixture).";
    const r2 = await retirerLigne(page, carte, { hasText: "AKTIV" }, motifSofort);
    noter("nettoyage-sofort-alice", r2.ok, JSON.stringify(r2));
    await page.waitForTimeout(500);

    await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
    await page.waitForTimeout(400);
    const histFinale = (await carte.locator(".fp-hist").innerText().catch(() => "")).replace(/\n+/g, " | ");
    noter("historie-finale", true, histFinale);
    const dir = dossierPreuve("S053");
    await carte.screenshot({ path: join(dir, "historie-nettoyee-VA.png") }).catch(() => {});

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
