// ============================================================
//  SIM5-2026-10-21 · train Fahrgemeinschaft · REPRISE S064 sur la date reelle
//  de la fixture (2026-11-02, Musterstadt A). Lecture puis, si le Baustelle
//  de la fixture est selectionnable, UNE analyse (bouton fg.analyse) est
//  tentee — c'est une lecture/simulation, pas une ecriture confirmee.
// ============================================================
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, nouveauGeste } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite, wiederholtPruefen } from "./aides.mjs";

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  nouveauGeste("fg:s064-reprise");
  const out = {};
  try {
    const c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
    try {
      await wiederholtPruefen(async () => {
        const h = await c.page.evaluate(hausInDerSeite).catch(() => ({}));
        return { ok: !!h.haus, ...h };
      }, { timeoutMs: 90000, taktMs: 1000 });
      const attenteContenu = await wiederholtPruefen(async () => {
        const t = await c.page.evaluate(() => { const m = document.querySelector("main.main"); return m ? m.innerText : ""; }).catch(() => "");
        return { ok: /VORSCHL/.test(t) && !/Wird geladen/.test(t), longueur: t.length };
      }, { timeoutMs: 60000, taktMs: 2000 });
      out.attente_contenu = attenteContenu;

      // Date -> 2026-11-02 (Musterstadt A, TRIP-A de la fixture)
      const dateInput = c.page.locator('input[type="date"]').first();
      out.date_input_present = await dateInput.count();
      if (out.date_input_present) {
        await dateInput.fill("2026-11-02");
        await dateInput.dispatchEvent("change").catch(() => {});
        await c.page.waitForTimeout(1500);
      }
      out.date_affichee = await c.page.evaluate(() => document.querySelector('input[type="date"]')?.value);

      const baustelleBtn = c.page.locator('[data-anker="fg.baustelle-wahl"] .jw-knopf, [data-anker="fg.baustelle-wahl"]').first();
      out.baustelle_wahl_present = await baustelleBtn.count();
      if (out.baustelle_wahl_present) {
        await baustelleBtn.click().catch(() => {});
        await c.page.waitForTimeout(600);
        out.baustelle_options = await c.page.evaluate(() => {
          const feuilles = Array.from(document.querySelectorAll('[data-anker="fg.baustelle-wahl.blatt"] [role="option"], [data-anker="fg.baustelle-wahl.blatt"] li, [data-anker="fg.baustelle-wahl.blatt"] button'));
          if (feuilles.length) return feuilles.map((e) => e.innerText.trim()).filter(Boolean);
          const toutesFeuilles = Array.from(document.querySelectorAll('[class*="jw-blatt"]'));
          return toutesFeuilles.map((f) => f.innerText.trim()).filter(Boolean);
        });
        const optionA = c.page.locator('.jw-blatt button.jw-zeile', { hasText: "Musterstadt A" }).first();
        out.musterstadt_a_selectionnable = await optionA.count();
        if (out.musterstadt_a_selectionnable) {
          await optionA.click().catch(() => {});
          await c.page.waitForTimeout(800);
          out.baustelle_choisie_texte = await baustelleBtn.innerText().catch(() => null);
          const analyseBtn = c.page.locator('[data-anker="fg.analyse"]').first();
          out.analyse_bouton_actif = await analyseBtn.isEnabled().catch(() => null);
        } else {
          await c.page.keyboard.press("Escape").catch(() => {});
        }
      }
      await c.page.locator('[data-anker="fg.vorschlaege"]').screenshot({ path: join(dossierPreuve("S064"), "vorschlaege-kw45-2026-11-02.png") }).catch((e) => { out.capture_erreur = e.message; });
      out.texte_vorschlaege = await c.page.locator('[data-anker="fg.vorschlaege"]').innerText().catch(() => null);
    } finally {
      await fermerCompte(c);
    }
  } catch (e) {
    out.erreur = e.message;
  } finally {
    await browser.close().catch(() => {});
  }
  writeFileSync(join(dossierPreuve("S064"), "s064-reprise-resultat.json"), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error("fg-s064-reprise.mjs :", e.message); process.exit(2); });
