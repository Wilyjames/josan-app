// ============================================================
//  T15 · CHAPITRE 10 · S049 — DERNIÈRE reprise pour la décision du
//  Vorschuss de Benoit. Lu dans SonstigeAntraegeBereich.jsx (fonction
//  `wrap`, lignes 63-86) APRÈS deux échecs silencieux : Genehmigen/Ablehnen
//  passe par `frage()` (« Diesen Antrag genehmigen? », okLabel
//  « Genehmigen ») — une boîte de confirmation DISTINCTE du clic initial,
//  que les deux essais précédents n'avaient pas gérée (clic sur le bouton
//  de la carte, puis attente sans rien faire d'autre : la boîte restait
//  ouverte, rien n'était jamais confirmé). Corrigé ici.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function toastDe(page) {
  return page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
  try {
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    const carte = c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
    resultat.carte_trouvee = await carte.count().then((n) => n > 0);
    if (resultat.carte_trouvee) {
      const btn = carte.getByRole("button", { name: /Genehmigen/ });
      await btn.click();
      await c.page.waitForTimeout(500);
      // La boîte frage() : titre « Diesen Antrag genehmigen? », bouton OK
      // portant le même mot « Genehmigen » (house pattern FrageHost.jsx).
      const boite = c.page.locator(".modal", { hasText: "Diesen Antrag genehmigen" });
      resultat.boite_confirmation_visible = await boite.count().then((n) => n > 0);
      if (resultat.boite_confirmation_visible) {
        await boite.getByRole("button", { name: /^Genehmigen$/ }).click();
        await c.page.waitForTimeout(1200);
      }
      resultat.toast = await toastDe(c.page);
    }
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    resultat.statut_apres_reload = await c.page.locator(".kf-item", { hasText: "Vorschuss" }).filter({ hasText: "Benoit Muster" }).filter({ hasText: "320" }).first().innerText().catch(() => null);
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap10-journal");
  const pfad = join(dirJ, `vorschuss-final-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));

  if (resultat.toast) {
    const browser2 = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
    const c2 = await ouvrirCompte(browser2, "p-rolle-lohn", { pfad: "/lohnauto" });
    const r2 = {};
    try {
      await navigieren(c2.page, "/lohnauto");
      await c2.page.getByRole("button", { name: /^Abzüge$/ }).click();
      await c2.page.waitForTimeout(800);
      const ligne = c2.page.locator('[data-anker^="lohn-abzuege.vorschuss."]', { hasText: "Benoit Muster" }).filter({ hasText: "320" }).first();
      r2.ligne_trouvee = await ligne.count().then((n) => n > 0);
      r2.ligne_texte = await ligne.innerText().catch(() => null);
    } catch (e) { r2.erreur = e.message; }
    finally { await fermerCompte(c2); await browser2.close().catch(() => {}); }
    const pfad2 = join(dirJ, `lohn-abzuege-final2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    writeFileSync(pfad2, JSON.stringify(r2, null, 2) + "\n");
    console.log("ECRIT:", pfad2);
    console.log(JSON.stringify(r2, null, 2));
  }
}
main().catch((e) => { console.error("t15-chap10-vorschuss-final : ECHEC FATAL", e); process.exit(2); });
