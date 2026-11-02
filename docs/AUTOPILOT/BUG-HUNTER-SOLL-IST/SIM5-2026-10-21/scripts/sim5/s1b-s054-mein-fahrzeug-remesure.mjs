// ============================================================
//  SIM5-2026-10-21 · CHAPITRE 11 (S054, volet salarie DELEGUE_MA) — chaque
//  p-sim5-m0X ouvre Profil et lit la section « MEIN FAHRZEUG »
//  (anker="fuhrpark-qr-selfservice-ma", MaUnterkunftPanel/App.jsx ~20143) :
//  reprend-il sa part du protocole (bouton « Rückgabe / Protokoll »
//  visible, vehicule affiche), ou l'ecran dit-il qu'aucun vehicule ne lui
//  est affecte (« Aktuell ist dir kein Fahrzeug zugeordnet ») ?
//
//  Question posee par le train Fuhrpark (DEMANDES-MA.jsonl, S054-M01..M05) :
//  - M01 (conducteur SIM5-VA, Ubernahme deja signee cote Fuhrpark, 100 km) :
//    son ecran lui montre-t-il quelque chose a confirmer/signer ?
//  - M02 (PASSAGER de SIM5-VA, fixture) : voit-il un parcours propre, ou
//    l'ecran est-il reserve au seul conducteur ?
//  - M03 (conducteur SIM5-VB, protocole PAPIER deja depose au Postfach) :
//    meme question que M01.
//  - M04 (PASSAGER de SIM5-VB) : meme question que M02.
//  - M05 (conductrice SIM5-VC, Ubernahme deja signee, 50 km) : meme
//    question que M01.
//
//  Modele repris de chap3-s012.mjs (coque Mitarbeiter : aucun routage URL,
//  nav.tabbar=setTab pur ; .modal-bg peut intercepter le clic pendant le
//  bootstrap ~24s ; fensterSchliessen() rappele a chaque tour).
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

// S1B remesure 25.10 : scope STRICT p-sim5-m01..m03 (jamais m04/m05, jamais
// bureau) — re-verification de ABW-FUHRPARK-03 demandee par d2, cote
// Mitarbeiter uniquement (point 5 de CONSIGNES-SIM5.md).
const MA = [
  { id: "p-sim5-m01", nom: "Alice Muster", role_fixture: "conductrice SIM5-VA" },
  { id: "p-sim5-m02", nom: "Benoit Muster", role_fixture: "passager SIM5-VA" },
  { id: "p-sim5-m03", nom: "Cem Muster", role_fixture: "conducteur SIM5-VB" },
];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 45000, taktMs = 1000 } = {}) {
  const onglet = page.locator(`[data-anker="${ankerAttr}"]`);
  const spaeter = page.getByRole("button", { name: /Später einrichten/ });
  const debut = Date.now();
  let onboardingFerme = false;
  while (Date.now() - debut < timeoutMs) {
    await fensterSchliessen(page).catch(() => {});
    if (await onglet.count().then((n) => n > 0).catch(() => false)) {
      try { await onglet.first().click({ timeout: 5000 }); await page.waitForTimeout(400); return { ok: true, onboarding_ferme_pendant_attente: onboardingFerme, attente_ms: Date.now() - debut }; }
      catch (e) { /* reboucle */ }
    }
    if (!onboardingFerme && await spaeter.count().then((n) => n > 0).catch(() => false)) { await spaeter.first().click().catch(() => {}); onboardingFerme = true; await page.waitForTimeout(300); continue; }
    await page.waitForTimeout(taktMs);
  }
  return { ok: false, attente_ms: Date.now() - debut };
}

async function uneSession(browser, hotes, ma) {
  const o = { ma: ma.id, nom: ma.nom, role_fixture: ma.role_fixture };
  const c = await ouvrirCompte(browser, ma.id, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dirPreuve = dossierPreuve("S054-" + ma.id);
  try {
    o.build_servi = await lireBuild(c.page);
    o.nav = await cliquerOnglet(c.page, "ma-tab-profil");
    // Attente de la pose du Profil (meme famille que chap3-s012 : jusqu'a 45s).
    const debut = Date.now();
    let secFz = c.page.locator('[data-anker="fuhrpark-qr-selfservice-ma"]');
    let pose = false;
    while (Date.now() - debut < 45000) {
      await fensterSchliessen(c.page).catch(() => {});
      if (await secFz.count().then((n) => n > 0).catch(() => false)) { pose = true; break; }
      // Le squelette (fp.laedt) peut etre affiche sans l'ancre si la Sec
      // elle-meme n'est montee qu'une fois le Fuhrpark charge (sichtbar) —
      // on verifie aussi un corps de page non vide pour distinguer d'un
      // onglet qui n'a pas du tout pris.
      await c.page.waitForTimeout(1000);
    }
    o.section_posee = pose;
    o.attente_section_ms = Date.now() - debut;
    if (pose) {
      o.section_texte = await secFz.first().innerText().catch((e) => `erreur: ${e.message}`);
      o.vehicule_affiche = /bei mir/i.test(o.section_texte || "");
      o.bouton_rueckgabe_protokoll = await secFz.getByRole("button", { name: /Rückgabe \/ Protokoll/ }).count().catch(() => 0);
      o.aucun_vehicule_affiche = /kein Fahrzeug zugeordnet/i.test(o.section_texte || "");
      await secFz.first().screenshot({ path: join(dirPreuve, "mein-fahrzeug.png") }).catch(() => {});
    } else {
      // Capture large pour comprendre pourquoi la section n'est jamais apparue.
      o.corps_texte = await c.page.locator("body").innerText().then((t) => t.slice(0, 2000)).catch(() => null);
      await c.page.screenshot({ path: join(dirPreuve, "profil-sans-section.png"), fullPage: true }).catch(() => {});
    }
    o.ecritures = ecritures;
  } catch (e) { o.erreur = e.message; }
  finally { off(); await fermerCompte(c); }
  return o;
}

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const resultat = { quand: new Date().toISOString(), S054: {} };
  for (const ma of MA) {
    resultat.S054[ma.id] = await uneSession(browser, hotes, ma).catch((e) => ({ erreur_fatale: e.message }));
  }
  await browser.close().catch(() => {});
  const dirJ = dossierPreuve("chap11-journal");
  mkdirSync(dirJ, { recursive: true });
  const pfad = join(dirJ, `S054-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(resultat, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(resultat, null, 2));
}
main().catch((e) => { console.error("chap11 S054 : ECHEC FATAL", e); process.exit(2); });
