// SIM5-2026-10-21 · TRAIN QM (reprise) · explore l'etat reel des Baustellen
// A/B/C au Postfach, et note le build_servi, avant de rejouer S105-S111.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(500);

    const buildInfo = await c.page.evaluate(() => {
      const scripts = [...document.querySelectorAll('script[src]')].map(s => s.src).filter(s => s.includes('/assets/'));
      return scripts;
    });
    console.log("ASSETS:", JSON.stringify(buildInfo));

    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(800);

    const texte = await c.page.locator("body").innerText();
    // Extrait les lignes contenant Musterstadt ou SIM-A/B/C
    const lignes = texte.split("\n").filter(l => /Musterstadt|SIM-[ABC]|KUNDE-MUSTER/i.test(l));
    console.log("LIGNES_PERTINENTES:", JSON.stringify(lignes, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
