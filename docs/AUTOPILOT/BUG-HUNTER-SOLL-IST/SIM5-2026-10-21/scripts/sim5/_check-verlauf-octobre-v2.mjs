// Lecture seule, sous p-rolle-chefin : le premier essai (chap8-verlauf-bonus.mjs)
// filtrait par PERIODE (mois=2026-10) et lisait les lignes DANS LE DOM, mais
// la liste est limitee a 150 lignes affichees sur 10375 du mois (KPI "IM
// ARCHIV" lu sur la capture) : une cloture ancienne peut etre hors de cette
// fenetre. On filtre ICI par la RECHERCHE TEXTE ("geschlossen", qui matche
// `e.aktion` brut, src/lib/konsequenzen.js:208-212) et par PERIODE = "alles"
// (aucune borne de date) pour ne rien manquer, puis on relit CHAQUE ligne
// trouvee (elles sont forcement <150 puisque filtrees avant la limite).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/verlauf" });
  try {
    await navigieren(c.page, "/verlauf");
    const sec = c.page.locator('[data-anker="verlauf"]');
    await sec.first().waitFor({ state: "attached", timeout: 45000 });
    const choixPeriode = await waehlen(c.page, "verlauf.filter-zeitraum", "alles", { timeoutMs: 8000 });
    console.log("choix periode 'alles':", JSON.stringify(choixPeriode));
    await c.page.locator('[data-anker="verlauf.suche"]').fill("geschlossen");
    await c.page.waitForTimeout(1200);
    const archiveBtn = c.page.getByRole("button", { name: /Archiv einblenden/ });
    if (await archiveBtn.count()) { await archiveBtn.click(); await c.page.waitForTimeout(800); }
    const dir = dossierPreuve("chap8-verlauf-bonus");
    await sec.screenshot({ path: join(dir, "verlauf-recherche-geschlossen.png") }).catch(() => {});
    const lignes = c.page.locator('[data-anker="verlauf-zeile"]');
    const n = await lignes.count();
    console.log(`Lignes trouvees par la recherche "geschlossen" (toutes periodes) : ${n}`);
    for (let i = 0; i < n; i++) {
      console.log(`--- ligne ${i} ---`);
      console.log(await lignes.nth(i).innerText().catch(() => null));
    }
    if (n === 0) {
      const zahl = await c.page.locator('.vlf-zahl').innerText().catch(() => null);
      console.log("Compteur affiche :", zahl);
    }
  } finally { await fermerCompte(c); await browser.close().catch(() => {}); }
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
