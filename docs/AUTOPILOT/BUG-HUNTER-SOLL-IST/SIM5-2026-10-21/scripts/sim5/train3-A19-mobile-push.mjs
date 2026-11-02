// ============================================================
//  SIM5-2026-10-21 · S1-ma, A19 — PRÉPARATION train 3 (écrit ~23.10 02h25
//  UTC réel, SANS CONNEXION — vérifié par `node --check` SEULEMENT, à jouer
//  seulement APRÈS « POSE FAITE » du train 3 sur le STAGING).
//
//  Mandat original (relais coordinateur, assigné à S1-ma, reporté « après
//  la pose du train 3 ») : émulation mobile — accepter l'invite de
//  notification push → vérifier que l'appareil s'enregistre côté serveur →
//  vérifier qu'un essai de push part et arrive.
//
//  ÉMULATION MOBILE : la convention DÉJÀ ÉTABLIE de cette campagne (lue
//  dans docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/sim5/
//  aides.mjs#largeur375, commentaire : « 375 est LA largeur de mesure par
//  défaut de cette campagne ») est une largeur de viewport 375×812,
//  PAS un changement de user-agent/isMobile (`comptes.mjs#ouvrirCompte` ne
//  prend qu'un `viewport` en option — je réutilise ce qui existe, je ne
//  modifie pas ce module partagé pour ce seul script). Réutilisée ici telle
//  quelle, sans réinvention.
//
//  « Accepter l'invite » et « un push arrive » : même mécanique que
//  train3-notify-push-essai.mjs (push-essai-aides.mjs, lu en détail là-bas)
//  — ce script-ci EST la preuve A19, le premier est la preuve « notify »
//  demandée en plus par le coordinateur ; les deux se jouent sur le MÊME
//  mandat (mandat combiné, deux comptes recommandés pour ne pas confondre
//  les deux preuves dans une seule connexion-si-possible, sinon le même
//  compte suffit : aucune donnée d'un tiers n'est en jeu dans les deux cas).
//
//  Étapes jouées, UNE SEULE connexion :
//    0) build_servi == BUILD_ATTENDU (paramètre, jamais codé en dur).
//    1) largeur375() -- émulation mobile (convention de la maison).
//    2) Permission « notifications » accordée -- « accepter l'invite »
//       (équivalent headless, doctrine dans push-essai-aides.mjs).
//    3) Profil → BENACHRICHTIGUNGEN → activer : preuve d'ENREGISTREMENT
//       CÔTÉ SERVEUR = l'écriture réseau (push_subscriptions, statut
//       200/201) vue par journalEcrituresPoser, PAS une supposition.
//    4) Testbenachrichtigung senden → texte RÉELLEMENT reçu
//       (reg.getNotifications(), public/sw.js#showNotification).
//
//  Usage : node train3-A19-mobile-push.mjs <BUILD_ATTENDU> [compte]
// ============================================================
import { chromium } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium, STAGING } from "./comptes.mjs";
import { dossierPreuve, journalEcrituresPoser, largeur375 } from "./aides.mjs";
import { supabaseHosts } from "./garde-reseau.mjs";
import { accorderNotifPermission, activerPushSiBesoin, envoyerTestEtLireRecu, lireEtatPush } from "./push-essai-aides.mjs";
import { fensterSchliessen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const BUILD_ATTENDU = process.argv[2];
const COMPTE = process.argv[3] || "p-sim5-m02"; // m01 réservé au script « notify » (comptes distincts, pas obligatoire mais plus clair)
if (!BUILD_ATTENDU) {
  console.error("Usage : node train3-A19-mobile-push.mjs <BUILD_ATTENDU> [compte]");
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
  const r = { quand_reel_utc: heureReelle(), compte: COMPTE, build_attendu: BUILD_ATTENDU, mandat: "A19", etapes: {} };
  const c = await ouvrirCompte(browser, COMPTE, { pfad: "/" });
  const ecritures = [];
  const off = journalEcrituresPoser(c.context, ecritures, { hoteStagingSupabase: hotes.staging });
  const dir = dossierPreuve("TRAIN3-A19-" + COMPTE);
  try {
    await largeur375(c.context, c.page);
    r.etapes.emulation_mobile = { viewport: "375x812 (convention aides.mjs#largeur375)" };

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

    // --- Étape 2 : « accepter l'invite » (équivalent headless) ---
    await accorderNotifPermission(c.context, STAGING);
    r.etapes.invite_acceptee = { accordee_pour_origin: STAGING, heure_reelle: heureReelle() };

    // --- Étape 3 : Profil → BENACHRICHTIGUNGEN → activer, preuve d'enregistrement serveur ---
    const navProfil = await cliquerOnglet(c.page, "ma-tab-profil");
    r.etapes.profil_nav = { nav: navProfil, heure_reelle: heureReelle() };
    if (!navProfil.ok) {
      r.arret = "navigation Profil refusée (timeout) -- impossible d'atteindre la carte BENACHRICHTIGUNGEN.";
    } else {
      await c.page.waitForTimeout(1000);
      r.etapes.etat_initial = await lireEtatPush(c.page);
      const activation = await activerPushSiBesoin(c.page);
      r.etapes.activation = activation;
      await c.page.locator('[data-anker="ma-profil.benachrichtigungen"]').first().screenshot({ path: join(dir, "benachrichtigungen-mobile-apres-activation.png") }).catch(() => {});

      if (!activation.ok) {
        r.arret = `A19 BLOQUÉ : activation du push non confirmée (${activation.grund || "etat_apres=" + activation.etat_apres}) -- « l'appareil s'enregistre côté serveur » non prouvé, essai de push non tenté.`;
      } else {
        // « vérifier que l'appareil s'enregistre côté serveur » = l'écriture
        // réseau RÉELLE (statut HTTP), jamais seulement le chip « aktiv »
        // (qui pourrait mentir si la relecture ci-dessus était en cache).
        const ecritureVue = ecritures.find((e) => /push/i.test(e.chemin || "") && [200, 201].includes(e.statut));
        r.etapes.A19_appareil_enregistre = {
          ok: !!ecritureVue,
          preuve: ecritureVue ? { methode: ecritureVue.methode, chemin: ecritureVue.chemin, statut: ecritureVue.statut } : null,
          grund: ecritureVue ? null : "aucune écriture réseau vers un chemin contenant « push » (200/201) n'a été journalisée -- le chip « aktiv » seul ne suffit pas comme preuve d'enregistrement serveur",
        };

        // --- Étape 4 : « vérifier qu'un essai de push part et arrive » ---
        const essai = await envoyerTestEtLireRecu(c.page);
        r.etapes.A19_push_arrive = essai;
      }
    }

    r.ecritures = ecritures;
    const okAppareil = r.etapes.A19_appareil_enregistre && r.etapes.A19_appareil_enregistre.ok;
    const okPush = r.etapes.A19_push_arrive && r.etapes.A19_push_arrive.ok;
    r.conclusion = (okAppareil && okPush)
      ? `A19 PASS : appareil enregistré (${JSON.stringify(r.etapes.A19_appareil_enregistre.preuve)}), push reçu « ${r.etapes.A19_push_arrive.titre} » / « ${r.etapes.A19_push_arrive.corps_jusqu_a_160} » en ${r.etapes.A19_push_arrive.attente_ms} ms.`
      : (r.arret || `A19 INCOMPLET : appareil=${okAppareil} push=${okPush} -- voir etapes.* pour le detail.`);
  } catch (e) { r.erreur_fatale = e.message; r.ecritures = ecritures; }
  finally { off(); await fermerCompte(c); await browser.close().catch(() => {}); }

  mkdirSync(dir, { recursive: true });
  const pfad = join(dir, `mesure-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(pfad, JSON.stringify(r, null, 2) + "\n");
  console.log("ECRIT:", pfad);
  console.log(JSON.stringify(r, null, 2));
}
main().catch((e) => { console.error("ECHEC FATAL", e); process.exit(2); });
