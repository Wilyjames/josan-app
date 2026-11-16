// ============================================================
//  T15 · CHAPITRE 11 · S056 — confirmation PROPRE du blocage constaté en
//  passant (toast périmé relu une fois trop vite dans le script combiné
//  S054/S056) : « Monat 2026-10 ist geschlossen — Panne melden nicht mehr
//  moeglich. Erst den Monatsabschluss oeffnen. » Lu dans
//  fuhrparkRepository.panneMelden (repository.js) : `await monatsWache(...,
//  "Panne melden")` — un garde-fou de fin de mois, pas un refus de rôle.
//  Ici : toast lu avec une attente qui le juge NEUF (différent d'avant le
//  clic), pour ne plus se laisser tromper par un message resté affiché.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen } from "./aides.mjs";

function toastDe(page) { return page.locator('[data-testid="toast"]').first().innerText().catch(() => null); }
async function toastFrais(page, avant, { timeoutMs = 8000 } = {}) {
  return (await wiederholtPruefen(async () => {
    const t = await toastDe(page);
    return { ok: !!t && t !== avant, lu: t };
  }, { timeoutMs, taktMs: 300 })).lu;
}
async function attendrePageChargee(page) {
  await wiederholtPruefen(async () => {
    const t = await page.locator("body").innerText().catch(() => "");
    return { ok: !/wird geladen/i.test(t) };
  }, { timeoutMs: 30000, taktMs: 800 });
}

const VEHICULE_ID = "8e4a0901-513f-4454-b242-e0d4b8abd35a";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const resultat = { quand: new Date().toISOString() };

  // La Rückgabe (S054, essai précédent) a libéré le véhicule : on redonne
  // Benoit comme conducteur, sinon « Panne melden » n'a même pas de bouton.
  {
    const cf = await ouvrirCompte(browser, "p-rolle-fuhrpark", { pfad: "/fuhrpark" });
    try {
      await attendrePageChargee(cf.page);
      await cf.page.waitForTimeout(4000);
      await cf.page.locator('[data-anker="menue-eintrag-fzzuord"]').click();
      await cf.page.locator('[data-anker="fzzuord"]').first().waitFor({ state: "attached", timeout: 15000 });
      const carte = cf.page.locator(`[data-anker="fuhrpark-zuordnen-periode"][data-id="${VEHICULE_ID}"]`);
      const sofortSelect = carte.locator('[data-anker="fuhrpark-zuordnen-sofort"]').locator(".jw-knopf").first();
      await sofortSelect.click();
      await cf.page.waitForTimeout(300);
      const optionBenoit = cf.page.getByRole("option", { name: /Benoit Muster/ }).first();
      if (await optionBenoit.count()) await optionBenoit.click();
      await wiederholtPruefen(async () => {
        const t = await carte.locator(".kf-item-h .kf-chip.grau, .kf-item-h .kf-chip").first().innerText().catch(() => "");
        return { ok: /BENOIT/i.test(t) };
      }, { timeoutMs: 8000, taktMs: 500 });
      resultat.reaffectation_ok = true;
    } catch (e) { resultat.reaffectation_erreur = e.message; }
    finally { await fermerCompte(cf); }
  }

  const c = await ouvrirCompte(browser, "p-sim5-m02", { pfad: "/ma/profil" });
  try {
    await attendrePageChargee(c.page);
    const panneau = c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]');
    await wiederholtPruefen(async () => ({ ok: (await panneau.getByRole("button", { name: /Panne melden/ }).count()) > 0 }),
      { timeoutMs: 15000, taktMs: 500 });
    const avant = await toastDe(c.page);
    const btnPanne = panneau.getByRole("button", { name: /Panne melden/ });
    await btnPanne.click();
    await c.page.waitForTimeout(400);
    const boite = c.page.locator(".modal.frage-box", { hasText: "Panne melden" });
    resultat.boite_visible = await boite.count().then((n) => n > 0);
    if (resultat.boite_visible) {
      await boite.locator("textarea, input.frage-voll").first().fill("T15 SIM5 25.10 — S056, confirmation du blocage de fin de mois (exercice)");
      await boite.getByRole("button", { name: /^Melden$/ }).click();
      resultat.toast_frais = await toastFrais(c.page, avant);
    }
  } catch (e) { resultat.erreur = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("chap11-journal");
  const pfad = join(dirJ, `S056-confirmation-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
