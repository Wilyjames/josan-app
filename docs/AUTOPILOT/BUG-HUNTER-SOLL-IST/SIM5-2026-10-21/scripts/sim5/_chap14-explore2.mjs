// Exploration 2 : dump complet de l'inventaire + baustellen actives + mitarbeiter,
// pour choisir un article candidat sans rien écrire.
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
    await c.page.waitForTimeout(1200);
    r.inventaire = await c.page.locator('[data-anker="mat.inventar"] table tbody tr').evaluateAll((rows) => rows.map((tr) => {
      const tds = Array.from(tr.querySelectorAll("td"));
      return tds.map((td) => td.innerText.replace(/\s+/g, " ").trim());
    }));
    // Ouvrir "Ausgeben / Zurücknehmen" du premier article pour voir les Baustellen proposées.
    const premier = c.page.locator('[data-anker="mat.inventar"] table tbody tr').first();
    r.premiere_ligne = await premier.innerText().catch(() => null);
  } catch (e) { r.erreur = e.message; }
  finally { await fermerCompte(c).catch(() => {}); }
  await browser.close().catch(() => {});
  const dir = dossierPreuve("chap14-explore");
  const pfad = join(dir, `EXPLORE2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
