// Diagnostic v2 SANS ECRITURE — pourquoi [data-anker="ma-tab-profil"] est
// introuvable juste apres l'arrivee sur /profil, meme apres fermeture de
// l'onboarding. Capture l'etat REEL (texte + screenshot pleine page).
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const dir = dossierPreuve("_diag-s012-profil-v2");
  try {
    r.url_initiale = c.page.url();
    const spaeter = c.page.getByRole("button", { name: /Später einrichten/ });
    r.onboarding_vu = await spaeter.count().then((n) => n > 0).catch(() => false);
    if (r.onboarding_vu) { await spaeter.click(); await c.page.waitForTimeout(800); }
    r.polls = [];
    for (let i = 0; i < 15; i++) {
      await c.page.waitForTimeout(2000);
      const n = await c.page.locator("nav.tabbar").count().catch(() => 0);
      const spaeter2 = await c.page.getByRole("button", { name: /Später einrichten/ }).count().catch(() => 0);
      r.polls.push({ t_s: (i + 1) * 2, tabbar: n, onboarding: spaeter2 });
      if (spaeter2 > 0 && !r.onboarding_vu_tard) { await c.page.getByRole("button", { name: /Später einrichten/ }).first().click().catch(() => {}); r.onboarding_vu_tard = true; }
      if (n > 0) break;
    }
    r.url_apres = c.page.url();
    r.tabbar_present = await c.page.locator("nav.tabbar").count();
    r.ma_tab_profil_present = await c.page.locator('[data-anker="ma-tab-profil"]').count();
    r.toutes_data_anker = await c.page.evaluate(() => Array.from(document.querySelectorAll("[data-anker]")).map((e) => e.getAttribute("data-anker")).slice(0, 60));
    r.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2000)).catch((e) => `erreur: ${e.message}`);
    await c.page.screenshot({ path: join(dir, "etat-apres-onboarding.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "diag.json"), JSON.stringify(r, null, 2));
  console.log("ECRIT-DIAG-V2:", JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
