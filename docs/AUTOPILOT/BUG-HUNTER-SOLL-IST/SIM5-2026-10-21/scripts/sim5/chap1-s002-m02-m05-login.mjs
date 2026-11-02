// S002 : connexion reelle de M02..M05 (M01 deja fait), identite confirmee.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const COMPTES = ["p-sim5-m02", "p-sim5-m03", "p-sim5-m04", "p-sim5-m05"];

async function un(browser, konto) {
  const r = { konto };
  try {
    const c = await ouvrirCompte(browser, konto, { pfad: "/" });
    const attente = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(() => ({ haus: !!document.querySelector(".maapp, nav.tabbar"), profilwahl: !!document.querySelector(".pw-h1") }));
      return { ok: h.haus || h.profilwahl, ...h };
    }, { timeoutMs: 90000, taktMs: 1500 });
    r.connexion = attente;
    if (attente.profilwahl && !attente.haus) {
      const tuiles = await c.page.locator("button.pw-tile").count();
      if (tuiles === 1) {
        await c.page.locator("button.pw-tile").first().click();
        await wiederholtPruefen(async () => ({ ok: await c.page.evaluate(() => !!document.querySelector(".maapp, nav.tabbar")) }), { timeoutMs: 30000, taktMs: 1000 });
      }
    }
    const texte = await c.page.evaluate(() => (document.querySelector(".maapp, nav.tabbar") || document.body).innerText.slice(0, 250)).catch(() => "");
    r.texte_maison = texte.replace(/\s+/g, " ").trim();
    const dir = dossierPreuve(`S002-${konto.toUpperCase().replace("P-SIM5-", "")}`);
    await c.page.screenshot({ path: join(dir, "heute-connexion-reelle.png"), clip: { x: 0, y: 0, width: 375, height: 200 } }).catch(() => {});
    await fermerCompte(c);
  } catch (e) {
    r.erreur = e.message;
  }
  return r;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultats = [];
  try {
    for (const k of COMPTES) {
      const r = await un(browser, k);
      resultats.push(r);
      console.log(k, JSON.stringify(r));
    }
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("S002-journal"), `LOGINS-M02-M05-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(resultats, null, 2) + "\n");
}
main();
