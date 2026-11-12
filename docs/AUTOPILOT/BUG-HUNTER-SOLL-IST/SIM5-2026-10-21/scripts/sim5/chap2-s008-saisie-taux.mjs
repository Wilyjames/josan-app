// ============================================================
//  SIM5-2026-10-21 · S008 (chapitre 2) — SAISIE DES TAUX GELÉS.
//  TRAIN LOHN, compte p-rolle-lohn.
//
//  « Tout doit être simulé » (le propriétaire, 21.10 soir) : le Grundlohn de chaque
//  salarié est une donnée à SAISIR dans l'app, pas un tableau de référence à
//  comparer de loin. Mesuré au préalable (_diag-s008-row-html.mjs) : les cinq
//  lignes de Stundenlöhne sont VIERGES (value="" sur tous les champs), y
//  compris le Grundlohn — rien n'écrase une valeur déjà posée par une autre
//  ligne, c'est un vrai premier remplissage.
//
//  Valeurs (03-FIXTURE-5-MA.json#employees, #payment_parameters,
//  #financial_shifts, SOLL-RECALCUL.json) :
//    M01 Alice  : Grundlohn 20, fonction 150 SA (bonus global +2) -> 22 €/h
//    M02 Benoit : Grundlohn 18, fonction 100 SI (bonus global +1) -> 19 €/h
//    M03 Cem    : Grundlohn 19, fonction 150 SA (bonus global +2) -> 21 €/h
//    M04 Daria  : Grundlohn 17, fonction 100 SI (bonus global +1) -> 18 €/h
//    M05 Elena  : Grundlohn 20, fonction 150 SA, SURCHARGE INDIVIDUELLE +3
//                 (pas le +2 global) -> 23 €/h — colonne "150 SA" = 3.
//  Le bonus global (+2 / +1) est un paramètre de catalogue (Kombinationen,
//  hors du périmètre lohn) : on ne le touche pas ici, seul le Grundlohn par
//  Mitarbeiter et la surcharge individuelle de M05 appartiennent à ce poste.
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, schreibungenAbwarten } from "./aides.mjs";
import { navigieren, refusGelesen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";

const PLAN = [
  { nom: "Alice Muster", sujet: "M01", grundlohn: 20 },
  { nom: "Benoit Muster", sujet: "M02", grundlohn: 18 },
  { nom: "Cem Muster", sujet: "M03", grundlohn: 19 },
  { nom: "Daria Muster", sujet: "M04", grundlohn: 17 },
  { nom: "Elena Beispiel", sujet: "M05", grundlohn: 20, zusatzOverride: { code: "150 SA", valeur: 3 } },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function ligneDe(page, nom) {
  // Une seule ligne doit matcher après filtrage strict par nom complet.
  return page.locator("table tbody tr", { hasText: nom }).first();
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { konto: "p-rolle-lohn", quand: new Date().toISOString(), gestes: [] };
  let c;
  try {
    c = await ouvrirCompte(browser, "p-rolle-lohn", { pfad: "/loehne" });
    const ecritures = [];
    const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
    r.build_servi = await lireBuild(c.page);
    r.navigation = await navigieren(c.page, "/loehne").catch((e) => ({ erreur: e.message }));
    await c.page.waitForTimeout(1200);

    const recherche = c.page.locator("input.inp.search").first();
    const dir = dossierPreuve("S008-saisie-taux");

    for (const e of PLAN) {
      const g = { sujet: e.sujet, nom: e.nom };
      try {
        await recherche.fill(e.nom);
        await c.page.waitForTimeout(500);
        const ligne = await ligneDe(c.page, e.nom);
        const compte = await ligne.count();
        g.ligne_trouvee = compte > 0;
        if (compte === 0) { g.erreur = "ligne introuvable après filtrage"; r.gestes.push(g); continue; }

        // Grundlohn : le SEUL input.inp.cell.lohn SANS attribut title.
        const champGrund = ligne.locator("input.inp.cell.lohn:not([title])").first();
        g.grundlohn_avant = await champGrund.inputValue().catch(() => null);
        await champGrund.click();
        await champGrund.fill(String(e.grundlohn));
        await champGrund.press("Tab");
        const ecrit = await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => ({ ok: null }));
        g.ecriture_grundlohn_retombee = ecrit;
        await c.page.waitForTimeout(400);
        g.grundlohn_apres_saisie = await champGrund.inputValue().catch(() => null);

        if (e.zusatzOverride) {
          const champZ = ligne.locator(`input.inp.cell.lohn[title="${e.zusatzOverride.code}"]`).first();
          g.zusatz_avant = await champZ.inputValue().catch(() => null);
          await champZ.click();
          await champZ.fill(String(e.zusatzOverride.valeur));
          await champZ.press("Tab");
          const ecritZ = await schreibungenAbwarten(c.page, { timeoutMs: 20000 }).catch(() => ({ ok: null }));
          g.ecriture_zusatz_retombee = ecritZ;
          await c.page.waitForTimeout(400);
          g.zusatz_apres_saisie = await champZ.inputValue().catch(() => null);
        }
      } catch (err) {
        g.erreur = err.message;
      }
      r.gestes.push(g);
    }

    await c.page.screenshot({ path: join(dir, "apres-saisie-brut.png"), fullPage: false }).catch(() => {});

    // Relecture APRÈS RECHARGEMENT (jamais une confiance dans le DOM courant).
    await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
    await navigieren(c.page, "/loehne").catch(() => {});
    await c.page.waitForTimeout(1500);
    const relecture = {};
    for (const e of PLAN) {
      await recherche.fill(e.nom);
      await c.page.waitForTimeout(500);
      const ligne = await ligneDe(c.page, e.nom);
      const champGrund = ligne.locator("input.inp.cell.lohn:not([title])").first();
      relecture[e.sujet] = { grundlohn: await champGrund.inputValue().catch(() => null) };
      if (e.zusatzOverride) {
        const champZ = ligne.locator(`input.inp.cell.lohn[title="${e.zusatzOverride.code}"]`).first();
        relecture[e.sujet].zusatz = await champZ.inputValue().catch(() => null);
      }
      await ligne.screenshot({ path: join(dir, `relecture-${e.sujet}.png`) }).catch(() => {});
    }
    r.relecture_apres_reload = relecture;

    r.refus_lu = await refusGelesen(c.page).catch(() => null);
    r.ecritures = ecritures;
    off();
  } catch (e) {
    r.erreur_en_cours_de_route = e.message;
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap2-s008-saisie-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `RESULTATS-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify({ ...r, ecritures: `${(r.ecritures||[]).length} écriture(s)` }, null, 2));
}
main().catch((e) => { console.error("chap2-s008-saisie : ECHEC FATAL", e); process.exit(2); });
