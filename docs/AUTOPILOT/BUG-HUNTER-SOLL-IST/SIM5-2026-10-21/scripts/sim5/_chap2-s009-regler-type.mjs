import { chromium } from "@playwright/test";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, schreibungenAbwarten, wiederholtPruefen } from "./aides.mjs";
import { navigieren, refusGelesen, waehlen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-master", { pfad: "/stamm" });
  const dir = dossierPreuve("S009-COMMUN");
  try {
    await navigieren(c.page, "/stamm");
    await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.liste"]').count().then((n) => n > 0) }), { timeoutMs: 40000, taktMs: 1500 });
    const bouton = c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]', { hasText: /KUNDE-MUSTER/i }).first();
    await bouton.scrollIntoViewIfNeeded().catch(() => {});
    await bouton.click({ timeout: 10000 });
    await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.fiche"]').count().then((n) => n > 0) }), { timeoutMs: 15000, taktMs: 500 });

    r.lnw_typ_avant = await c.page.locator('[data-anker="kunden.typ"]').first().evaluate((el) => ((el.querySelector(".jw-wert") || el).textContent || "").replace(/\s+/g, " ").trim()).catch(() => null);
    const choix = await waehlen(c.page, "kunden.typ", "FWD", { timeoutMs: 10000 });
    r.choix_fwd = choix;
    const ecr = await schreibungenAbwarten(c.page, { timeoutMs: 20000 });
    r.ecriture_retombee = ecr;
    await c.page.waitForTimeout(1500);
    r.refus_apres_select = await refusGelesen(c.page).catch(() => null);

    // Périodicité : laissée vide intentionnellement, juste relue + provenance affichée
    r.periodizitaet = await c.page.locator('[data-anker="kunden.periode"]').first().evaluate((el) => ((el.querySelector(".jw-wert") || el).textContent || "").replace(/\s+/g, " ").trim()).catch(() => null);
    r.periode_texte = await c.page.locator('.kst-quelle').first().innerText({ timeout: 4000 }).catch(() => null);

    // Rollencodes, relevé seul
    const codes = await c.page.locator('[data-anker="kunden.codes"] tbody tr').evaluateAll((trs) => trs.map((tr) => {
      const cells = tr.querySelectorAll("td");
      return { fonction: (cells[0]?.textContent || "").replace(/\s+/g, " ").trim(), code: (cells[1]?.textContent || "").replace(/\s+/g, " ").trim() };
    })).catch(() => []);
    r.rollencodes = codes;

    const fiche = c.page.locator('[data-anker="kunden.fiche"]').first();
    await fiche.scrollIntoViewIfNeeded().catch(() => {});
    await fiche.screenshot({ path: join(dir, "fiche-apres-type-fwd.png") }).catch(() => {});

    // Relecture après rechargement
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.liste"]').count().then((n) => n > 0) }), { timeoutMs: 60000, taktMs: 1500 });
    await navigieren(c.page, "/stamm");
    await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.liste"]').count().then((n) => n > 0) }), { timeoutMs: 40000, taktMs: 1500 });
    const bouton2 = c.page.locator('[data-anker="kunden.liste"] [data-anker="kunden.waehlen"]', { hasText: /KUNDE-MUSTER/i }).first();
    await bouton2.scrollIntoViewIfNeeded().catch(() => {});
    await bouton2.click({ timeout: 10000 });
    await wiederholtPruefen(async () => ({ ok: await c.page.locator('[data-anker="kunden.fiche"]').count().then((n) => n > 0) }), { timeoutMs: 15000, taktMs: 500 });
    r.lnw_typ_persiste = await c.page.locator('[data-anker="kunden.typ"]').first().evaluate((el) => ((el.querySelector(".jw-wert") || el).textContent || "").replace(/\s+/g, " ").trim()).catch(() => null);
    await c.page.locator('[data-anker="kunden.fiche"]').first().screenshot({ path: join(dir, "fiche-persistee.png") }).catch(() => {});
  } catch (e) {
    r.erreur = e.message;
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC", e.message); process.exit(1); });
