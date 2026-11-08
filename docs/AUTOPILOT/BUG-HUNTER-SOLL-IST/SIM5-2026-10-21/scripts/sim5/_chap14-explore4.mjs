// Exploration 4 : après choix d'une Baustelle réelle, qui apparaît comme
// Empfänger (eingeplant / andere) ? Rien n'est buché (Abbrechen).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

const NOMS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await c.page.locator('[data-anker="mat-volet-bestand"]').click().catch(() => {});
    await c.page.waitForTimeout(800);
    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click().catch(() => {});
    await c.page.waitForTimeout(1000);
    await c.page.locator('button', { hasText: /^📦 Artikel$/ }).first().click();
    await c.page.waitForTimeout(1000);
    const carte = c.page.locator('.mat-qr-karte', { hasText: "VT2609 Warnmittel" }).first();
    await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
    await c.page.waitForTimeout(600);
    await c.page.getByRole("button", { name: /Materialausgabe starten/ }).click();
    await c.page.waitForTimeout(500);
    // choisir Baustelle VT2609-B04 Saarbrücken
    const baustelleBouton = c.page.locator('.mat-aktion-sheet .fp-form label', { hasText: "Baustelle" }).first().locator('.jw-knopf');
    await baustelleBouton.click();
    await c.page.waitForTimeout(400);
    const opt = c.page.locator('[role="listbox"] [role="option"]', { hasText: "VT2609-B04 Saarbrücken" }).first();
    await opt.click();
    await c.page.waitForTimeout(500);
    const empfBouton = c.page.locator('.mat-aktion-sheet .fp-form label', { hasText: "Wer nimmt es mit" }).first().locator('.jw-knopf');
    r.empf_bouton_count = await empfBouton.count();
    if (await empfBouton.count()) {
      await empfBouton.click();
      await c.page.waitForTimeout(400);
      const noms = await c.page.locator('[role="listbox"] [role="option"]').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
      r.empfaenger_options = noms;
      r.nos_cinq_presents = NOMS.map((n) => ({ n, present: noms.includes(n) }));
      await c.page.screenshot({ path: join(dossierPreuve("chap14-explore"), "empfaenger-liste.png") }).catch(() => {});
    } else {
      // peut-être un <input list> à la place (pas de geplanteAuf)
      const input = c.page.locator('.mat-aktion-sheet .fp-form input[list="mat-empfaenger"]');
      r.input_list_count = await input.count();
      if (await input.count()) {
        r.datalist_options = await c.page.locator('#mat-empfaenger option').evaluateAll((els) => els.map((e) => e.value));
      }
    }
    await c.page.screenshot({ path: join(dossierPreuve("chap14-explore"), "formulaire-apres-baustelle.png") }).catch(() => {});
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  const dir = dossierPreuve("chap14-explore");
  const pfad = join(dir, `EXPLORE4-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
