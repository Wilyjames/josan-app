// ============================================================
//  T15 · CHAPITRE 3 · S015 — Einsatzleitung relit la situation avant
//  l'affectation (Wochenplan, choix de la personne et de sa fonction).
//  Compte p-rolle-einsatzleiter.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const MA = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { konto: "p-rolle-einsatzleiter" };
  try {
    const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
    r.attente_maison = await wiederholtPruefen(async () => {
      const n = await c.page.locator(".side, nav.side, aside.side").count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 90000, taktMs: 1500 });
    r.build_servi = await lireBuild(c.page);
    r.navigation = await navigieren(c.page, "/plan");
    await c.page.waitForTimeout(1500);
    r.refus_connexion = await refusGelesen(c.page).catch(() => null);

    const dir = dossierPreuve("S015-COMMUN");
    r.par_ma = {};
    for (const nom of MA) {
      const o = {};
      // cherche une cellule/ligne du plan portant le nom, sans capturer la grille entière
      const cell = c.page.locator("body", { hasText: nom }).locator(`text=${nom}`).first();
      o.nom_trouve_dans_plan = await cell.count().then((n) => n > 0).catch(() => false);
      if (o.nom_trouve_dans_plan) {
        await cell.scrollIntoViewIfNeeded().catch(() => {});
        await cell.click({ timeout: 5000 }).catch((e) => { o.clic_erreur = e.message; });
        await c.page.waitForTimeout(800);
        const panneau = c.page.locator(".kf-item, .panneau, [role=dialog]").first();
        o.panneau_apres_clic = await panneau.count().then((n) => n > 0).catch(() => false);
        if (o.panneau_apres_clic) {
          o.texte_panneau = (await panneau.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 1200);
          await panneau.screenshot({ path: join(dir, `panneau-${nom.replace(/\s+/g, "-")}.png`) }).catch(() => {});
        }
      }
      r.par_ma[nom] = o;
    }
    await fermerCompte(c);
  } catch (e) {
    r.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  const dirJ = dossierPreuve("S015-journal");
  writeFileSync(join(dirJ, `RESULTAT-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main();
