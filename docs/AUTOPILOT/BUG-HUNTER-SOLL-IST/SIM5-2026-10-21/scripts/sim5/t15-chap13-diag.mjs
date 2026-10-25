// ============================================================
//  T15 · CHAPITRE 13 · DIAGNOSTIC JETABLE (aucun verdict ici).
//  Lu AVANT d'écrire (FahrgemeinschaftBereich.jsx, FgProbleme.jsx,
//  repository.js, App.jsx#MaFahrgemeinschaftPanel) :
//   - l'écran a CINQ onglets (fg.reiter-{vorschlaege,fahrten,
//     nichtoptimiert,probleme,statistik}) et un champ « Tag » séparé ;
//   - le module tient DEUX registres (repository.js:385) : les Fahrten
//     saisies à la main (FAHRG_KEY, onglet « Fahrten » — le geste de
//     S065) et les Fahrgemeinschaften traitées (FAHRGN_KEY, issues des
//     Vorschläge). « 🔁 Fahrer wechseln » n'existe QUE sur le second
//     (FgVorschlaege.jsx:510) ; la Fahrt à la main n'a que « ✎ Fahrt
//     bearbeiten » ;
//   - côté salarié, MaFahrgemeinschaftPanel (App.jsx ~20246) lit
//     `fahrgemeinschaftenRepository` SEUL — donc le second registre ;
//   - presque toute écriture passe par `monatSperrePruefen`
//     (repository.js:61) : octobre 2026 étant clos (chap. 11 et 12), une
//     Fahrt datée d'aujourd'hui doit être refusée.
//  Ce script ne fait que REGARDER : il ne crée rien.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";

const MA = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const out = { quand: new Date().toISOString(), build_servi: null, etapes: [] };
const dire = (k, v) => { out.etapes.push({ [k]: v }); console.log(`  ${k} :`, JSON.stringify(v)); };

const browser = await chromium.launch({ executablePath: resoudreCheminChromium(), headless: true });
let c = null;
try {
  c = await ouvrirCompte(browser, "p-rolle-fahrgemeinschaft", { pfad: "/fahrgemeinschaft" });
  const page = c.page;
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});

  // Le morceau servi, lu SUR LA PAGE (consigne de coordination : train 24).
  out.build_servi = await page.evaluate(() => {
    const s = [...document.querySelectorAll("script[src]")].map((x) => x.src);
    const m = s.map((u) => (u.match(/index-[A-Za-z0-9_-]+\.js/) || [])[0]).filter(Boolean);
    return m[0] || null;
  });
  console.log("  build servi :", out.build_servi);

  dire("url", page.url());
  dire("onglets_presents", await page.evaluate(() => [...document.querySelectorAll("[data-anker^='fg.reiter-']")].map((b) => b.getAttribute("data-anker"))));

  // Onglet Fahrten
  await page.locator('[data-anker="fg.reiter-fahrten"]').click();
  await page.waitForTimeout(1500);
  dire("champ_tag_valeur", await page.locator(".kf-lt-akt input").first().inputValue().catch(() => null));
  dire("nb_cartes_fahrt_aujourdhui", await page.locator(".uk-karte").count());
  dire("formulaire_neue_fahrt_present", await page.locator('.uk-karte:has-text("Neue Fahrt")').count());
  // Qui est proposable comme Fahrer ? on ne compte QUE nos cinq (jamais le roster).
  const sel = page.locator('.uk-karte:has-text("Neue Fahrt") select').first();
  const nos = {};
  for (const n of MA) nos[n] = await sel.locator("option", { hasText: n }).count();
  dire("nos_cinq_dans_le_select_fahrer", nos);
  dire("nb_options_fahrer_total", await sel.locator("option").count());

  // Onglet Probleme
  await page.locator('[data-anker="fg.reiter-probleme"]').click();
  await page.waitForTimeout(1200);
  dire("probleme_entete", await page.locator(".sec-t").first().innerText().catch(() => null));
  dire("nb_lignes_probleme", await page.locator('[data-anker="einsatzleiter-fg-fahrer-fehlt"]').count());

  // Onglet Vorschläge (le second registre, celui que lit le salarié)
  await page.locator('[data-anker="fg.reiter-vorschlaege"]').click();
  await page.waitForTimeout(1200);
  dire("nb_vorschlaege", await page.locator('[data-anker="fg.vorschlag"]').count());
  dire("nb_fg_entschieden", await page.locator('[data-anker="fg.entschieden.besetzung"]').count());
} catch (e) {
  out.erreur = String(e && e.message || e);
  console.log("  ERREUR :", out.erreur);
} finally {
  if (c) await fermerCompte(c).catch(() => {});
  await browser.close().catch(() => {});
  writeFileSync(new URL("./_t15-chap13-diag.json", import.meta.url), JSON.stringify(out, null, 2));
}
