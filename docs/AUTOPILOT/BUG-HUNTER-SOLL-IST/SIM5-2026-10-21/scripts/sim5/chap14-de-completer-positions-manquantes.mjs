// ============================================================
//  SIM5-2026-10-21 · TRAIN MATERIAL · Complète les 2 positions D/E
//  manquantes (Di GMSR 5 sur D, Do SH2 Scheibe 4 sur E), chacune posée
//  APRÈS un rechargement complet dédié (pour écarter une staleness DOM
//  du premier ajout dans la même page comme cause du candidat observé :
//  dans chap14-semis-def.mjs, la 2e position ajoutée au même bloc dans
//  la même page n'avait pas persisté, sur D ET sur E).
//
//  Écriture : Baustelle/article uniquement, aucun sujet nommé.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const BUILD_ATTENDU = "index-6_SYAMZ3.js";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function attendreChargement(page, { maxSecondes = 15 } = {}) {
  for (let i = 0; i < maxSecondes; i++) {
    await page.waitForTimeout(1000);
    const texte = await page.locator("body").innerText().then((t) => t.slice(0, 150)).catch(() => "");
    if (!/wird geladen/i.test(texte)) return true;
  }
  return false;
}

async function selectionnerSemaine(page, { kwTexte }) {
  const wrapper = page.locator(".wp");
  const knopf = wrapper.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(250);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: kwTexte }).first();
  await opt.waitFor({ state: "visible", timeout: 5000 });
  await opt.click();
  await page.waitForTimeout(400);
}

async function poserTag(page, cellLocator, dayIndexText) {
  const knopf = cellLocator.locator(".jw-knopf").first();
  await knopf.click();
  await page.waitForTimeout(200);
  const opt = page.locator('[role="listbox"] [role="option"]', { hasText: dayIndexText }).first();
  await opt.waitFor({ state: "visible", timeout: 4000 });
  await opt.click();
  await page.waitForTimeout(150);
}

async function allerVersWocheKW45(page) {
  await navigieren(page, "/material");
  const charge = await attendreChargement(page, { maxSecondes: 15 });
  if (!charge) throw new Error("BLOCKED_ENV : écran bloqué.");
  const build = await lireBuild(page);
  if (build !== BUILD_ATTENDU) throw new Error(`BLOCKED_ENV : build_servi « ${build} » ≠ attendu.`);
  await page.locator('[data-anker="mat-volet-woche"]').click();
  await page.waitForTimeout(1000);
  await selectionnerSemaine(page, { kwTexte: "KW 45" });
  return build;
}

async function poserUnePosition(page, { baustelle, tag, nom, menge }) {
  const bloc = page.locator('[data-anker="mat.baustelle"]', { hasText: baustelle }).first();
  await bloc.scrollIntoViewIfNeeded();
  const avant = await bloc.locator('[data-anker="mat.position"]').count();
  await bloc.locator('[data-anker="mat.position-neu"]').click();
  await page.waitForTimeout(500);
  const apres = await bloc.locator('[data-anker="mat.position"]').count();
  if (apres <= avant) throw new Error(`aucune nouvelle ligne créée (avant=${avant}, après=${apres})`);
  const derniere = bloc.locator('[data-anker="mat.position"]').last();
  await poserTag(page, derniere.locator("td").nth(0), tag);
  await derniere.locator("td").nth(1).locator("input").fill(nom);
  await page.waitForTimeout(200);
  await derniere.locator("td").nth(2).locator("input").fill(menge);
  await page.waitForTimeout(800);
  return { avant, apres };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const R = { quand: new Date().toISOString(), portee: "écriture Baustelle/article seulement, aucun sujet nommé" };
  const c = await ouvrirCompte(browser, "p-rolle-material", { pfad: "/material" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  try {
    // --- D : Di GMSR 5, seule, après rechargement dédié ---
    R.build_servi_1 = await allerVersWocheKW45(c.page);
    const blocDavant = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt D - essai reseau" }).first();
    R.D_avant = await blocDavant.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
    R.D_pose = await poserUnePosition(c.page, { baustelle: "Musterstadt D - essai reseau", tag: "Di", nom: "GMSR", menge: "5" });

    const dir = dossierPreuve("chap14-de-completer-positions-manquantes");
    await c.page.waitForTimeout(1500);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await allerVersWocheKW45(c.page);
    const blocDapres = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt D - essai reseau" }).first();
    R.D_apres_reload = await blocDapres.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
    await blocDapres.screenshot({ path: join(dir, "D-apres-reload.png") }).catch(() => {});

    // --- E : Do SH2 Scheibe 4, seule, après rechargement dédié ---
    const blocEavant = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt E - essai materiel" }).first();
    R.E_avant = await blocEavant.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
    R.E_pose = await poserUnePosition(c.page, { baustelle: "Musterstadt E - essai materiel", tag: "Do", nom: "SH2 Scheibe", menge: "4" });

    await c.page.waitForTimeout(1500);
    await c.page.reload({ waitUntil: "domcontentloaded" });
    await allerVersWocheKW45(c.page);
    const blocEapres = c.page.locator('[data-anker="mat.baustelle"]', { hasText: "Musterstadt E - essai materiel" }).first();
    R.E_apres_reload = await blocEapres.locator('[data-anker="mat.position"]').allInnerTexts().catch(() => []);
    await blocEapres.screenshot({ path: join(dir, "E-apres-reload.png") }).catch(() => {});

    R.D_complet = R.D_apres_reload.length === 2;
    R.E_complet = R.E_apres_reload.length === 2;

    // Lager-Abgleich, relecture GMSR (doit maintenant porter D ET E).
    await c.page.locator('[data-anker="mat-volet-abgleich"]').click();
    await c.page.waitForTimeout(1200);
    await c.page.screenshot({ path: join(dir, "abgleich-vue-ensemble.png"), fullPage: true }).catch(() => {});
    const ligneGmsr = c.page.locator('[data-anker="mat.abgleich.zeile"]', { hasText: "GMSR" }).first();
    R.abgleich_gmsr = { trouvee: await ligneGmsr.count() };
    if (await ligneGmsr.count()) {
      await ligneGmsr.locator("summary").click().catch(() => {});
      await c.page.waitForTimeout(400);
      R.abgleich_gmsr.resultat_chip = await ligneGmsr.locator('[data-anker="mat.abgleich.ergebnis"]').innerText().catch(() => null);
      R.abgleich_gmsr.lignes_baustellen = await ligneGmsr.locator("table tbody tr").allInnerTexts().catch(() => []);
    }

    R.ecritures = ecritures;
    R.ok = true;
  } catch (e) {
    R.erreur_fatale = e.message; R.stack = e.stack;
  } finally {
    off();
    await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap14-de-completer-positions-manquantes");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(R, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(R, null, 2));
}
main().catch((e) => { console.error("chap14-de-completer-positions-manquantes : ECHEC FATAL", e); process.exit(2); });
