// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 1 · S002 (connexion) + S004 (sept espaces) —
//  M01 (Alice Muster), premiere connexion reelle du salarie.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const ONGLETS = ["heute", "plan", "stunden", "chat", "material", "antr", "profil"];

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-sim5-m01", email: "p-sim5-m01@josan-test.invalid" };
  try {
    const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
    const attente = await wiederholtPruefen(async () => {
      const h = await c.page.evaluate(() => ({ haus: !!document.querySelector(".maapp, nav.tabbar"), profilwahl: !!document.querySelector(".pw-h1"), formular: !!document.querySelector("form input[type=password]") }));
      return { ok: h.haus || h.profilwahl, ...h };
    }, { timeoutMs: 90000, taktMs: 1500 });
    r.connexion = attente;
    if (attente.profilwahl && !attente.haus) {
      const tuiles = await c.page.locator("button.pw-tile").count();
      r.profilwahl_tuiles = tuiles;
      if (tuiles === 1) {
        await c.page.locator("button.pw-tile").first().click();
        await wiederholtPruefen(async () => ({ ok: await c.page.evaluate(() => !!document.querySelector(".maapp, nav.tabbar")) }), { timeoutMs: 30000, taktMs: 1000 });
      }
    }
    const texteMaison = await c.page.evaluate(() => (document.querySelector(".maapp, nav.tabbar") || document.body).innerText.slice(0, 300)).catch(() => "");
    r.texte_maison = texteMaison.replace(/\s+/g, " ").trim();
    const dir = dossierPreuve("S004-M01");
    await c.page.screenshot({ path: join(dir, "heute.png"), clip: { x: 0, y: 0, width: 375, height: 200 } }).catch(() => {});

    r.onglets = {};
    for (const o of ONGLETS) {
      await c.page.evaluate((pfad) => { history.pushState({}, "", pfad); window.dispatchEvent(new PopStateEvent("popstate")); }, `/ma/${o}`);
      await c.page.waitForTimeout(1200);
      const etat = await c.page.evaluate(() => ({ pfad: location.pathname, vide: document.body.innerText.trim().length < 20 }));
      r.onglets[o] = etat;
      const dirO = dossierPreuve("S004-M01");
      await c.page.screenshot({ path: join(dirO, `onglet-${o}.png`), clip: { x: 0, y: 0, width: 375, height: 300 } }).catch(() => {});
    }
    await fermerCompte(c);
  } catch (e) {
    r.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S004-journal");
  writeFileSync(join(dirJ, `M01-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main();
