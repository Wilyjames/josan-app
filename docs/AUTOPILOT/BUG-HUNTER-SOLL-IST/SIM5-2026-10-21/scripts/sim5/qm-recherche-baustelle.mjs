// SIM5-2026-10-21 · TRAIN QM (reprise) · verifie si une Baustelle KUNDE-MUSTER
// existe desormais sur le staging (A/B/C semees par S1-planung) avant de
// rejouer les instances S105-S111. N'ouvre que p-rolle-qm.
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
    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(800);
    const lignes = await c.page.locator('.plan-liste-zeile, [data-anker="postfach.zeile"], tbody tr').count().catch(() => 0);
    const texte = await c.page.locator("body").innerText();
    const build = await c.page.evaluate(() => {
      const el = document.querySelector('[data-build],[data-anker="build"]');
      return el ? el.textContent : (window.__BUILD__ || null);
    }).catch(() => null);
    const trouve = texte.includes("KUNDE-MUSTER") || texte.includes("Musterstadt");
    console.log(JSON.stringify({ trouve, lignes_comptees: lignes, build_servi_devine: build, extrait: texte.slice(0, 0) }, null, 2));
    // Essaye aussi un signal plus direct : compte des resultats affiches
    const resultatTxt = await c.page.locator('body').innerText();
    console.log("CONTIENT_KUNDE_MUSTER=", resultatTxt.includes("KUNDE-MUSTER"));
    console.log("CONTIENT_MUSTERSTADT=", resultatTxt.includes("Musterstadt"));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
