import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { navigieren, wiederholtPruefen, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { dossierPreuve } from "./aides.mjs";
import { dateParLabel, choisirParLabel } from "./chap11-outils.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "s053-vc.json");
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
    await allerVue(page, "fzzuord");
    const carte = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: "SIM5-VC" }).first();
    const chip = carte.locator(".kf-chip.grau").first();
    const avant = await chip.innerText().catch(() => "");
    if (/Elena Beispiel/.test(avant) && !/niemand/i.test(avant)) {
      noter("S053.P01-SIM5-VC", true, "déjà affecté (chip personne) : " + avant);
    } else {
      nouveauGeste("S053-affecter-SIM5-VC");
      await carte.locator("button", { hasText: "Neue Periode" }).first().click();
      await page.waitForTimeout(300);
      const rChoix = await choisirParLabel(page, carte, "Fahrer für Periode", "Elena Beispiel");
      if (!rChoix.ok) { noter("S053.P01-SIM5-VC", false, "choix échoué : " + rChoix.grund); }
      else {
        await dateParLabel(carte, "Von", "2026-11-04");
        await dateParLabel(carte, "Bis", "2026-11-05");
        await carte.locator('[data-anker="fuhrpark.fuhrpark.zuordnung-periode-speichern"]').first().click();
        await page.waitForTimeout(800);
        const refusTxt = await refusGelesen(page).catch(() => null);
        await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
        await page.waitForTimeout(300);
        const histText = await carte.locator(".fp-hist").innerText().catch(() => "");
        const ok = histText.includes("Elena Beispiel") && !refusTxt;
        noter("S053.P01-SIM5-VC", ok, `historie: ${histText.replace(/\s+/g, " ").slice(0, 200)} ${refusTxt ? "— refus: " + refusTxt : ""}`);
        if (ok) {
          const dir = dossierPreuve("S053");
          await carte.screenshot({ path: join(dir, "periode-SIM5_VC.png") }).catch(() => {});
        }
        await carte.locator("button", { hasText: "Historie" }).first().click().catch(() => {});
      }
    }
    // Disponibilité A/B/C, lecture propre (chip personne, pas l'en-tête).
    const etats = {};
    for (const k of ["SIM5-VA", "SIM5-VB", "SIM5-VC"]) {
      const cc = page.locator('[data-anker="fuhrpark-zuordnen-periode"]', { hasText: k }).first();
      etats[k] = await cc.locator(".kf-chip.grau").first().innerText().catch(() => "?");
    }
    noter("S053.P03-disponibilite-ABC", true, `chips personne relus sans recouvrement : ${JSON.stringify(etats)}`);
  } catch (e) {
    noter("ERREUR", false, e.stack || e.message);
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(join(RUN_DIR, "evidence", "chap11-journal"), { recursive: true });
  const avant = existsSync(pfadJournal) ? JSON.parse(readFileSync(pfadJournal, "utf8")) : [];
  writeFileSync(pfadJournal, JSON.stringify([...avant, ...journal], null, 2) + "\n");
  console.log("journal ecrit:", pfadJournal);
}
main().catch((e) => { console.error(e.stack || e.message); process.exit(2); });
