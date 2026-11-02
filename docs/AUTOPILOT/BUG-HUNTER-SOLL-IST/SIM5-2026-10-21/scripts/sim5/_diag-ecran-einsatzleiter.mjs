// Diagnostic LECTURE SEULE, suite : 0 ankers de menu trouves pour
// einsatzleiter -- quel ecran est reellement affiche ? Capture de l'en-tete
// seul (clip, jamais plein ecran) + texte de la page + liste des boutons
// visibles, sans aucun geste d'ecriture.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";

const DIR = dossierPreuve("creneau-einsatzleiter-23-10");
mkdirSync(DIR, { recursive: true });

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/" });
  const r = {};
  try {
    r.build_servi = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    await c.page.waitForTimeout(2000);
    r.titre = await c.page.title().catch(() => null);
    r.url = c.page.url();
    r.texte_visible_court = (await c.page.locator("body").innerText().catch(() => "")).slice(0, 1500);
    r.boutons = await c.page.locator("button:visible").allInnerTexts().catch(() => []);
    await c.page.screenshot({ path: join(DIR, "diag-ecran-entete.png"), clip: { x: 0, y: 0, width: 1440, height: 200 } }).catch(() => {});
    console.log("build_servi:", r.build_servi);
    console.log("titre:", r.titre, "url:", r.url);
    console.log("texte:", r.texte_visible_court);
    console.log("boutons:", r.boutons);
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `diag-ecran-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
