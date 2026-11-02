// ============================================================
//  SIM5-2026-10-21 · Lecture seule demandee par O1 (via la principale) :
//  localStorage v2:read_from et v2:planung:sync_fehler (SYNC_LOG_KEY,
//  planung.js:101-112), PLUS planungBackend() effectif. Pas de nouveau
//  geste d'ecriture -- la perte est deja reproduite deux fois
//  (03h17, 03h31/03h36) ; cette lecture seule complete les 3 lectures.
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
    const lecture = await c.page.evaluate(() => {
      let readFrom = null, syncFehler = null;
      try { readFrom = localStorage.getItem("v2:read_from"); } catch { readFrom = "ILLISIBLE"; }
      try { syncFehler = localStorage.getItem("v2:planung:sync_fehler"); } catch { syncFehler = "ILLISIBLE"; }
      return { readFrom, syncFehler };
    });
    console.log(JSON.stringify(lecture, null, 2));
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
