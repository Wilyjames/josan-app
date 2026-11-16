// ============================================================
//  SIM5-2026-10-21 · Trois clauses du Wortlaut demandees par le
//  coordinateur cloud (message du 22.10 16h49), cote salarie :
//    - 32  : LA LEISTUNGSNOTE RESTE INTERNE -- le Mitarbeiter ne doit
//            PAS la voir. Code confirme (App.jsx ~7860-7865, "Nur
//            Dispo/Leitung — nie beim Mitarbeiter") : verification
//            NEGATIVE attendue (confirmer l'absence), pas un ecart si
//            absente.
//    - 525 : chaque profil a son Postfach (MATERIAL-POSTFACH,
//            LOHN-POSTFACH, UNTERKUNFT-POSTFACH, KRAFTSTOFF-POSTFACH).
//            Zero citation au code cote MA (grep prealable : Postfach
//            n'existe que dans des composants Dispo/Verwaltung -- jamais
//            un composant ma-*). Verification attendue : confirmer que
//            RIEN appele "Postfach" n'apparait sur les ecrans du salarie.
//    - 554 : la Schicht du Mitarbeiter dit le statut du materiel du jour
//            et son unite (materialStatusAmTag). Zero usage cote MA au
//            grep (seulement SchichtDetail.jsx/NachweisPanel.jsx/
//            LnwTab.jsx, tous Dispo/LN). Verification attendue : sur
//            l'onglet Heute (next.baustelle), AUCUN statut materiel
//            (Aufbau/Vorhaltung/Abbau/Aufbau und Abbau) ni unite.
//
//  Lecture seule, un seul compte par appel. Capture Heute + Plan + Profil.
//  Usage : node wortlaut-32-525-554-balayage.mjs <compte>
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve } from "./aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const MOTS_A_NE_PAS_VOIR = ["Leistungsnote", "Postfach", "Aufbau und Abbau", "Vorhaltung"];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const debut = Date.now();
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(600); return { ok: true, attente_ms: Date.now() - debut }; }
      catch { /* reboucle */ }
    }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function releverOnglet(page, anker, dir, nomFichier) {
  const nav = await cliquerOnglet(page, anker);
  if (!nav.ok) return { nav, texte: null, mots_vus: [] };
  await page.waitForTimeout(1500);
  const texte = await page.locator(".macontent").first().innerText().catch(() => null);
  await page.locator(".macontent").first().screenshot({ path: join(dir, nomFichier) }).catch(() => {});
  const motsVus = MOTS_A_NE_PAS_VOIR.filter((m) => (texte || "").includes(m));
  return { nav, texte: (texte || "").slice(0, 2500), mots_vus: motsVus };
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const r = { quand: new Date().toISOString(), compte: COMPTE };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const dir = dossierPreuve("WORTLAUT-32-525-554-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    r.heute = await releverOnglet(c.page, "ma-tab-heute", dir, "heute.png");
    r.plan = await releverOnglet(c.page, "ma-tab-plan", dir, "plan.png");
    r.profil = await releverOnglet(c.page, "ma-tab-profil", dir, "profil.png");
    r.stunden = await releverOnglet(c.page, "ma-tab-stunden", dir, "stunden.png");
    const tousMotsVus = new Set([...r.heute.mots_vus, ...r.plan.mots_vus, ...r.profil.mots_vus, ...r.stunden.mots_vus]);
    const ongletsLus = [r.heute, r.plan, r.profil, r.stunden].filter((o) => o.texte != null).length;
    r.onglets_lus = ongletsLus;
    r.conclusion = ongletsLus === 0
      ? "INCONCLUANT : aucun des quatre onglets n'a pu etre lu (navigation en echec partout) -- l'absence de mot vu ne prouve RIEN ici, ce n'est pas une confirmation."
      : tousMotsVus.size
      ? `MOTS VUS (a examiner, possible ecart) : ${[...tousMotsVus].join(", ")}`
      : `Aucun des mots surveilles n'apparait sur les ${ongletsLus}/4 onglets reellement lus -- confirmation partielle seulement si ongletsLus<4.`;
  } catch (e) { r.erreur_fatale = e.message; }
  finally { await fermerCompte(c); await browser.close().catch(() => {}); }

  const dirJ = dossierPreuve("WORTLAUT-32-525-554-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `${COMPTE}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
