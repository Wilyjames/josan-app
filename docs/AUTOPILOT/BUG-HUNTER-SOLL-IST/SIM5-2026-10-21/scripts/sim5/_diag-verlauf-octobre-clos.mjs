// ============================================================
//  S1-bureau (reprise 22.10) · CONSIGNES-SIM5.md §0 bis (12h10) point 2 :
//  « Verlauf qui/quand » — qui a clos octobre 2026, et quand. Lecture SEULE,
//  sous p-rolle-chefin (verlauf est dans sa liste standard, roles.js:1743).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const DIR = dossierPreuve("VERLAUF-OCTOBRE-CLOS");

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, executablePath });
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/verlauf" });
  const page = c.page;
  try {
    resultat.build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.getAttribute("src"));
      const i = s.find((x) => /index-.*\.js/.test(x || ""));
      return i ? i.replace(/^.*\//, "") : null;
    }).catch(() => null);

    await navigieren(page, "/verlauf");
    await wiederholtPruefen(async () => ({ ok: (await page.locator('[data-anker="verlauf"]').count()) > 0 }), { timeoutMs: 45000, taktMs: 1000 });

    // Recherche large, sans filtre de periode (periode large par defaut
    // supposee) : "abgeschlossen" et "Oktober" dans le texte de la ligne.
    const champRecherche = page.locator('[data-anker="verlauf.suche"]');
    resultat.champ_recherche_trouve = await champRecherche.count().then((n) => n > 0);
    if (resultat.champ_recherche_trouve) {
      await champRecherche.fill("abgeschlossen");
      await page.waitForTimeout(900);
    }
    const lignes = page.locator('[data-anker="verlauf-zeile"]');
    const nb = await lignes.count();
    resultat.nb_lignes_abgeschlossen = nb;
    const releve = [];
    for (let i = 0; i < Math.min(nb, 15); i++) {
      const texte = await lignes.nth(i).innerText().catch(() => null);
      releve.push(texte);
    }
    resultat.lignes_abgeschlossen = releve;
    await page.screenshot({ path: join(DIR, "verlauf-abgeschlossen.png") }).catch(() => {});

    if (resultat.champ_recherche_trouve) {
      await champRecherche.fill("Oktober");
      await page.waitForTimeout(900);
    }
    const lignes2 = page.locator('[data-anker="verlauf-zeile"]');
    const nb2 = await lignes2.count();
    resultat.nb_lignes_oktober = nb2;
    const releve2 = [];
    for (let i = 0; i < Math.min(nb2, 15); i++) {
      const texte = await lignes2.nth(i).innerText().catch(() => null);
      releve2.push(texte);
    }
    resultat.lignes_oktober = releve2;
    await page.screenshot({ path: join(DIR, "verlauf-oktober.png") }).catch(() => {});
  } catch (e) {
    resultat.erreur_fatale = String(e && e.message || e);
  } finally {
    await fermerCompte(c);
    await browser.close().catch(() => {});
  }
  mkdirSync(DIR, { recursive: true });
  const fichier = join(DIR, "mesure.json");
  writeFileSync(fichier, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", fichier);
  console.log(JSON.stringify(resultat, null, 2));
  process.exit(resultat.erreur_fatale ? 1 : 0);
}
main();
