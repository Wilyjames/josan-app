// Diagnostic SANS ECRITURE — pourquoi « section.sec:has(span.sec-n:text("🎓"))» ne
// se pose jamais sur /profil (p-sim5-m01), echec reproduit deux fois dans
// chap3-s012.mjs. Capture l'etat REEL de l'ecran (texte + screenshot pleine
// page) au lieu de deviner depuis un timeout.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/profil" });
  const dir = dossierPreuve("_diag-s012-profil");
  try {
    r.nav = await navigieren(c.page, "/profil");
    await c.page.waitForTimeout(8000); // laisse l'app respirer sous charge, sans attendre 45s
    r.url = c.page.url();
    r.sections_sec = await c.page.locator("section.sec").count();
    r.sections_titres = await c.page.locator("section.sec .sec-n").allInnerTexts().catch((e) => [`erreur: ${e.message}`]);
    r.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 1500)).catch((e) => `erreur: ${e.message}`);
    await c.page.screenshot({ path: join(dir, "profil-apres-8s.png"), fullPage: true }).catch(() => {});
    await c.page.waitForTimeout(20000);
    r.sections_sec_apres_28s = await c.page.locator("section.sec").count();
    r.sections_titres_apres_28s = await c.page.locator("section.sec .sec-n").allInnerTexts().catch((e) => [`erreur: ${e.message}`]);
    await c.page.screenshot({ path: join(dir, "profil-apres-28s.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }
  writeFileSync(join(dir, "diag.json"), JSON.stringify(r, null, 2));
  console.log("ECRIT-DIAG:", JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
