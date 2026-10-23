// ============================================================
//  SIM5-2026-10-21 · S1-ma, PRÉPARATION train 3 (écrit ~23.10 02h25 UTC
//  réel, SANS CONNEXION — vérifié par `node --check` SEULEMENT, à jouer
//  seulement APRÈS « POSE FAITE » du train 3 sur le STAGING, jamais avant).
//
//  Mandat du coordinateur (relais 5 min, 23.10 ~02h24 UTC) : « (1) notify,
//  après le déploiement de la fonction (O4 78d7f7bc8, slice 160) : un push
//  d'essai sur un sujet du jeu, puis la lecture du texte reçu, entier
//  jusqu'à 160 caractères. »
//
//  LECTURE DE LA DEMANDE (avant d'écrire une ligne, comme toujours) :
//  la fonction Edge `notify` (supabase/functions/notify/index.ts) route
//  `an:` vers des PROFILS pour écrire la table `notifications` (la cloche
//  d'équipe) — ce n'est PAS le chemin qu'un test de PUSH emprunte.
//  `pushProbeSenden()` (src/modules/notifications/push.js) appelle la RPC
//  `push_probe_anfordern`, qui vise l'ABONNEMENT (une ligne de
//  `push_subscriptions`), livrée ensuite par `push-dispatch` (Edge
//  Function voisine) via le VRAI protocole Web Push, affichée par le
//  Service Worker (`public/sw.js`, `showNotification`). C'est donc CE
//  chemin-ci qui prouve « un push d'essai arrive », et « konto:<id> » (la
//  5e forme d'adresse, Q21) n'entre nulle part ici : LE SUJET QUI ENVOIE
//  ET LE SUJET QUI REÇOIT SONT LA MÊME PERSONNE (le bouton de test
//  n'adresse jamais un tiers) — aucun risque de toucher un compte hors jeu.
//
//  Étapes jouées, UNE SEULE connexion :
//    0) build_servi == BUILD_ATTENDU (paramètre — inconnu avant la pose,
//       jamais codé en dur ici). Écart → BLOCKED_ENV, créneau rendu sans
//       rien tenter de plus.
//    1) Permission navigateur « notifications » accordée (équivalent
//       headless d'« accepter l'invite » — voir push-essai-aides.mjs).
//    2) Profil → section BENACHRICHTIGUNGEN → activer si besoin (geste
//       d'écriture RÉEL : push_subscriptions). Sujet = le compte connecté
//       lui-même, déjà l'un des 5 (règle §0 bis, satisfaite par
//       construction, comme au tour 2).
//    3) « Testbenachrichtigung senden » → lecture du toast PUIS attente de
//       la notification RÉELLEMENT affichée (`reg.getNotifications()`,
//       public/sw.js) → texte reçu, entier jusqu'à 160 caractères (exigence
//       exacte du coordinateur).
//
//  Si build_servi ne correspond pas : AUCUNE autre étape n'est jouée.
//
//  Usage : node train3-notify-push-essai.mjs <BUILD_ATTENDU> [compte]
//  Exemple (une fois la pose annoncée, bundle réel relevé dans
//  COORDINATION.md) : node train3-notify-push-essai.mjs index-XXXXXXXX.js p-sim5-m01
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { accorderNotifPermission, activerPushSiBesoin, envoyerTestEtLireRecu, lireEtatPush } from "./push-essai-aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const BUILD_ATTENDU = process.argv[2];
const COMPTE = process.argv[3] || "p-sim5-m01";
if (!BUILD_ATTENDU) {
  console.error("Usage : node train3-notify-push-essai.mjs <BUILD_ATTENDU> [compte]");
  console.error("  BUILD_ATTENDU : nom exact du bundle (index-XXXXXXXX.js) annoncé par « POSE FAITE » du train 3.");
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
  const dir = dossierPreuve("TRAIN3-NOTIFY-" + COMPTE);
  try {
    // Un seul rechargement avant de mesurer (consigne explicite du
    // coordinateur, dégel du 23.10 ~06h52 UTC) : le Service Worker ne
    // prend le contrôle de la page qu'après un second chargement -- sans
    // ce rechargement, le bundle lu pourrait être l'ancien, pas celui
    // réellement servi par le SW actif.
    await c.page.reload({ waitUntil: "load" }).catch(() => {});
    await c.page.waitForTimeout(800);
    r.etapes_rechargement_sw = { fait: true, heure_reelle: heureReelle() };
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

    // --- Permission notifications : équivalent headless d'« accepter l'invite » ---
    await accorderNotifPermission(c.context, STAGING);
    r.etapes.permission = { accordee_pour_origin: STAGING, heure_reelle: heureReelle() };

    // --- Profil → BENACHRICHTIGUNGEN : activer si besoin ---
    const navProfil = await cliquerOnglet(c.page, "ma-tab-profil");
    r.etapes.profil_nav = { nav: navProfil, heure_reelle: heureReelle() };
    if (!navProfil.ok) {
      r.arret = "navigation Profil refusée (timeout) -- impossible d'atteindre la carte BENACHRICHTIGUNGEN.";
    } else {
      await c.page.waitForTimeout(1000);
      const etatInitial = await lireEtatPush(c.page);
      r.etapes.etat_initial = etatInitial;
      const activation = await activerPushSiBesoin(c.page);
      r.etapes.activation = activation;
      await c.page.locator('[data-anker="ma-profil.benachrichtigungen"]').first().screenshot({ path: join(dir, "benachrichtigungen-apres-activation.png") }).catch(() => {});

      if (!activation.ok) {
        r.arret = `activation du push non confirmée (${activation.grund || "etat_apres=" + activation.etat_apres}) -- essai de test non tenté, pas de 2e clic (doctrine : pas de boucle a l aveugle).`;
      } else {
        // --- Preuve A4-bis : l'écriture serveur attendue (push_subscriptions) a-t-elle été vue ? ---
        r.etapes.appareil_enregistre_vu_au_reseau = ecritures.some((e) => /push/i.test(e.chemin || "") && [200, 201].includes(e.statut));

        // --- Test + lecture du texte réellement reçu, jusqu'à 160 caractères ---
        const essai = await envoyerTestEtLireRecu(c.page);
        r.etapes.test_push = essai;
      }
    }

    r.ecritures = ecritures;
    r.conclusion = r.etapes.test_push && r.etapes.test_push.ok
      ? `PASS : push d'essai reçu et lu — « ${r.etapes.test_push.titre} » / « ${r.etapes.test_push.corps_jusqu_a_160} » (${r.etapes.test_push.corps_longueur_reelle} caractères réels, attente ${r.etapes.test_push.attente_ms} ms).`
      : (r.arret || "voir etapes.* pour le detail de l'echec ou du blocage.");
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
