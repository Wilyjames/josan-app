// ============================================================
//  TRAIN LN · STATISTIK — verite terrain : /plan (Wochenplan), semaine
//  courante KW43 (19-25.10.26), sous p-rolle-statistiker si accessible.
//  Objectif : VT2609-B01 Frankfurt porte-t-il reellement du personnel nomme
//  cette semaine (confirmant les 39 Schichten/340,6h vus sous /projekte),
//  pour decider si « 0 EINSAETZE » d'octobre sur Monat & Statistik est un
//  ecart reel ou une mauvaise hypothese de ma part.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  const dir = dossierPreuve("STATISTIK-verite-terrain");
  try {
    r.maison = await attendreMaison(c.page);
    await c.page.waitForTimeout(1500);
    const lien = c.page.locator("nav a, nav button, aside a, aside button", { hasText: "Wochenplan" }).first();
    r.lien_wochenplan_present = await lien.count();
    if (r.lien_wochenplan_present) {
      await lien.click();
      await c.page.waitForTimeout(2500);
      r.semaine_affichee = await c.page.locator(".mp-l").first().innerText({ timeout: 4000 }).catch(() => null);
      // Chercher une carte portant "VT2609-B01" dans le plan de la semaine
      // actuelle.
      const carte = c.page.locator('[data-anker="wochenplan.karte"]', { hasText: "VT2609-B01" }).first();
      r.carte_vt2609_b01_presente = await carte.count();
      if (r.carte_vt2609_b01_presente) {
        r.carte_texte = await carte.innerText({ timeout: 3000 }).catch(() => null);
        await carte.scrollIntoViewIfNeeded().catch(() => {});
      }
      r.nombre_cartes_semaine = await c.page.locator('[data-anker="wochenplan.karte"]').count();
      await c.page.screenshot({ path: join(dir, "wochenplan-semaine-courante.png"), fullPage: true }).catch(() => {});
    }
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("STATISTIK-verite-terrain"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
