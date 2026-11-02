// ============================================================
//  SIM5-2026-10-21 · S1-ma, PRÉPARATION train 4 (écrit SANS CONNEXION,
//  23.10 ~03h33 UTC réel, vérifié `node --check` SEULEMENT).
//
//  MANDAT (relais coordinateur) : « à la pose du train 4, tu liras l'avis
//  de Schulung reçu par Daria Muster (p-sim5-m04) : avis dans l'app et
//  push, avec date, lieu et intitulé, dans sa langue, pour l'inscription,
//  la modification et l'annulation. »
//
//  LECTURE DE CODE FAITE D'ABORD (jamais deviné à l'écran) — DEUX
//  OBSTACLES IDENTIFIÉS, À CONFIRMER À L'ÉCRAN, PAS CONCLUS ICI :
//
//  (1) AUCUN CHAMP « LIEU » N'EXISTE, nulle part dans la chaîne.
//      Le FORMULAIRE de création d'une Schulung (côté Verwaltung,
//      `src/modules/verwaltung/components/VerwaltungBereich.jsx` l.1569) :
//      `{ mitarbeiterId, thema, von, bis, stundenProTag, kosten,
//      baustelle, bezahlt, notiz }` -- aucun `ort`/« lieu ». L'AVIS envoyé
//      (`schulungAngekuendigtNotif`, `src/modules/notifications/
//      ereignisse.js` l.1908-1940) ne lit QUE `id, thema, von, bis,
//      mitarbeiterId` -- même absence, cohérente avec la source (rien à
//      transporter puisque rien n'est saisi). PAS une omission du seul
//      avis : le lieu n'existe dans AUCUNE Schulung de la maison.
//
//  (2) AUCUN GESTE D'INSCRIPTION/MODIFICATION/ANNULATION CÔTÉ MITARBEITER.
//      La Schulung est entièrement pilotée par la Verwaltung
//      (`verwaltung-schulung-anlegen`/`verwaltung.schulung-bearbeiter`/
//      `verwaltung.schulung-loeschen`, VerwaltungBereich.jsx) ; le SEUL
//      écran côté Mitarbeiter est « MEINE UNTERWEISUNGEN & SCHULUNGEN »
//      (App.jsx l.21836-21851), explicitement documenté « nur zum Lesen
//      (ArbSchG §12) » -- un REGISTRE LÉGAL ex-post (ce qui a déjà été
//      enseigné), pas un catalogue de formations à venir où l'on
//      s'inscrit. Aucun bouton « Anmelden »/« Abmelden »/« Stornieren »
//      n'existe nulle part dans ce fichier pour une Schulung.
//
//  CE QUI EXISTE ET MARCHE PROBABLEMENT (à confirmer, pas supposé) :
//  l'avis « Schulung angelegt » (cloche, `an: ma:<id>` nommé ou `ma:*`
//  Gruppenschulung) avec thema+date, poussé par la même chaîne déjà
//  éprouvée par mon script `train3-notify-push-essai.mjs`.
//
//  CE SCRIPT NE CRÉE RIEN : lecture seule de bout en bout (cloche,
//  panneau `[data-anker="schale-glocke-panel"]`, section Profil, et un
//  balayage best-effort de `reg.getNotifications()` si un vrai push est
//  déjà arrivé) -- aucun geste d'écriture, donc la règle §0 bis des
//  sujets du jeu et le mois clos ne s'appliquent pas ici (rien n'est
//  posé). Si aucune Schulung n'existe pour M04, le script le dit tel
//  quel : ce n'est pas mon geste de lui en créer une.
//
//  Usage : node creneau-s1ma-train4-avis-schulung.mjs <BUILD_ATTENDU> [compte=p-sim5-m04]
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const BUILD_ATTENDU = process.argv[2];
const COMPTE = process.argv[3] || "p-sim5-m04";
if (!BUILD_ATTENDU) {
  console.error("Usage : node creneau-s1ma-train4-avis-schulung.mjs <BUILD_ATTENDU> [compte]");
  console.error("  BUILD_ATTENDU : nom exact du bundle annoncé par « POSE FAITE » du train 4.");
  process.exit(1);
}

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
  const r = { quand_reel_utc: heureReelle(), compte: COMPTE, build_attendu: BUILD_ATTENDU, etapes: {} };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("CRENEAU-S1MA-TRAIN4-SCHULUNG-" + COMPTE);
  try {
    r.build_servi = await lireBuild(c.page);
    if (r.build_servi !== BUILD_ATTENDU) {
      r.arret = `BLOCKED_ENV : build_servi « ${r.build_servi} » != attendu « ${BUILD_ATTENDU} » -- aucune autre étape jouée, créneau rendu sans écriture.`;
      r.ecritures = ecritures;
      mkdirSync(dir, { recursive: true });
      const pfadArret = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
      writeFileSync(pfadArret, JSON.stringify(r, null, 2) + "\n");
      console.log("ARRET (build) — ECRIT:", pfadArret);
      console.log(JSON.stringify(r, null, 2));
      return;
    }

    // --- Étape 1 : la cloche (avis « dans l'app »), lecture seule ---
    const boutonGlocke = c.page.locator('[data-anker="schale-glocke-knopf"]').first();
    const glocheVisible = await boutonGlocke.isVisible().catch(() => false);
    r.etapes.cloche_bouton_visible = glocheVisible;
    if (glocheVisible) {
      await boutonGlocke.click();
      await c.page.waitForTimeout(800);
      const panneau = c.page.locator('[data-anker="schale-glocke-panel"]').first();
      const panneauVisible = await panneau.isVisible().catch(() => false);
      r.etapes.cloche_panneau_visible = panneauVisible;
      if (panneauVisible) {
        const items = panneau.locator(".nc-item");
        const n = await items.count().catch(() => 0);
        r.etapes.cloche_nb_items = n;
        const schulungItem = panneau.locator(".nc-item", { hasText: /Schulung/i }).first();
        const schulungTrouve = await schulungItem.count().then((c2) => c2 > 0).catch(() => false);
        r.etapes.avis_schulung_trouve_dans_la_cloche = schulungTrouve;
        if (schulungTrouve) {
          r.etapes.avis_schulung_texte = await schulungItem.innerText().catch(() => null);
          r.etapes.avis_schulung_contient_un_lieu = /\b(Ort|Standort|Adresse|Veranstaltungsort)\b/i.test(r.etapes.avis_schulung_texte || "");
          await schulungItem.screenshot({ path: join(dir, "cloche-avis-schulung.png") }).catch(() => {});
        }
        await panneau.screenshot({ path: join(dir, "cloche-panneau.png") }).catch(() => {});
      }
      // Referme la cloche (lecture seule, ne laisse rien ouvert).
      await boutonGlocke.click().catch(() => {});
    }

    // --- Étape 2 : le registre « MEINE UNTERWEISUNGEN & SCHULUNGEN » (Profil), lecture seule ---
    const navProfil = await cliquerOnglet(c.page, "ma-tab-profil");
    r.etapes.profil_nav = { nav: navProfil, heure_reelle: heureReelle() };
    if (navProfil.ok) {
      await c.page.waitForTimeout(1000);
      const section = c.page.locator('text=/MEINE UNTERWEISUNGEN/i').first();
      const sectionVisible = await section.isVisible().catch(() => false);
      r.etapes.section_unterweisungen_visible = sectionVisible;
      if (sectionVisible) {
        const conteneur = c.page.locator('.sec', { has: section }).first();
        r.etapes.section_unterweisungen_texte = await conteneur.innerText().catch(() => null);
        r.etapes.section_contient_un_bouton_inscription = await conteneur.locator('button', { hasText: /Anmelden|Abmelden|Stornieren|Teilnahme/i }).count().then((c2) => c2 > 0).catch(() => false);
        await conteneur.screenshot({ path: join(dir, "profil-unterweisungen-schulungen.png") }).catch(() => {});
      }
    }

    // --- Étape 3 : un vrai push déjà arrivé (lecture seule, aucun déclenchement) ---
    r.etapes.push_deja_affiche = await c.page.evaluate(async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (!reg) return { sw: false };
        const ns = await reg.getNotifications();
        return { sw: true, notifications: ns.map((n) => ({ titre: n.title, corps: n.body })) };
      } catch (e) { return { erreur: String((e && e.message) || e) }; }
    }).catch((e) => ({ erreur: e.message }));

    r.ecritures = ecritures;
    const trouveDansCloche = r.etapes.avis_schulung_trouve_dans_la_cloche;
    r.conclusion = trouveDansCloche
      ? `Avis Schulung trouvé dans la cloche de ${COMPTE} : « ${r.etapes.avis_schulung_texte} » -- lieu ${r.etapes.avis_schulung_contient_un_lieu ? "PRÉSENT (contredit la lecture de code, à revérifier)" : "ABSENT (confirmé à l'écran, cohérent avec la lecture de code)"}. Inscription/modification/annulation : ${r.etapes.section_contient_un_bouton_inscription ? "un bouton existe, à examiner" : "AUCUN bouton trouvé dans le registre Profil (confirmé)"}.`
      : `AUCUN avis Schulung trouvé dans la cloche de ${COMPTE} -- soit aucune Schulung ne lui a été créée, soit déjà lue/archivée. À dire tel quel : si une mesure est requise, il faut qu'une Schulung nommant M04 (ou une Gruppenschulung) soit créée par la Verwaltung d'abord -- hors de mon périmètre d'écriture.`;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
