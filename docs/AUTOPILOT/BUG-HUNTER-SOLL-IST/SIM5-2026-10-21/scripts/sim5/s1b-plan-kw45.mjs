// S1B remesure — lit l'onglet Plan d'un compte M0x a la semaine KW45 (02-06.11.2026),
// la semaine FIN de la fixture, en avancant depuis la semaine courante par le bouton "›".
// Lecture seule.
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const AVANCES = Number(process.argv[3] || 2);

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(600); return { ok: true }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(800);
  }
  return { ok: false };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand: new Date().toISOString(), compte: COMPTE, avances: AVANCES };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("s1b-plan-kw45-" + COMPTE);
  try {
    r.nav = await cliquerOnglet(c.page, "ma-tab-plan");
    await c.page.waitForTimeout(800);
    r.semaine_depart = await c.page.locator(".macontent").first().innerText().then(t => (t.match(/KW\s*\d+[^\n]*/) || [null])[0]).catch(() => null);
    for (let i = 0; i < AVANCES; i++) {
      const suivant = c.page.locator(".macontent").first().getByText("›", { exact: true });
      if (await suivant.count().then(n => n > 0).catch(() => false)) {
        await suivant.first().click().catch(() => {});
      } else {
        // repli : chercher un bouton flechant vers la droite
        await c.page.locator(".macontent button", { hasText: "›" }).first().click().catch(() => {});
      }
      await c.page.waitForTimeout(900);
    }
    r.semaine_arrivee = await c.page.locator(".macontent").first().innerText().then(t => (t.match(/KW\s*\d+[^\n]*/) || [null])[0]).catch(() => null);
    r.corps_texte = await c.page.locator(".macontent").first().innerText().then(t => t.slice(0, 3000)).catch(e => `erreur: ${e.message}`);
    await c.page.locator(".macontent").first().screenshot({ path: join(dir, "plan-kw45.png") }).catch(() => {});
    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }
  const dirJ = dossierPreuve("s1b-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `plan-kw45-${COMPTE}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
