// Exploration 3 : ouvrir la fiche "Ausgeben / Zurücknehmen" d'un article
// existant pour lire les Baustellen proposées et les Mitarbeiter proposés,
// sans rien écrire (Abbrechen à la fin).
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    await c.page.locator('[data-anker="mat-volet-bestand"]').click().catch(() => {});
    await c.page.waitForTimeout(1000);
    // "VT2609 Warnmittel" a du stock (verfügbar 20) : ouvrir son Ausgabe.
    const ligne = c.page.locator('[data-anker="mat.inventar"] table tbody tr', { hasText: "VT2609 Warnmittel" }).first();
    await ligne.scrollIntoViewIfNeeded();
    await ligne.screenshot({ path: join(dossierPreuve("chap14-explore"), "ligne-warnmittel.png") }).catch(() => {});
    // Pas de bouton Ausgeben direct dans ce tableau (c'est dans QR-Verfolgung/Artikel) :
    // on regarde l'onglet "QR-Verfolgung".
    await c.page.getByRole("button", { name: /QR-Verfolgung/ }).click().catch(() => {});
    await c.page.waitForTimeout(1500);
    const dir = dossierPreuve("chap14-explore");
    await c.page.screenshot({ path: join(dir, "qr-verfolgung-ecran.png") }).catch(() => {});
    r.tabs = await c.page.locator('.seg2 button, button').evaluateAll((els) => els.map((e) => e.textContent.trim()).filter(Boolean).slice(0, 40));
    // chercher l'onglet "Artikel" du sous-menu
    const artikelTab = c.page.locator('button', { hasText: /^📦 Artikel$/ });
    r.artikel_tab_count = await artikelTab.count();
    if (await artikelTab.count()) {
      await artikelTab.first().click();
      await c.page.waitForTimeout(1200);
      await c.page.screenshot({ path: join(dir, "qr-artikel-grille.png") }).catch(() => {});
      const carte = c.page.locator('.mat-qr-karte', { hasText: "VT2609 Warnmittel" }).first();
      r.carte_trouvee = await carte.count();
      if (await carte.count()) {
        await carte.locator('[data-anker="material-ausgeben-direkt"]').click();
        await c.page.waitForTimeout(800);
        await c.page.screenshot({ path: join(dir, "aktion-sheet-ouvert.png") }).catch(() => {});
        await c.page.getByRole("button", { name: /Materialausgabe starten/ }).click();
        await c.page.waitForTimeout(600);
        await c.page.screenshot({ path: join(dir, "aktion-sheet-ausgabe.png") }).catch(() => {});
        // Lire les Baustellen offertes (JosanWahl -> clic bouton -> options)
        const labels = await c.page.locator('.mat-aktion-sheet .fp-form .lbl').evaluateAll((els) => els.map((e) => e.firstChild ? e.firstChild.textContent.trim() : e.textContent.trim()));
        r.labels_formulaire = labels;
        const baustelleBouton = c.page.locator('.mat-aktion-sheet .fp-form label', { hasText: "Baustelle" }).first().locator('.jw-knopf');
        r.baustelle_bouton_count = await baustelleBouton.count();
        if (await baustelleBouton.count()) {
          await baustelleBouton.click();
          await c.page.waitForTimeout(500);
          const optionen = await c.page.locator('[role="listbox"] [role="option"]').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, " ").trim()));
          r.baustellen_options = optionen;
          await c.page.screenshot({ path: join(dir, "baustelle-liste-ouverte.png") }).catch(() => {});
          await baustelleBouton.click(); // referme
        }
        await c.page.getByRole("button", { name: /Abbrechen/ }).first().click().catch(() => {});
      }
    }
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  const dir = dossierPreuve("chap14-explore");
  const pfad = join(dir, `EXPLORE3-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
