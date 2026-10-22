import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, schreibungenAbwarten, wiederholtPruefen } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/stamm" });
  const dir = dossierPreuve("S009-COMMUN");
  try {
    await navigieren(c.page, "/stamm");
    await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.liste"]').count().then((n) => n > 0) }), { timeoutMs: 40000, taktMs: 1500 });
    const noms = await c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]').evaluateAll((els) => els.map((e) => (e.textContent || "").trim()));
    r.clients = noms;
    const bouton = c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]', { hasText: /KUNDE-MUSTER/i }).first();
    r.trouve = await bouton.count();
    await bouton.scrollIntoViewIfNeeded().catch(() => {});
    await bouton.click({ timeout: 10000 });
    const attente = await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.fiche"]').count().then((n) => n > 0) }), { timeoutMs: 15000, taktMs: 500 });
    r.fiche_attente = attente;
    r.fiche_visible = attente.ok;
    if (attente.ok) {
      const fiche = c.page.locator('[data-anker="kunden.fiche"]').first();
      await fiche.scrollIntoViewIfNeeded().catch(() => {});
      await fiche.screenshot({ path: join(dir, "fiche-diag.png") }).catch(() => {});
      r.lnw_typ = await c.page.locator('[data-anker="kunden.typ"]').first().evaluate((el) => el.value || null).catch(() => null);
      r.titre = await fiche.locator("h4").first().innerText({ timeout: 3000 }).catch(() => null);
    } else {
      await c.page.screenshot({ path: join(dir, "page-diag-sans-fiche.png"), fullPage: false }).catch(() => {});
    }
    r.refus = await refusGelesen(c.page).catch(() => null);
  } catch (e) {
    r.erreur = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC", e.message); process.exit(1); });
