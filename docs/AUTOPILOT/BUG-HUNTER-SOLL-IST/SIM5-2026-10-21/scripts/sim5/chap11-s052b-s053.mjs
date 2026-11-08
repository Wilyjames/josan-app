// Reprise : les 3 vehicules existent deja (S052 cree), on rejoue Fuehrerschein + S053.
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste, gesteEchoue, abandonsDuGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { remplirParLabel, dateParLabel, cocherParLabel, choisirParLabel, cliquerBouton } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${detail || ""}`); };

async function allerVue(page, vue) {
  const r = await navigieren(page, `/${vue}`);
  await wiederholtPruefen(async () => {
    const n = await page.evaluate(() => document.body.innerText.length).catch(() => 0);
    return { ok: n > 500, n };
  }, { timeoutMs: 15000, taktMs: 500 });
  await page.waitForTimeout(400);
  return r;
}

const FUEHRERSCHEINE = [
  { nom: "Alice Muster", nummer: "FS-SIM5-M01", gueltigBis: "2029-12-31" },
  { nom: "Cem Muster", nummer: "FS-SIM5-M03", gueltigBis: "2029-12-31" },
  { nom: "Elena Beispiel", nummer: "FS-SIM5-M05", gueltigBis: "2029-12-31" },
];

const AFFECTATIONS = [
  { kennzeichen: "SIM5-VA", fahrer: "Alice Muster", von: "2026-11-02", bis: "2026-11-02" },
  { kennzeichen: "SIM5-VB", fahrer: "Cem Muster", von: "2026-11-03", bis: "2026-11-03" },
  { kennzeichen: "SIM5-VC", fahrer: "Elena Beispiel", von: "2026-11-04", bis: "2026-11-05" },
];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
    const { page } = c;

    await allerVue(page, "fzfuehrerschein");
    for (const fs of FUEHRERSCHEINE) {
      nouveauGeste(`S052-fuehrerschein-${fs.nummer}`);
      const recherche = page.locator('input[placeholder="Mitarbeiter suchen …"]').first();
      await recherche.fill("");
      await recherche.fill(fs.nom);
      await page.waitForTimeout(600);
      const ligne = page.locator('tr[data-anker="fuhrpark-fuehrerschein-datenbank"]', { hasText: fs.nom }).first();
      const compte = await ligne.count();
      if (!compte) { noter(`S052.P02-${fs.nummer}`, false, `ligne « ${fs.nom} » introuvable`); continue; }
      const dejaTxt = await ligne.innerText();
      if (dejaTxt.includes(fs.nummer)) { noter(`S052.P02-${fs.nummer}`, true, "déjà enregistré (reprise) : " + dejaTxt.replace(/\s+/g, " ")); continue; }
      await ligne.locator("button").first().click();
      await page.waitForTimeout(400);
      const form = page.locator(".kf-item.blau", { has: page.locator('label.lbl', { hasText: "Führerschein-Nr." }) }).first();
      await form.waitFor({ state: "visible", timeout: 8000 });
      await remplirParLabel(form, "Führerschein-Nr.", fs.nummer);
      await dateParLabel(form, "Gültig bis", fs.gueltigBis);
      const speichern = form.locator("button", { hasText: "Speichern" }).first();
      await speichern.click();
      await page.waitForTimeout(1000);
      await recherche.fill("");
      await recherche.fill(fs.nom);
      await page.waitForTimeout(500);
      const ligneApres = page.locator('tr[data-anker="fuhrpark-fuehrerschein-datenbank"]', { hasText: fs.nom }).first();
      const nrTxt = await ligneApres.locator("td").nth(1).innerText().catch(() => "");
      noter(`S052.P02-${fs.nummer}`, nrTxt.trim() === fs.nummer, `colonne Nr. lue : « ${nrTxt.trim()} », attendu « ${fs.nummer} »`);
      if (nrTxt.trim() === fs.nummer) {
        const dir = dossierPreuve("S052");
        await ligneApres.screenshot({ path: join(dir, `fuehrerschein-${fs.nummer}.png`) }).catch(() => {});
      }
      await recherche.fill("");
    }

    await allerVue(page, "fzzuord");
    for (const a of AFFECTATIONS) {
      nouveauGeste(`S053-affecter-${a.kennzeichen}`);
      const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: a.kennzeichen }).first();
      const compte = await carte.count();
      if (!compte) { noter(`S053.P01-${a.kennzeichen}`, false, "carte introuvable"); continue; }
      const dejaTxt = await carte.locator(".kf-item-h").innerText().catch(() => "");
      if (dejaTxt.includes(a.fahrer)) { noter(`S053.P01-${a.kennzeichen}`, true, "déjà affecté (reprise) : " + dejaTxt.replace(/\s+/g, " ")); continue; }
      await carte.locator("button", { hasText: "Neue Periode" }).first().click();
      await page.waitForTimeout(300);
      const rChoix = await choisirParLabel(page, carte, "Fahrer für Periode", a.fahrer);
      if (!rChoix.ok) { noter(`S053.P01-${a.kennzeichen}`, false, "choix du fahrer échoué : " + rChoix.grund); continue; }
      await dateParLabel(carte, "Von", a.von);
      if (a.bis) await dateParLabel(carte, "Bis", a.bis);
      const speichern = carte.locator('[data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern"]').first();
      await speichern.click();
      await page.waitForTimeout(800);
      const refusTxt = await refusGelesen(page).catch(() => null);
      await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
      await page.waitForTimeout(300);
      const histText = await carte.locator(".fp-hist").innerText().catch(() => "");
      const contientFahrer = histText.includes(a.fahrer);
      noter(`S053.P01-${a.kennzeichen}`, contientFahrer && !refusTxt, `historie: ${histText.replace(/\s+/g, " ").slice(0, 200)} ${refusTxt ? "— refus: " + refusTxt : ""}`);
      if (contientFahrer) {
        const dir = dossierPreuve("S053");
        await carte.screenshot({ path: join(dir, `periode-${a.kennzeichen.replace(/[^A-Za-z0-9]/g, "_")}.png`) }).catch(() => {});
      }
      await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
    }

    await fermerCompte(c);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
    if (c) await fermerCompte(c).catch(() => {});
  } finally {
    await browser.close().catch(() => {});
  }
  const dir = join(RUN_DIR, "evidence", "chap11-journal");
  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, "s052b-s053.json");
  writeFileSync(pfad, JSON.stringify(journal, null, 2) + "\n");
  console.log("journal ecrit:", pfad);
}
main().catch((e) => { console.error("chap11-s052b-s053:", e.stack || e.message); process.exit(2); });
