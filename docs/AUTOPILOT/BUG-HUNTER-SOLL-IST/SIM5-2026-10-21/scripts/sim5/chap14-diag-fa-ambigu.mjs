// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · DIAGNOSTIC — deux anomalies vues a
//  l'ecran lors du semis A/B/C (chap14-semis-abc.mjs) :
//   (1) la ligne C/« FA » (nom ambigu, menge 2) semble absente apres reload
//       (Baustelle C ne porte qu'1 position, pas 2) ;
//   (2) Lager-Abgleich/MATERIALNAMEN VEREINHEITLICHEN affiche un groupe
//       « FA Normal -> FA Normal » (von et ziel identiques en apparence).
//  AUCUNE ECRITURE sauf : reposer PROPREMENT la ligne « FA » (seule, avec
//  attente longue) pour trancher si (1) etait une course d'edition rapide.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function selectionnerSemaine(page, kwTexte) {
  const wrapper = page.locator(".wp");
  await wrapper.locator(".jw-knopf").first().click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: kwTexte }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  await opt.click();
  await page.waitForTimeout(400);
}

async function blocBaustelle(page, titre) {
  return page.locator('[data-anker="mat.baustelle"]', { hasText: titre }).first();
}

async function poserTag(page, cellLocator, dayIndexText) {
  await cellLocator.locator(".jw-knopf").first().click();
  await page.waitForTimeout(200);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: dayIndexText }).first();
  await opt.waitFor({ state: "visible", timeout: 4000 });
  await opt.click();
  await page.waitForTimeout(150);
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString() };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    R.build_servi = await lireBuild(c.page);
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, "KW 45");

    // --- (1) Etat exact, PAR VALEUR D'INPUT (pas innerText), de Baustelle C ---
    const blocC = await blocBaustelle(c.page, "Musterstadt C - évolution de commande");
    const lignesC = blocC.locator('[data-anker="mat.position"]');
    const nC = await lignesC.count();
    R.baustelle_C_avant_ajout = { positions: nC, valeurs: [] };
    for (let i = 0; i < nC; i++) {
      const tr = lignesC.nth(i);
      const tagVal = await tr.locator("td").nth(0).locator("select, .jw-knopf").first().innerText().catch(() => null);
      const nameVal = await tr.locator("td").nth(1).locator("input").inputValue().catch(() => null);
      const mengeVal = await tr.locator("td").nth(2).locator("input").inputValue().catch(() => null);
      R.baustelle_C_avant_ajout.valeurs.push({ tag: tagVal, name: nameVal, menge: mengeVal });
    }
    const dir = dossierPreuve("chap14-diag-fa-ambigu");
    await blocC.screenshot({ path: join(dir, "baustelle-c-avant-ajout.png") }).catch(() => {});

    // --- Ajout PROPRE, SEUL, de la ligne « FA » (2), avec attente longue ---
    await blocC.locator('[data-anker="mat.position-neu"]').click();
    await c.page.waitForTimeout(800);
    const derniereC = lignesC.last();
    await poserTag(c.page, derniereC.locator("td").nth(0), "Mo");
    await derniereC.locator("td").nth(1).locator("input").fill("FA");
    await c.page.waitForTimeout(500);
    await derniereC.locator("td").nth(2).locator("input").fill("2");
    await c.page.waitForTimeout(500);
    // Perdre le focus (blur) pour forcer la validation/sauvegarde du dernier champ.
    await c.page.locator("body").click({ position: { x: 5, y: 5 } }).catch(() => {});
    await c.page.waitForTimeout(3000); // attente LONGUE, volontairement, pour écarter une course de debounce.
    await blocC.screenshot({ path: join(dir, "baustelle-c-apres-ajout-fa.png") }).catch(() => {});
    R.baustelle_C_apres_ajout_avant_reload = await lignesC.count();

    await c.page.reload({ waitUntil: "domcontentloaded" });
    await navigieren(c.page, "/material");
    await c.page.locator('[data-anker="mat-volet-woche"]').click();
    await c.page.waitForTimeout(1000);
    await selectionnerSemaine(c.page, "KW 45");
    const blocC2 = await blocBaustelle(c.page, "Musterstadt C - évolution de commande");
    const lignesC2 = blocC2.locator('[data-anker="mat.position"]');
    const nC2 = await lignesC2.count();
    R.baustelle_C_apres_reload = { positions: nC2, valeurs: [] };
    for (let i = 0; i < nC2; i++) {
      const tr = lignesC2.nth(i);
      const nameVal = await tr.locator("td").nth(1).locator("input").inputValue().catch(() => null);
      const mengeVal = await tr.locator("td").nth(2).locator("input").inputValue().catch(() => null);
      R.baustelle_C_apres_reload.valeurs.push({ name: nameVal, menge: mengeVal });
    }
    await blocC2.screenshot({ path: join(dir, "baustelle-c-apres-reload.png") }).catch(() => {});

    // --- (2) Lager-Abgleich : lire les octets EXACTS de von/ziel du groupe ambigu ---
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    const groupes = c.page.locator('[data-anker="mat.abgleich.namensgruppe"]');
    const ng = await groupes.count();
    R.abgleich_groupes_detail = [];
    for (let i = 0; i < ng; i++) {
      const titre = groupes.nth(i).locator(".kf-item-t").first();
      const texteBrut = await titre.evaluate((el) => JSON.stringify(el.textContent));
      R.abgleich_groupes_detail.push({ index: i, texte_json: texteBrut });
    }
    const sansArticle = c.page.locator('[data-anker="mat.abgleich.ohne-artikel"] .kf-item');
    const ns = await sansArticle.count();
    R.abgleich_sans_article_detail = [];
    for (let i = 0; i < ns; i++) {
      R.abgleich_sans_article_detail.push(await sansArticle.nth(i).innerText());
    }
    await c.page.locator('[data-anker="mat.abgleich.namen"]').screenshot({ path: join(dir, "unification-detail.png") }).catch(() => {});
    await c.page.locator('[data-anker="mat.abgleich.ohne-artikel"]').screenshot({ path: join(dir, "sans-article-detail.png") }).catch(() => {});

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-diag-fa-ambigu");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-diag-fa-ambigu : ECHEC FATAL", e); process.exit(2); });
