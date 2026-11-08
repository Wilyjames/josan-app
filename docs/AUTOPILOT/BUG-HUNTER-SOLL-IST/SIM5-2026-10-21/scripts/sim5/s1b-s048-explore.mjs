import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m03";

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(500); return { ok: true }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const dir = dossierPreuve("s1b-S048-explore-" + COMPTE);
  try {
    await cliquerOnglet(c.page, "ma-tab-antr");
    await c.page.waitForTimeout(800);
    const tausch = c.page.locator('[data-anker="mitarbeiter-tausch"]');
    r.tausch_present = await tausch.count().then(n => n > 0).catch(() => false);
    if (r.tausch_present) {
      await tausch.first().click({ timeout: 8000 });
      await c.page.waitForTimeout(1000);
      r.texte = await c.page.locator("body").innerText().catch(() => null);
      await c.page.screenshot({ path: join(dir, "tausch-bereich.png"), fullPage: true }).catch(() => {});
    } else {
      r.texte_antr = await c.page.locator("body").innerText().catch(() => null);
      await c.page.screenshot({ path: join(dir, "antr-tab.png"), fullPage: true }).catch(() => {});
    }
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  writeFileSync(join(dir, "mesure.json"), JSON.stringify(r, null, 2));
  console.log("ECRIT", dir);
  console.log(JSON.stringify(r, null, 2).slice(0, 3000));
}
main().catch((e) => { console.error(e); process.exit(2); });
