// Lecture seule : meme but que _check-verlauf-octobre-v2.mjs (chercher la
// cloture d'octobre dans le Verlauf, periode=alles, recherche texte
// "geschlossen" pour ne rien manquer sous la limite d'affichage), mais
// avec jusqu'a 4 tentatives de reload DANS LE MEME CONTEXTE (le bootstrap
// attend TOUTES ses requetes sans timeout propre -- une seule requete
// bloquee suffit a river l'ecran sur "WIRD GELADEN", meme a charge
// residuelle tres faible, 15h55-16h00 : cf. _check-saturation-app-state.mjs).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, waehlen } from "./aides.mjs";
import { join } from "node:path";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/verlauf" });
  try {
    const sec = c.page.locator('[data-anker="verlauf"]');
    let ok = false;
    let reussie = 0;
    for (let tentative = 1; tentative <= 4 && !ok; tentative++) {
      ok = await sec.first().waitFor({ state: "attached", timeout: 15000 }).then(() => true).catch(() => false);
      if (ok) { reussie = tentative; break; }
      console.log(`tentative ${tentative} : non charge, reload...`);
      await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    }
    if (!ok) { console.log("ECHEC apres 4 tentatives — ecran toujours bloque."); return; }
    console.log(`charge a la tentative ${reussie}`);
    const choixPeriode = await waehlen(c.page, "verlauf.filter-zeitraum", "alles", { timeoutMs: 8000 });
    console.log("choix periode 'alles':", JSON.stringify(choixPeriode));
    await c.page.locator('[data-anker="verlauf.suche"]').fill("geschlossen");
    await c.page.waitForTimeout(1200);
    const archiveBtn = c.page.getByRole("button", { name: /Archiv einblenden/ });
    if (await archiveBtn.count()) { await archiveBtn.click(); await c.page.waitForTimeout(800); }
    const dir = dossierPreuve("chap8-verlauf-bonus");
    await sec.screenshot({ path: join(dir, "verlauf-recherche-geschlossen-v3.png") }).catch(() => {});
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
