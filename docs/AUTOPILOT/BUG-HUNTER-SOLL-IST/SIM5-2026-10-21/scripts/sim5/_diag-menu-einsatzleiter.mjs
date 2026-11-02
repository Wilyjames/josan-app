// Diagnostic LECTURE SEULE : pourquoi stamm/unbest semblent absents du menu
// einsatzleiter dans creneau-einsatzleiter-stammdaten-resmuet.mjs. Dump brut
// de tous les [data-anker^="menue-"] visibles, sans aucun geste d'ecriture.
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
    await c.page.waitForTimeout(1500);
    r.menu_ankers = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker^="menue-"]'))
      .map((el) => ({ anker: el.getAttribute("data-anker"), texte: (el.innerText || "").trim().slice(0, 40), visible: el.offsetParent !== null })));
    r.nb = r.menu_ankers.length;
    console.log("build_servi:", r.build_servi);
    console.log("nb ankers menu:", r.nb);
    console.log(JSON.stringify(r.menu_ankers, null, 2));
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `diag-menu-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
