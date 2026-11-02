import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { wiederholtPruefen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  try {
    const c = await ouvrirCompte(browser, "p-rolle-projektmanager", { pfad: "/projekte" });
    await wiederholtPruefen(async () => {
      const n = await c.page.locator('[data-anker="projekte"]').count().catch(() => 0);
      return { ok: n > 0 };
    }, { timeoutMs: 30000, taktMs: 800 });
    const cartes = await c.page.locator('[data-anker="projekte.projekt"]').allInnerTexts();
    console.log("CARTES:", JSON.stringify(cartes.map((t) => t.replace(/\s+/g, " ").slice(0, 80))));
    // Cibler MA carte à moi : budget 720,00 € — pas le SIM-A préexistant.
    const carteA = c.page.locator('[data-anker="projekte.projekt"]', { hasText: /SIM-A.*720,00/ }).first();
    const presente = await carteA.count().then((n) => n > 0);
    console.log("SIM-A (720€) presente:", presente);
    if (presente) {
      await carteA.click();
      await wiederholtPruefen(async () => {
        const t = await c.page.locator('[data-anker="projekte.titel"]').innerText().catch(() => "");
        return { ok: t.trim() === "SIM-A" };
      }, { timeoutMs: 15000, taktMs: 500 });
      for (let essai = 0; essai < 10; essai++) {
        const n = await c.page.locator('[data-anker="projekte.soll"]').count();
        const texte = await c.page.locator('[data-anker="projekte.soll"]').innerText().catch((e) => "ERR:" + e.message);
        const labels = await c.page.locator('[data-anker="projekte.soll"] label').allInnerTexts();
        console.log(`essai ${essai} — count:${n} labels:${JSON.stringify(labels)} texte:${texte.replace(/\n+/g, " | ").slice(0, 300)}`);
        if (labels.length) break;
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
    await fermerCompte(c);
  } finally {
    await browser.close().catch(() => {});
  }
}
main().catch((e) => { console.error("DIAG ECHEC:", e.message); process.exit(1); });
