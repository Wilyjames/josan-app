// ============================================================
//  T15 · CHAPITRE 10 · S048 — diagnostic AVANT tout verdict. Lu dans
//  App.jsx (modal "tausch", shifts={nextShifts(data,name).slice(0,15)},
//  ligne 20129) : le sélecteur de Schicht à échanger se nourrit des
//  PROCHAINES vacations RÉELLES de la personne. Le chapitre 7 a déjà
//  constaté 0 Einsatz pour KW45 (toutes les 5 identités) dans ce staging —
//  hypothèse à vérifier ici, pas à supposer : si la liste est vide, S048
//  est bloqué pour la même raison transverse, pas un défaut propre.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/ma/antr" });
  try {
    await wiederholtPruefen(async () => ({ ok: (await c.page.locator(".antr-tausch").count()) > 0 }), { timeoutMs: 20000, taktMs: 600 });
    await c.page.locator(".antr-tausch").click();
    await c.page.waitForTimeout(600);
    const pageTexte = (await c.page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 500);
    resultat.texte_espace_tausch = pageTexte;
    // Si l'espace Tausch s'ouvre comme un ESPACE (bereich), pas une modale :
    // chercher le JosanWahl « Welche Schicht? » et compter ses options.
    const select = c.page.locator("label", { hasText: "Welche Schicht" }).locator(".jw-knopf").first();
    resultat.select_present = await select.count().then((n) => n > 0);
    if (resultat.select_present) {
      await select.click();
      await c.page.waitForTimeout(300);
      const id = await select.getAttribute("aria-controls");
      if (id) {
        const feuille = c.page.locator(`[id="${id}"]`);
        await feuille.first().waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
        resultat.nb_options_schicht = await feuille.locator('[role="option"]').count();
        resultat.options_texte = await feuille.locator('[role="option"]').allInnerTexts().catch(() => []);
      }
    }
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `S048-diag-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("t15-chap10-s048-diag : ECHEC FATAL", e); process.exit(2); });
