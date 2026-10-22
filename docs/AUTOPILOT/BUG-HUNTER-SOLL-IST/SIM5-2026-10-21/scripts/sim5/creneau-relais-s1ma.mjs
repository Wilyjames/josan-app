// ============================================================
//  SIM5-2026-10-21 · CRENEAU RELAIS S1-ma (apres STAGING PRET + bascule en
//  relais sans horloge) — UNE SEULE CONNEXION qui tente, dans l'ordre :
//    0) build_servi (abandon si inattendu)
//    1) ABW-MA-SAP-SHARE-01 : releve si une carte de Schicht montre SAP-Nr./
//       Share-ID (onglet Plan) -- pronostic code : BLANC a construire
//       (schichtModell() ne les reprend jamais, confirme par grep exhaustif)
//    2) Wortlaut 32/525/554 (Leistungsnote/Postfach/statut materiel absents,
//       cf wortlaut-32-525-554-balayage.mjs) -- releve inline sur les memes
//       onglets pour economiser une connexion
//    3) S018-M0x (lecture seule) : Profil -> Meine Unterweisungen & Schulungen
//    4) S012-M0x (lecture seule d'abord) : cloche puis Profil -> Meine
//       Nachweise -- la PARTIE ECRITURE (deposer un Nachweis) n'est PAS
//       jouee cette passe (prudence : stabilite encore incertaine), notee
//       a part pour un prochain tour si cette reconnaissance tient.
//    5) S021-M0x (lecture seule d'abord) : Plan -> mission -> PSA & Kleidung
//       -- la case a cocher n'est PAS cochee cette passe, meme prudence.
//
//  Toute etape qui echoue a la navigation s'arrete et dit pourquoi -- ne
//  bloque pas les etapes suivantes qui n'en dependent pas.
//
//  Usage : node creneau-relais-s1ma.mjs <compte>
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const COMPTE = process.argv[2] || "p-sim5-m01";
const MOTS_WORTLAUT = ["Leistungsnote", "Postfach", "Aufbau und Abbau", "Vorhaltung"];

function lireBuild(page) {
  return page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.getAttribute("src"));
    const idx = scripts.find((s) => /index-.*\.js/.test(s || ""));
    return idx ? idx.replace(/^.*\//, "") : null;
  }).catch(() => null);
}

async function cliquerOnglet(page, ankerAttr, { timeoutMs = 40000, taktMs = 1000 } = {}) {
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

function heureReelle() { return new Date().toISOString(); }

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const hotes = supabaseHosts();
  const r = { quand_reel_utc: heureReelle(), compte: COMPTE, etapes: {} };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("CRENEAU-RELAIS-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);

    // --- Etape Plan : SAP/Share + Wortlaut 554 (statut materiel) ---
    const navPlan = await cliquerOnglet(c.page, "ma-tab-plan");
    r.etapes.plan = { nav: navPlan, heure_reelle: heureReelle() };
    if (navPlan.ok) {
      await c.page.waitForTimeout(1200);
      const texte = await c.page.locator(".macontent").first().innerText().catch(() => null);
      r.etapes.plan.texte = (texte || "").slice(0, 3000);
      r.etapes.plan.sap_share_vus = ["SAP-Nr", "SAP-Nummer", "Share-ID"].filter((m) => (texte || "").includes(m));
      r.etapes.plan.mots_wortlaut_vus = MOTS_WORTLAUT.filter((m) => (texte || "").includes(m));
      await c.page.locator(".macontent").first().screenshot({ path: join(dir, "plan.png") }).catch(() => {});
      // S021 : chercher une section PSA & Kleidung / Sicherheit (lecture seule).
      const psaTexte = await c.page.locator('text=/PSA/i').first().isVisible().catch(() => false);
      r.etapes.plan.psa_section_visible = psaTexte;
    } else {
      r.etapes.plan.erreur = "navigation Plan refusee (timeout)";
    }

    // --- Etape Heute + Stunden : Wortlaut 32 (Leistungsnote) + reste ---
    for (const [cle, anker] of [["heute", "ma-tab-heute"], ["stunden", "ma-tab-stunden"]]) {
      const nav = await cliquerOnglet(c.page, anker);
      r.etapes[cle] = { nav, heure_reelle: heureReelle() };
      if (nav.ok) {
        await c.page.waitForTimeout(1000);
        const texte = await c.page.locator(".macontent").first().innerText().catch(() => null);
        r.etapes[cle].texte = (texte || "").slice(0, 2000);
        r.etapes[cle].mots_wortlaut_vus = MOTS_WORTLAUT.filter((m) => (texte || "").includes(m));
      } else {
        r.etapes[cle].erreur = "navigation refusee (timeout)";
      }
    }

    // --- Etape Profil : Wortlaut 525 (Postfach) + S018 (Unterweisungen) + S012 (Nachweise, lecture seule) ---
    const navProfil = await cliquerOnglet(c.page, "ma-tab-profil");
    r.etapes.profil = { nav: navProfil, heure_reelle: heureReelle() };
    if (navProfil.ok) {
      await c.page.waitForTimeout(1200);
      const texte = await c.page.locator(".macontent").first().innerText().catch(() => null);
      r.etapes.profil.texte = (texte || "").slice(0, 4000);
      r.etapes.profil.mots_wortlaut_vus = MOTS_WORTLAUT.filter((m) => (texte || "").includes(m));
      r.etapes.profil.postfach_vu = (texte || "").includes("Postfach");
      r.etapes.profil.unterweisungen_section_visible = /Unterweisung|Schulung/i.test(texte || "");
      r.etapes.profil.nachweise_section_visible = /Nachweis/i.test(texte || "");
      await c.page.locator(".macontent").first().screenshot({ path: join(dir, "profil.png") }).catch(() => {});
    } else {
      r.etapes.profil.erreur = "navigation Profil refusee (timeout)";
    }

    r.ecritures = ecritures;
    r.conclusion = "Passe de RECONNAISSANCE (lecture seule) -- aucune ecriture tentee (S012 depot / S021 case a cocher) cette fois, prudence sur la stabilite. A completer par une 2e connexion si cette reconnaissance tient.";
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
