// ============================================================
//  TRAIN LN · STATISTIK — verification du 0 EINSAETZE d'octobre 2026 sur
//  Monat & Statistik (p-rolle-statistiker), en confrontant au mode
//  "Gesamt" (toutes les semaines chargees) et en listant les mois
//  disponibles dans la barre.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, hausInDerSeite } from "./aides.mjs";

async function attendreMaison(page) {
  const deadline = Date.now() + 90000;
  let h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  while (!h.haus && !h.profilwahl && !h.formular && Date.now() < deadline) {
    await page.waitForTimeout(500);
    h = await page.evaluate(hausInDerSeite).catch(() => ({}));
  }
  return h;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = {};
  const c = await ouvrirCompte(browser, "p-rolle-statistiker", { pfad: "/" });
  const dir = dossierPreuve("STATISTIK-monat-gesamt");
  try {
    r.maison = await attendreMaison(c.page);
    await c.page.waitForTimeout(1500);
    const lien = c.page.locator("nav a, nav button, aside a, aside button", { hasText: "Monat & Statistik" }).first();
    await lien.click();
    await c.page.waitForTimeout(2000);

    r.mois_affiche_defaut = await c.page.locator(".mp-l").first().innerText({ timeout: 3000 }).catch(() => null);
    r.kpis_octobre = await c.page.locator(".kpis.big").innerText({ timeout: 3000 }).catch(() => null);
    await c.page.screenshot({ path: join(dir, "octobre.png"), fullPage: true }).catch(() => {});

    // Essayer de reculer le mois (‹) pour voir si la barre porte d'autres mois.
    const precedent = c.page.locator(".mp button").first();
    r.bouton_precedent_actif = await precedent.isEnabled().catch(() => null);

    // Basculer sur "Gesamt" (tout charge).
    const gesamt = c.page.locator("button", { hasText: "Gesamt" }).first();
    await gesamt.click();
    await c.page.waitForTimeout(2000);
    r.kpis_gesamt = await c.page.locator(".kpis.big").innerText({ timeout: 3000 }).catch(() => null);
    r.top_baustellen_gesamt = await c.page.locator("section", { hasText: "TOP BAUSTELLEN" }).innerText({ timeout: 3000 }).catch(() => null);
    await c.page.screenshot({ path: join(dir, "gesamt.png"), fullPage: true }).catch(() => {});
  } catch (e) { r.erreur = e.message; r.stack = e.stack; }
  finally { await fermerCompte(c).catch(() => {}); await browser.close().catch(() => {}); }
  const pfad = join(dossierPreuve("STATISTIK-monat-gesamt"), `releve-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
