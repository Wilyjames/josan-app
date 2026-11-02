// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · RECONNAISSANCE (lecture seule).
//  Compte : p-rolle-material. Objectif : build_servi, inventaire reel,
//  etat actuel des blocs A/B/C (Woche), contenu de l'onglet Lager-Abgleich.
//  AUCUNE ECRITURE.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  try {
    R.build_servi = await lireBuild(c.page);
    R.navigation = await navigieren(c.page, "/material");

    // --- Bestand & Radar : inventaire reel (noms, unites) ---
    await c.page.locator('[data-anker="mat-volet-bestand"]').click();
    await c.page.waitForTimeout(1200);
    const lignes = c.page.locator('[data-anker="mat.inventar"] table tbody tr');
    const n = await lignes.count();
    R.inventaire = [];
    for (let i = 0; i < n; i++) {
      const cols = await lignes.nth(i).locator("td").allInnerTexts();
      R.inventaire.push(cols.map((s) => s.replace(/\s+/g, " ").trim()));
    }
    const dir = dossierPreuve("chap14-recon");
    await c.page.locator('[data-anker="mat.inventar"]').screenshot({ path: join(dir, "inventaire.png") }).catch(() => {});

    // --- Woche (bearbeiten) : blocs Baustellen actuels ---
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1200);
    const blocs = c.page.locator('[data-anker="mat.baustelle"]');
    const nb = await blocs.count();
    R.baustellen_blocs = [];
    for (let i = 0; i < nb; i++) {
      const titre = await blocs.nth(i).locator(".sec-h, summary, h2, h3").first().innerText().catch(() => null);
      const positions = await blocs.nth(i).locator('[data-anker="mat.position"]').count();
      R.baustellen_blocs.push({ index: i, titre, positions });
    }
    await c.page.screenshot({ path: join(dir, "woche-vue-ensemble.png"), fullPage: true }).catch(() => {});

    // --- Lager-Abgleich : contenu actuel ---
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    R.abgleich = {
      present: await c.page.locator('[data-anker="mat.abgleich"]').count(),
      articles_planifies: await c.page.locator('[data-anker="mat.abgleich.zeile"]').count(),
      sans_article: await c.page.locator('[data-anker="mat.abgleich.ohne-artikel"] .kf-item').count(),
      groupes_a_unifier: await c.page.locator('[data-anker="mat.abgleich.namensgruppe"]').count(),
    };
    await c.page.screenshot({ path: join(dir, "lager-abgleich-avant.png"), fullPage: true }).catch(() => {});

    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-recon");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-recon-abc : ECHEC FATAL", e); process.exit(2); });
