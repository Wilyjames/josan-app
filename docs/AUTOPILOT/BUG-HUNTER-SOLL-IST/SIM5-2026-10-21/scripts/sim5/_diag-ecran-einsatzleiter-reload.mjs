// Diagnostic LECTURE SEULE, suite 2 : l'annonce STAGING POSE demandait un
// RECHARGEMENT UNE FOIS avant de mesurer (Service Worker, garde de 4 min) --
// pas fait au premier essai (WIRD GELADEN bloque). On le fait ici, puis on
// attend patiemment le menu, sans aucun geste d'ecriture.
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
    r.build_servi_avant = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("rechargement unique (Service Worker)...");
    await c.page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch((e) => { r.reload_erreur = String(e.message || e); });
    r.build_servi_apres = await c.page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);
    console.log("build_servi avant/apres:", r.build_servi_avant, "/", r.build_servi_apres);

    // Attente patiente du menu (jusqu'a 45s), relecture toutes les 3s.
    let nbAnkers = 0;
    for (let i = 0; i < 15; i++) {
      nbAnkers = await c.page.locator('[data-anker^="menue-"]').count().catch(() => 0);
      if (nbAnkers > 0) break;
      await c.page.waitForTimeout(3000);
    }
    r.nb_ankers_apres_attente = nbAnkers;
    r.texte_visible = (await c.page.locator("body").innerText().catch(() => "")).slice(0, 500);
    console.log("nb ankers apres attente:", nbAnkers);
    console.log("texte:", r.texte_visible);
    if (nbAnkers > 0) {
      r.menu_ankers = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker^="menue-"]'))
        .map((el) => ({ anker: el.getAttribute("data-anker"), texte: (el.innerText || "").trim().slice(0, 40) })));
      console.log(JSON.stringify(r.menu_ankers, null, 2));
    }
    await c.page.screenshot({ path: join(DIR, "diag-reload-entete.png"), clip: { x: 0, y: 0, width: 1440, height: 200 } }).catch(() => {});
  } catch (e) {
    r.erreur = String((e && e.message) || e);
    console.error("ECHEC", e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  const pfad = join(DIR, `diag-reload-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
