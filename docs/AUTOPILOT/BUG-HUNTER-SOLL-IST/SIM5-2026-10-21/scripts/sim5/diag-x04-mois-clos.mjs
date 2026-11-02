// ============================================================
//  SIM5-2026-10-21 · X04 CLOSED MONTH — mesure d'ecran (CONSIGNES-SIM5.md
//  §0 bis, 07h30, point 3) : octobre 2026 est clos sur le staging (reste
//  d'une campagne anterieure). On mesure AVANT d'y toucher :
//    1. sous verwaltung : /lohnmonat (le mois affiche par defaut est le mois
//       reel de la machine, donc 2026-10 ce 22.10) — lecture du mois ferme,
//       tentative d'ecriture (bouton "LO setzen" si present), et Kosten/
//       Dokumente pour un geste qui ecrit vraiment.
//    2. sous chefin : meme lecture, memes tentatives, depuis son propre menu.
//    3. /verlauf : recherche de qui a clos octobre et quand.
//  Jamais de Date truquee, jamais page.clock — le jour reel de la machine
//  EST le levier (T0 = 22.10.2026).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

/** Lecture complete de l'ecran Lohn-Monat : mois affiche, indices de cloture,
 *  et les boutons d'ecriture avec leur etat disabled + leur title (le motif
 *  lisible, quand il existe). Ne clique RIEN qui ne soit pas deja desactive
 *  pour une premiere lecture non destructive. */
async function lireLohnMonat(page, dirPreuve, tag) {
  const o = {};
  o.mois_affiche = await page.locator(".mp .mp-l").first().innerText().catch(() => null);
  o.onglets = await page.locator('.seg2 button').allInnerTexts().catch(() => []);
  // boutons "LO setzen" : disabled + title porte le motif ("Monat abgeschlossen — keine Änderung möglich")
  const loButtons = page.locator('button.linkbtn', { hasText: "LO setzen" });
  const nLo = await loButtons.count().catch(() => 0);
  o.lo_boutons_total = nLo;
  o.lo_boutons = [];
  for (let i = 0; i < Math.min(nLo, 5); i++) {
    const b = loButtons.nth(i);
    o.lo_boutons.push({
      disabled: await b.isDisabled().catch(() => null),
      title: await b.getAttribute("title").catch(() => null),
      texte: await b.innerText().catch(() => null),
    });
  }
  o.texte_page_extrait = (await page.locator("body").innerText().catch(() => "")).slice(0, 0); // jamais toute la page
  // indice textuel de cloture visible n'importe ou dans la zone mesuree
  const hint = page.locator(".hint");
  o.hint_bas = await hint.first().innerText().catch(() => null);
  await page.screenshot({ path: join(dirPreuve, `lohnmonat-${tag}.png`), fullPage: false }).catch(() => {});
  return o;
}

/** Tente une ecriture directe la ou le bouton n'est pas deja desactive, pour
 *  distinguer un refus-ECRAN (bouton cache/grise) d'un refus-PORTE (la garde
 *  du repository elle-meme) — AUDIT G17 (CONSIGNES-SIM5.md tete de fichier) :
 *  un bouton cache n'est pas une garde. */
async function tenterEcritureSiPossible(page, lignes, dirPreuve, tag) {
  const o = { tente: false };
  const loButtons = page.locator('button.linkbtn', { hasText: "LO setzen" });
  const n = await loButtons.count().catch(() => 0);
  for (let i = 0; i < n; i++) {
    const b = loButtons.nth(i);
    if (await b.isDisabled().catch(() => true)) continue;
    o.tente = true;
    o.index_tente = i;
    o.avant_titre = await b.getAttribute("title").catch(() => null);
    const avantEcritures = lignes.length;
    await b.click().catch((e) => { o.erreur_clic = e.message; });
    await page.waitForTimeout(1200);
    o.toast_apres = await page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
    o.toast_typ_apres = await page.locator('[data-testid="toast"]').first().getAttribute("data-typ").catch(() => null);
    o.ecritures_pendant = lignes.slice(avantEcritures);
    await page.screenshot({ path: join(dirPreuve, `lohnmonat-tentative-${tag}.png`) }).catch(() => {});
    break;
  }
  return o;
}

/** /verlauf : cherche qui a clos octobre et quand. Lecture seule. */
async function lireVerlauf(page, dirPreuve) {
  const o = {};
  const navR = await navigieren(page, "/verlauf");
  o.nav = navR;
  await page.waitForTimeout(1500);
  // tente un champ de recherche generique
  const search = page.locator('input[type="search"], input.search, input[placeholder*="such" i]').first();
  o.recherche_trouvee = await search.count().then((c) => c > 0).catch(() => false);
  const motsClefs = ["abgeschlossen", "geschlossen", "Oktober", "2026-10", "10/2026", "10.2026"];
  if (o.recherche_trouvee) {
    for (const mot of motsClefs) {
      await search.fill(mot).catch(() => {});
      await page.waitForTimeout(700);
      const lignes = await page.locator("table tbody tr, .verlauf-row, .vl-row").allInnerTexts().catch(() => []);
      if (lignes.length) { o.trouve_par = mot; o.lignes = lignes.slice(0, 15); break; }
    }
  }
  if (!o.lignes) {
    // repli : lire les N premieres lignes telles quelles et chercher le mot a l'oeil
    const toutesLignes = await page.locator("table tbody tr, .verlauf-row, .vl-row").allInnerTexts().catch(() => []);
    o.lignes_brutes_echantillon = toutesLignes.filter((l) => /oktober|10[./-]2026|abgeschlossen|geschlossen/i.test(l)).slice(0, 15);
    o.total_lignes_vues = toutesLignes.length;
  }
  await page.screenshot({ path: join(dirPreuve, "verlauf.png") }).catch(() => {});
  return o;
}

async function mesurerCompte(browser, konto, pfad, hotes, resultat) {
  const c = await ouvrirCompte(browser, konto, { pfad });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dirPreuve = dossierPreuve("X04-mois-clos");
  const o = { konto };
  try {
    o.build_servi = await lireBuild(c.page);
    o.nav_lohnmonat = await navigieren(c.page, "/lohnmonat");
    await c.page.waitForTimeout(2000);
    o.lohnmonat_lecture = await lireLohnMonat(c.page, dirPreuve, konto);
    o.tentative_ecriture = await tenterEcritureSiPossible(c.page, ecritures, dirPreuve, konto);
    o.refus_lu_page = await refusGelesen(c.page).catch(() => null);
    if (konto === "p-rolle-verwaltung") {
      o.verlauf = await lireVerlauf(c.page, dirPreuve);
    }
    o.ecritures_vues_hote_staging = ecritures.slice();
  } catch (e) { o.erreur_fatale = e.message; }
  finally { off(); await fermerCompte(c); }
  resultat[konto] = o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), note: "X04 CLOSED MONTH — mesure d'ecran, CONSIGNES-SIM5.md §0 bis 07h30 pt.3" };
  try {
    await mesurerCompte(browser, "p-rolle-verwaltung", "/lohnmonat", hotes, resultat);
  } catch (e) { resultat.erreur_verwaltung = e.message; }
  try {
    await mesurerCompte(browser, "p-rolle-chefin", "/lohnmonat", hotes, resultat);
  } catch (e) { resultat.erreur_chefin = e.message; }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap3-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `X04-mois-clos-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("X04 mois clos : ECHEC FATAL", e); process.exit(2); });
