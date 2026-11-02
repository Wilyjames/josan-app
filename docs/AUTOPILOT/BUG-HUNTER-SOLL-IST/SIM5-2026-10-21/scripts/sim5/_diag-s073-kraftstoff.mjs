// ============================================================
//  DIAGNOSTIC (non verse au kapitel) — SIM5-2026-10-21, S1-MA, 22.10.
//  Verifie en direct, sous p-sim5-m01, l'etape 1 (Schicht) du Stepper
//  Kraftstoff (Antrage -> Kraftstoff -> + Neue Anfrage) : la liste des
//  Schichten proposees est-elle vide, comme le Plan (chap4-s021.mjs,
//  0 Einsatz) le laisse attendre ? Lecture seule, aucun envoi.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const spaeter = page.getByRole("button", { name: /Später einrichten/ });
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(400); return true; } catch (e) {}
    }
    if (await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); await page.waitForTimeout(300); continue; }
    await page.waitForTimeout(taktMs);
  }
  return false;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-sim5-m01", { pfad: "/" });
  const dir = dossierPreuve("_diag-s073-kraftstoff");
  try {
    const okAntr = await cliquerOnglet(c.page, "ma-tab-antr");
    console.log("onglet Antrage:", okAntr);
    await c.page.waitForTimeout(500);
    const btnKf = c.page.locator('[data-anker="ma-antrag-kraftstoff"]');
    await btnKf.first().click({ timeout: 10000 });
    await c.page.waitForTimeout(500);
    const btnNeu = c.page.locator('[data-anker="kraftstoff.neue-anfrage"]');
    await btnNeu.first().click({ timeout: 10000 });
    await c.page.waitForTimeout(800);
    // Attendre la fin du chargement des Schichten (requete serveur) avant de
    // lire : "Schichten werden geladen ..." n'est pas encore une reponse.
    const debutAttente = Date.now();
    while (Date.now() - debutAttente < 20000) {
      const chargeEncore = await c.page.getByText(/Schichten werden geladen/).count().catch(() => 0);
      if (!chargeEncore) break;
      await c.page.waitForTimeout(500);
    }
    const corps = await c.page.locator("body").innerText().catch((e) => `erreur: ${e.message}`);
    console.log("=== CORPS ECRAN ETAPE 1 ===");
    console.log(corps.slice(0, 2500));
    await c.page.screenshot({ path: dir + "/etape1-schicht.png", fullPage: true }).catch(() => {});
    const motifs = await c.page.locator('[data-anker^="kraftstoff.motiv-"]').allTextContents().catch(() => []);
    console.log("motifs hors planning disponibles:", motifs);
    const schichtCards = await c.page.locator(".kfs-schicht").count().catch(() => -1);
    console.log("nombre de cartes .kfs-schicht:", schichtCards);
    const videMsg = await c.page.getByText(/Keine anstehende Schicht gefunden/).count().catch(() => 0);
    console.log("message 'Keine anstehende Schicht gefunden' present:", videMsg > 0);
  } catch (e) { console.error("ERREUR:", e.message); }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }
}
main();
