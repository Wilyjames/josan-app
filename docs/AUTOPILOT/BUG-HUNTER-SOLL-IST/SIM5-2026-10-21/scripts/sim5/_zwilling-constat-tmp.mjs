// ============================================================
//  SIM5-2026-10-21 · CONSTAT LECTURE SEULE — le "Zwilling" (mode
//  simulation, App.jsx l.11858-11947) est-il actuellement ACTIF sur le
//  compte partage p-rolle-einsatzleiter ? Si oui, c'est l'explication la
//  plus probable du geste 03h13-03h17 (ecriture locale acceptee, requete
//  app_state 200, mais valeur absente apres rechargement complet) : en
//  mode Zwilling, setP() (App.jsx l.9687-9710) empile une action simulee
//  au lieu d'ecrire pour de vrai, tant que "Übernehmen" n'a pas ete
//  cliqué.
// ============================================================
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    await waehlen(c.page, ".wp", ["KW", "45"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    const zwillingOff = await c.page.locator('[data-anker="planung.zwilling"]').count();
    const zwillingOn = await c.page.locator('[data-anker="planung.zwilling-an"]').count();
    const texteZwilling = await c.page.locator('[data-anker="planung.zwilling"], [data-anker="planung.zwilling-an"]').first().innerText().catch(() => null);
    console.log(JSON.stringify({ zwillingOff, zwillingOn, texteZwilling }, null, 2));
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
