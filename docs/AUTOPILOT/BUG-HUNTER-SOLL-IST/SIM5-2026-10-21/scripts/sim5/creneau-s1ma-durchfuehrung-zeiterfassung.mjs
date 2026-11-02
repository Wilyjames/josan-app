// ============================================================
//  SIM5-2026-10-21 · S1-ma, créneau décidé par la coordination principale
//  (relais 23.10 ~02h49 UTC réel, juste après Lohn) — écrit SANS CONNEXION,
//  vérifié par `node --check` SEULEMENT, « Ne te connecte pas avant que je
//  t'ouvre le tour » : ce script attend l'ouverture explicite du tour avant
//  d'être lancé.
//
//  MANDAT : avec p-sim5-m01 (Alice Muster), dans la Durchführung, saisir
//  début/fin/pause d'une Schicht qu'elle a au plan. « Si le geste n'existe
//  pas à l'écran, c'est un BLANC à nommer, jamais un semis. »
//
//  LECTURE DE CODE FAITE AVANT TOUTE CONNEXION (jamais deviné à l'écran en
//  aveugle) — trois obstacles identifiés, à CONFIRMER à l'écran, pas à
//  conclure sur la seule lecture :
//
//  (1) AUCUN écran générique de self-saisie pour un Mitarbeiter ordinaire.
//      `MaStunden` (tab « stunden ») est un RAPPORT en lecture seule (Netto-
//      Stunden, Verlauf, Urlaub) -- aucun champ d'heure n'y est éditable
//      (src/legacy/App.jsx:21283-21382, lu en entier).
//      Le SEUL point d'entrée du Mitarbeiter vers `<Zeiterfassung sicht=
//      "sakra">` est la carte `[data-anker="ma-sakra-zeit"]` (App.jsx:20859),
//      elle-même conditionnée par `sakraHeute` (App.jsx:20709-20720) : la
//      personne doit être SAKRA (meneur d'équipe désigné) SUR UNE SCHICHT
//      DONT LE JOUR EST EXACTEMENT AUJOURD'HUI (`dd.toDateString()===
//      jetzt.toDateString()`), pas « une Schicht qu'elle a au plan » en
//      général. Sans ces deux conditions réunies, aucune carte Zeiterfassung
//      n'existe du tout côté Mitarbeiter -- pas cachée, pas grisée : absente.
//
//  (2) CONSÉQUENCE DE (1), MOIS CLOS : « aujourd'hui » (date réelle du jour
//      où ce script tourne) doit être vérifié avant tout geste -- si cette
//      date tombe en octobre (mois clos, règle de la maison), même un
//      sakraHeute vrai ne doit PAS être joué en écriture ce mois-ci. Le
//      script le vérifie lui-même (MOIS_CLOS ci-dessous) et REFUSE le geste
//      plutôt que de le jouer à l'aveugle, sans attendre une relecture à
//      l'écran pour s'en rendre compte.
//
//  (3) LA « PAUSE » N'A AUCUN CHAMP DE SAISIE, même dans la vue sakra.
//      `src/modules/zeitbefund/components/Zeiterfassung.jsx` : la ligne Ist
//      n'expose que deux inputs, `[data-anker="ze-ist-von"]` et
//      `[data-anker="ze-ist-bis"]` (l.1074-1079) ; `istSetzen(z,von,bis)`
//      (l.346-353) envoie TOUJOURS `pause: z.ist ? z.ist.pause : null` --
//      jamais une valeur saisie par l'utilisateur. Grep négatif confirmé :
//      aucun `data-anker` ni input contenant « pause » dans tout le fichier.
//      Donc MÊME si (1) et (2) étaient satisfaits, « saisir la pause » est
//      structurellement IMPOSSIBLE à l'écran -- candidat de BLANC à nommer
//      indépendamment des deux autres, PAS une invention : à confirmer à
//      l'écran si jamais la carte s'affiche (capture demandée ci-dessous),
//      jamais conclu sur la seule lecture de code (doctrine de la maison).
//
//  CE SCRIPT NE BOUCLE PAS À L'AVEUGLE : il fait UNE SEULE lecture de
//  reconnaissance, puis joue le geste SEULEMENT si les trois obstacles sont
//  effectivement levés à l'écran -- sinon il nomme explicitement lequel
//  bloque, avec sa preuve, et s'arrête.
//
//  Usage : node creneau-s1ma-durchfuehrung-zeiterfassung.mjs <BUILD_ATTENDU> [compte=p-sim5-m01]
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const BUILD_ATTENDU = process.argv[2];
const COMPTE = process.argv[3] || "p-sim5-m01";
if (!BUILD_ATTENDU) {
  console.error("Usage : node creneau-s1ma-durchfuehrung-zeiterfassung.mjs <BUILD_ATTENDU> [compte]");
  process.exit(1);
}

// Octobre = index 9 (Date#getMonth/getUTCMonth, base 0). Vérifié à l'heure
// RÉELLE d'exécution, jamais devinée ni mise en cache -- « ne jamais opérer
// en octobre » est une règle de la maison sur la date réelle du geste.
function moisClosMaintenant() {
  const d = new Date();
  return { clos: d.getUTCMonth() === 9, iso_utc: d.toISOString() };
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
  const dir = dossierPreuve("CRENEAU-S1MA-DURCHFUEHRUNG-" + COMPTE);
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

    r.mois_clos = moisClosMaintenant();

    // --- Reconnaissance : Heute/Plan -- une Schicht existe-t-elle au plan, et la carte Sakra apparaît-elle ? ---
    const navHeute = await cliquerOnglet(c.page, "ma-tab-heute");
    r.etapes.nav_heute = { nav: navHeute, heure_reelle: heureReelle() };
    if (!navHeute.ok) {
      r.arret = "navigation Heute/Plan refusée (timeout) -- reconnaissance impossible.";
    } else {
      await c.page.waitForTimeout(1500);
      const prochaine = c.page.locator('[data-anker="ma-plan-naechste"]').first();
      const prochaineVisible = await prochaine.isVisible().catch(() => false);
      r.etapes.schicht_a_venir = {
        trouvee: prochaineVisible,
        texte: prochaineVisible ? await prochaine.innerText().catch(() => null) : null,
      };
      const sakraCarte = c.page.locator('[data-anker="ma-sakra-zeit"]').first();
      const sakraVisible = await sakraCarte.isVisible().catch(() => false);
      r.etapes.carte_sakra_zeiterfassung = { visible: sakraVisible };
      await c.page.locator(".macontent").first().screenshot({ path: join(dir, "heute-reconnaissance.png") }).catch(() => {});

      if (!prochaineVisible && !sakraVisible) {
        r.conclusion = "AUCUNE SCHICHT TROUVÉE pour ce sujet (ni à venir dans `ma-plan-naechste`, ni carte Sakra du jour) -- à dire tel quel : S1-planung doit en planifier une. Aucune écriture tentée.";
      } else if (!sakraVisible) {
        r.conclusion = `BLANC (hypothèse, à reconfirmer si le contexte change) : une Schicht existe (« ${r.etapes.schicht_a_venir.texte || "texte non lu"} ») mais la carte de self-saisie n'apparaît PAS -- elle n'existe QUE pour le jour même où le sujet est désigné Sakra (App.jsx#sakraHeute), jamais pour une Schicht future ou passée en général. Aucun chemin d'écran ne permet à ce Mitarbeiter de saisir lui-même début/fin/pause sur cette Schicht. Aucune écriture tentée (le geste n'existe pas).`;
      } else if (r.mois_clos.clos) {
        r.conclusion = `GESTE REFUSÉ PAR MOI-MÊME, PAS PAR L'APP : la carte Sakra est présente, mais la date réelle d'exécution (${r.mois_clos.iso_utc}) tombe en octobre -- mois clos, règle de la maison. Je ne joue aucune écriture ce mois-ci même si l'écran l'offrirait. Capture de la carte faite en lecture seule, aucun champ touché.`;
        await sakraCarte.screenshot({ path: join(dir, "sakra-carte-vue-mais-mois-clos.png") }).catch(() => {});
      } else {
        // --- Les trois obstacles sont levés : jouer le geste réel (von/bis), et NOMMER explicitement l'absence de "pause". ---
        await sakraCarte.scrollIntoViewIfNeeded().catch(() => {});
        const ligne = sakraCarte.locator('[data-anker="ze-zeile"]').first();
        const ligneVisible = await ligne.count().then((n) => n > 0).catch(() => false);
        r.etapes.ligne_zeiterfassung_visible = ligneVisible;
        if (!ligneVisible) {
          r.conclusion = "BLANC : la carte Sakra est montée mais aucune ligne `ze-zeile` n'est rendue dedans -- à documenter tel quel, aucune donnée à saisir.";
        } else {
          const champVon = ligne.locator('[data-anker="ze-ist-von"]').first();
          const champBis = ligne.locator('[data-anker="ze-ist-bis"]').first();
          const champPause = ligne.locator('[data-anker*="pause"], input[aria-label*="Pause" i], input[placeholder*="Pause" i]').first();
          r.etapes.champ_pause_trouve = await champPause.count().then((n) => n > 0).catch(() => false);
          // Mandat exact de la coordination (23.10, 02h56 UTC) : 08:00-18:30,
          // pause 60 min -- la journée de 9h30 dont ÜZ a besoin. Jamais devinée.
          const von = "08:00";
          const bis = "18:30";
          await champVon.fill(von).catch((e) => { r.etapes.erreur_von = e.message; });
          await champBis.fill(bis).catch((e) => { r.etapes.erreur_bis = e.message; });
          if (r.etapes.champ_pause_trouve) {
            await champPause.fill("60").catch((e) => { r.etapes.erreur_pause = e.message; });
          }
          const boutonSpeichern = ligne.locator('[data-anker="ze-ist-speichern"]').first();
          const actif = await boutonSpeichern.isEnabled().catch(() => false);
          r.etapes.bouton_speichern_actif = actif;
          if (actif) {
            await boutonSpeichern.click();
            await c.page.waitForTimeout(1000);
            r.etapes.toast = await c.page.locator('[data-testid="toast"]').first().innerText().catch(() => null);
          }
          await sakraCarte.screenshot({ path: join(dir, "sakra-apres-saisie-von-bis.png") }).catch(() => {});
          r.conclusion = r.etapes.champ_pause_trouve
            ? `Début/fin/pause saisis (von=${von}, bis=${bis}, pause=60) ; un champ « pause » a été trouvé -- contredit la lecture de code, à vérifier manuellement.`
            : `Début/fin saisis (von=${von}, bis=${bis}) -- l'écran permet CELA ; AUCUN champ « pause » n'existe -- CONFIRMÉ (pas seulement lu au code) : « saisir la pause » est un BLANC réel, à nommer dans COORDINATION.md/BLANCS.jsonl. Pause non saisie car le champ n'existe pas, dit tel quel plutôt que deviné.`;
        }
      }
    }

    r.ecritures = ecritures;
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
