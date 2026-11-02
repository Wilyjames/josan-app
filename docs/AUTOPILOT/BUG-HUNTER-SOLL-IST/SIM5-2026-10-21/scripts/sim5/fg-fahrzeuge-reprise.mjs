import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, wiederholtPruefen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("fg:fahrzeuge-reprise");
  const out = {};
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
    try {
      await wiederholtPruefen(async () => {
        const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
        return { ok: !!h.haus, ...h };
      }, { timeoutMs: 90000, taktMs: 1000 });
      await wiederholtPruefen(async () => {
        const t = await c.page.evaluate(() => { const m = document.querySelector("main.main"); return m ? m.innerText : ""; }).catch(() => "");
        return { ok: /VORSCHL/.test(t) && !/Wird geladen/.test(t) };
      }, { timeoutMs: 60000, taktMs: 2000 });

      await c.page.locator('[data-anker="fg.reiter-fahrten"]').click();
      await c.page.waitForTimeout(500);

      async function fahrzeugOptionsUnefois() {
        const label = c.page.locator("label", { hasText: "Fahrzeug" }).filter({ has: c.page.locator(".jw-knopf") }).first();
        const n = await label.count();
        if (!n) return { trouve: false };
        const knopf = label.locator(".jw-knopf").first();
        await knopf.click();
        await c.page.waitForTimeout(250);
        const options = await c.page.locator(".jw-blatt.jw-schwebt, .jw-blatt").first().locator("button.jw-zeile").evaluateAll(
          (els) => els.map((e) => ({ texte: e.querySelector(".jw-zeile-t")?.textContent?.trim(), gesperre: e.disabled })));
        await c.page.keyboard.press("Escape").catch(() => {});
        return { trouve: true, options };
      }

      const attente = await wiederholtPruefen(async () => {
        const r = await fahrzeugOptionsUnefois();
        return { ok: r.trouve && r.options.length > 2, ...r };
      }, { timeoutMs: 45000, taktMs: 2500 });
      out.attente_vehicules = attente;
    } finally {
      await fermerCompte(c);
    }
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("S065"), "vehicules-reprise-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}
main().catch((e) => { console.error(e.message); process.exit(2); });
