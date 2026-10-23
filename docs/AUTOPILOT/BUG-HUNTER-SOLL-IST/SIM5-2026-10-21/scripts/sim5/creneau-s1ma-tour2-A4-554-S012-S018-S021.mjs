// ============================================================
//  SIM5-2026-10-21 · S1-ma, créneau ouvert 21h17-21h58 UTC reel (relais
//  sans horloge, apres « S1-planung : creneau rendu », 2e tour). UNE SEULE
//  connexion (p-sim5-m01), dans l ordre demande :
//    0) build_servi
//    1) A4 (SAP-Nr./Share-ID) : relu sur Plan -- pronostic code BLANC a
//       construire, S1-planung confirme cote Dispo "BLOQUE_SANS_INVENTION"
//       (aucun MA nomme sur KW45 A-G) -- donc ATTENDU INCONCLUANT ici aussi.
//    2) Wortlaut 554 (1) : le materiel de la Schicht (statut+unite) doit
//       sortir sur la carte MA -- planNachricht.js (material/tagesStatus,
//       materialText) + MaSchichtInfo.jsx (data-anker="ma-schicht-material")
//       EXISTENT DEJA au code (grep fait avant ce script) -- a CONFIRMER
//       A L ECRAN (doctrine : jamais conclure sans preuve ecran).
//    3) Wortlaut 32/525 (lecture seule, deja largement confirmes, releve
//       inline pour ne pas perdre une connexion).
//    4) S018 (lecture seule) : Profil -> Meine Unterweisungen & Schulungen.
//    5) S012 (ECRITURE REELLE) : Profil -> Meine Nachweise -- depot d un
//       Nachweis (Bezeichnung + fichier jetable), Speichern, relecture +
//       bouton "ansehen".
//    6) S021 (ECRITURE REELLE) : Plan -> mission -> PSA & Kleidung -- cocher
//       "PSA vollstaendig" sur la premiere mission qui en offre une.
//
//  REGLE §0 bis (23h08) : avant tout geste qui ecrit, le sujet doit etre un
//  des 5 (Alice/Benoit/Cem/Daria Muster, Elena Beispiel) -- ici le compte
//  connecte EST deja l un des 5 (p-sim5-m01 = Alice Muster), donc satisfait
//  par construction ; aucune liste de personnes tierces n est affichee sur
//  ces ecrans MA (pas de risque de toucher un vrai salarie).
//
//  Si une annonce de pose du staging arrive pendant cette connexion, fermer
//  immediatement (verifie au debut, pas pendant -- une seule connexion,
//  pas de polling mi-geste).
//
//  Usage : node creneau-s1ma-tour2-A4-554-S012-S018-S021.mjs [compte]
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
// Sujets de jeu SEULS -- regle §0 bis (23h08). Mon propre compte en fait deja partie.
const SUJETS_DE_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];
const PNG_1PX_BASE64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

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
  const dir = dossierPreuve("CRENEAU-TOUR2-S1MA-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);

    // --- Etape Plan : A4 (SAP/Share) + 554(1) (materiel) + 32/525 inline ---
    const navPlan = await cliquerOnglet(c.page, "ma-tab-plan");
    r.etapes.plan = { nav: navPlan, heure_reelle: heureReelle() };
    if (navPlan.ok) {
      await c.page.waitForTimeout(1500);
      const texte = await c.page.locator(".macontent").first().innerText().catch(() => null);
      r.etapes.plan.texte_apercu = (texte || "").slice(0, 2500);
      r.etapes.plan.sap_share_vus = ["SAP-Nr", "SAP-Nummer", "Share-ID"].filter((m) => (texte || "").includes(m));
      r.etapes.plan.mots_wortlaut_vus = MOTS_WORTLAUT.filter((m) => (texte || "").includes(m));
      const materialAnchors = c.page.locator('[data-anker="ma-schicht-material"]');
      r.etapes.plan.A4_materiel_cartes_trouvees = await materialAnchors.count().catch(() => 0);
      if (r.etapes.plan.A4_materiel_cartes_trouvees > 0) {
        r.etapes.plan.wortlaut_554_1_texte_premiere_carte = await materialAnchors.first().innerText().catch(() => null);
      }
      await c.page.locator(".macontent").first().screenshot({ path: join(dir, "plan.png") }).catch(() => {});
    } else {
      r.etapes.plan.erreur = "navigation Plan refusee (timeout)";
    }

    // --- Etape Profil : Wortlaut 525 + S018 (Unterweisungen, lecture) + S012 (Nachweise, ECRITURE) ---
    const navProfil = await cliquerOnglet(c.page, "ma-tab-profil");
    r.etapes.profil = { nav: navProfil, heure_reelle: heureReelle() };
    if (navProfil.ok) {
      await c.page.waitForTimeout(1500);
      const texte = await c.page.locator(".macontent").first().innerText().catch(() => null);
      r.etapes.profil.mots_wortlaut_vus = MOTS_WORTLAUT.filter((m) => (texte || "").includes(m));
      r.etapes.profil.postfach_vu = (texte || "").includes("Postfach");

      // S018 : lecture seule.
      const uwSection = c.page.locator('text=/MEINE UNTERWEISUNGEN/i').first();
      r.etapes.profil.S018_section_visible = await uwSection.isVisible().catch(() => false);
      if (r.etapes.profil.S018_section_visible) {
        r.etapes.profil.S018_etat = await c.page.locator('[data-uw-stand]').first().getAttribute("data-uw-stand").catch(() => null);
      }

      // S012 : ECRITURE REELLE -- depot d un Nachweis. Scope STRICT au
      // formulaire .fin-form (section Meine Nachweise) -- un premier essai
      // (p-sim5-m01) a prouve qu un selecteur non scope attrape le champ
      // "Profilfoto" (upload immediat au onChange, AUCUN bouton Speichern)
      // plus haut dans le DOM : faux-positif d ecriture evite ici.
      const formNachweis = c.page.locator('.fin-form').first();
      const bez = `SIM5-S012-${Date.now()}`;
      const champBez = formNachweis.locator('input[placeholder*="Bezeichnung"]').first();
      const champBezVisible = await champBez.isVisible().catch(() => false);
      r.etapes.profil.S012_champ_visible = champBezVisible;
      if (champBezVisible) {
        await champBez.fill(bez);
        const champFichier = formNachweis.locator('input[type="file"]').first();
        await champFichier.setInputFiles({ name: "sim5-nachweis-1px.png", mimeType: "image/png", buffer: Buffer.from(PNG_1PX_BASE64, "base64") }).catch((e) => { r.etapes.profil.S012_erreur_fichier = e.message; });
        const boutonSpeichern = formNachweis.locator('button:has-text("Speichern")').first();
        await boutonSpeichern.click();
        await c.page.waitForTimeout(1200);
        r.etapes.profil.S012_toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
        const ligneDeposee = c.page.locator(`text="${bez}"`).first();
        r.etapes.profil.S012_ligne_visible_sans_reload = await ligneDeposee.isVisible().catch(() => false);
        const boutonAnsehen = c.page.locator('button:has-text("ansehen")').first();
        r.etapes.profil.S012_bouton_ansehen_present = await boutonAnsehen.count().then((n) => n > 0).catch(() => false);
        await c.page.locator(".macontent").first().screenshot({ path: join(dir, "profil-apres-s012.png") }).catch(() => {});
        // Contre-verification persistance (reload).
        await c.page.reload({ waitUntil: "domcontentloaded" }).catch(() => {});
        await cliquerOnglet(c.page, "ma-tab-profil", { timeoutMs: 40000 });
        await c.page.waitForTimeout(1200);
        r.etapes.profil.S012_ligne_visible_apres_reload = await c.page.locator(`text="${bez}"`).first().isVisible().catch(() => false);
      } else {
        r.etapes.profil.S012_erreur = "champ Bezeichnung introuvable -- geste non joue";
      }
    } else {
      r.etapes.profil.erreur = "navigation Profil refusee (timeout)";
    }

    // --- Etape Plan (retour) : S021 (PSA & Kleidung, ECRITURE) ---
    const navPlan2 = await cliquerOnglet(c.page, "ma-tab-plan");
    r.etapes.plan2 = { nav: navPlan2, heure_reelle: heureReelle() };
    if (navPlan2.ok) {
      await c.page.waitForTimeout(1500);
      const boutonPsa = c.page.locator('button:has-text("PSA & Kleidung")').first();
      const boutonPsaPresent = await boutonPsa.count().then((n) => n > 0).catch(() => false);
      r.etapes.plan2.S021_accordeon_present = boutonPsaPresent;
      if (boutonPsaPresent) {
        await boutonPsa.click();
        await c.page.waitForTimeout(500);
        const caseA = c.page.locator('[data-anker="mitarbeiter-psa"] input[type="checkbox"]').first();
        const caseVisible = await caseA.isVisible().catch(() => false);
        r.etapes.plan2.S021_case_visible = caseVisible;
        if (caseVisible) {
          const avant = await caseA.isChecked().catch(() => null);
          r.etapes.plan2.S021_etat_avant = avant;
          if (!avant) {
            await caseA.check();
            await c.page.waitForTimeout(600);
            r.etapes.plan2.S021_etat_apres = await caseA.isChecked().catch(() => null);
            r.etapes.plan2.S021_coche_visible = await c.page.locator('text=/PSA vollständig.*✓/').first().isVisible().catch(() => false);
            await c.page.locator('[data-anker="mitarbeiter-psa"]').first().screenshot({ path: join(dir, "s021-apres-coche.png") }).catch(() => {});
          } else {
            r.etapes.plan2.S021_deja_coche = true;
          }
        } else {
          r.etapes.plan2.S021_erreur = "case PSA introuvable apres ouverture de l accordeon";
        }
      } else {
        r.etapes.plan2.S021_erreur = "aucun accordeon PSA & Kleidung trouve (pas de mission avec PSA cette semaine ?)";
      }
    } else {
      r.etapes.plan2.erreur = "navigation Plan (retour) refusee (timeout)";
    }

    r.ecritures = ecritures;
    r.conclusion = "Passe combinee tour 2 : A4/554(1) releves (Plan), S018 lu (Profil), S012 et S021 ECRITURE REELLE tentee -- voir champs par etape pour le detail.";
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
