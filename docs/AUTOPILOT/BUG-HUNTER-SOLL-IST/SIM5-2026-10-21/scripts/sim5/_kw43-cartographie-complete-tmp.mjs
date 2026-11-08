// ============================================================
//  SIM5-2026-10-21 · Verification diagnostique (lecture seule) : la
//  cartographie KW43 du geste precedent (05h03) a rendu cartographie_fr
//  VIDE -- avant d'affirmer "aucun Fr actif", je verifie que ce n'est
//  pas un artefact de mon propre script (nombre de lignes, jours reels
//  vus par ligne).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, wiederholtPruefen, hausInDerSeite, waehlen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const dir = dossierPreuve("KW43-CARTOGRAPHIE");
  const out = { quand_debut: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-einsatzleiter", { pfad: "/plan" });
  try {
    await wiederholtPruefen(async () => { const h = await c.page.evaluate(hausInDerSeite); return { ok: h.haus }; }, { timeoutMs: 90000, taktMs: 500 });
    await waehlen(c.page, ".wp", ["KW", "43"], { timeoutMs: 8000 });
    await c.page.waitForTimeout(800);
    const lignes = await c.page.evaluate(() => Array.from(document.querySelectorAll('[data-anker="wochenplan.zeile"]'))
      .map((z, i) => ({ i, nom: (z.querySelector(".wm-zl-name")?.textContent || "").trim() })));
    out.n_lignes = lignes.length;
    out.detail = [];
    for (const l of lignes) {
      await c.page.locator('[data-anker="wochenplan.zeile"]').nth(l.i).click();
      const ouvert = await wiederholtPruefen(async () => ({ ok: (await c.page.locator("#k2-detail").count()) > 0 }), { timeoutMs: 8000, taktMs: 300 });
      if (!ouvert.ok) { out.detail.push({ i: l.i, nom: l.nom, erreur: "pas d'ouverture" }); continue; }
      const jours = await c.page.locator("#k2-detail .k2-days .daychip.on").allTextContents().catch(() => []);
      out.detail.push({ i: l.i, nom: l.nom, jours });
      await c.page.locator("#k2-detail .k2-close").first().click({ timeout: 5000 }).catch(() => {});
      await c.page.waitForTimeout(150);
    }
    out.jours_distincts_vus = [...new Set(out.detail.flatMap((d) => d.jours || []))];
    console.log(JSON.stringify(out, null, 2));
  } catch (e) {
    out.erreur_fatale = e.message;
    console.log(JSON.stringify(out, null, 2));
  } finally {
    await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `kw43-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(out, null, 2) + "\n");
}
main().catch((e) => { console.error("ECHEC", e); process.exit(2); });
