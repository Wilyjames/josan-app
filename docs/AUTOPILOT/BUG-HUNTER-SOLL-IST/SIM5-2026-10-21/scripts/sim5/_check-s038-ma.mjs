// Lecture seule : verifier si S1-ma a joue S038 (M03 depose sa propre
// demande d'Urlaub) depuis la delegation du 22.10 14h30 — compte-rendu a
// l'utilisateur, aucune ecriture.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-chefin", { pfad: "/antr" });
  try {
    await navigieren(c.page, "/antr");
    await c.page.locator('[data-anker="antr"]').first().waitFor({ state: "attached", timeout: 20000 });
    const lignesCem = c.page.locator('[data-anker="teamleiter-antrag-urlaub"][data-typ="urlaub"]', { hasText: "Cem Muster" });
    const n = await lignesCem.count();
    console.log(`Lignes Urlaub pour Cem Muster : ${n}`);
    for (let i = 0; i < n; i++) {
      const texte = await lignesCem.nth(i).innerText().catch(() => null);
      console.log(`--- ligne ${i} ---`);
      console.log(texte);
    }
  } finally { await fermerCompte(c); await browser.close().catch(() => {}); }
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
