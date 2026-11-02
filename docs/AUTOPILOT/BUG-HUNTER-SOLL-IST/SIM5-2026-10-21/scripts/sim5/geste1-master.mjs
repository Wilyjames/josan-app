// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 1 · PREMIER GESTE — ouvre p-rolle-master sur
//  le staging en ligne, capture l'en-tête et note le build servi.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, STAGING, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let sortie = 0;
  try {
    const c = await ouvrirCompte(browser, "p-rolle-master");
    await c.page.waitForLoadState("domcontentloaded").catch(() => {});
    await c.page.waitForTimeout(1500);
    const build = await c.page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
      const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
      return { idx, titre: document.title, pfad: location.pathname };
    }).catch((e) => ({ erreur: e.message }));
    const dir = dossierPreuve("kapitel-01-geste1-master");
    await c.page.screenshot({ path: `${dir}/en-tete.png`, clip: { x: 0, y: 0, width: 375, height: 160 } }).catch(() => {});
    const texte = await c.page.evaluate(() => (document.querySelector("nav.side-nav, .maapp, nav.tabbar, body") || document.body).innerText.slice(0, 400)).catch(() => "");
    console.log(JSON.stringify({ staging: STAGING, build, texte: texte.replace(/\s+/g, " ").trim().slice(0, 300) }, null, 2));
    await fermerCompte(c);
  } catch (e) {
    console.error("ECHEC :", e.message);
    sortie = 1;
  } finally {
    await browser.close().catch(() => {});
  }
  process.exit(sortie);
}
main();
