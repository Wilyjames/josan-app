// Lecture seule : état actuel des 5 fiches de la campagne sur /stamm.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { schirmAdresse, navigieren } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const c = await ouvrirCompte(browser, "p-rolle-verwaltung");
    const { pfad } = schirmAdresse("stamm", new Date().toISOString().slice(0, 10), { profil: "disposition" });
    await navigieren(c.page, pfad);
    await c.page.waitForTimeout(2500);
    const lignes = await c.page.evaluate(() => Array.from(document.querySelectorAll("tr[data-ma]")).map((tr) => {
      const tds = Array.from(tr.querySelectorAll("td"));
      const email = (tds[4] && tds[4].querySelector("input")) ? tds[4].querySelector("input").value : null;
      const konto = tds[7] ? tds[7].innerText.replace(/\s+/g, " ").trim() : null;
      return { nom: tr.getAttribute("data-ma"), email, konto };
    }));
    const cinq = lignes.filter((l) => ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel", "Neuer Mitarbeiter"].includes(l.nom));
    console.log(JSON.stringify({ total_lignes: lignes.length, campagne: cinq }, null, 2));
    await fermerCompte(c);
  } finally {
    await browser.close().catch(() => {});
  }
}
main();
