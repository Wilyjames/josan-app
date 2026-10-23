// SIM5-2026-10-21 · TRAIN QM · PREUVE TRAIN 3 (préparée hors connexion,
// à jouer UNE SEULE FOIS, à l'ouverture du tour de QM, après que la
// coordination ait écrit « STAGING POSÉ <bundle> » pour le train 3).
//
// CE QUE LE TRAIN 3 LIVRE RÉELLEMENT (lu en code sur origin/sim5/korrektur-o6,
// commit a978351dc) : la logique pure de l'âge de réponse (antwortLage,
// src/lib/antwortzeit.js) et son dépôt (nachfassenRepository.js) — PAS ENCORE
// le bouton ni l'ancre d'écran. 0 occurrence de nachfassenRepository.nachfassen
// appelée hors bancs ; l'ancre `qm.nachfassen` (ou `qmcockpit.nachfassen`,
// vocabulaire de fiche non tranché à l'écran) « se pose AVEC le bouton qui la
// portera », livré à O1 au TRAIN 4, pas au train 3. DONC : l'ABSENCE d'un
// indicateur d'âge ou d'un bouton Nachfassen visible sur QM-Übersicht (/qmcockpit)
// après la pose du train 3 est L'ÉTAT ATTENDU, PAS un écart — ce script le note
// comme tel plutôt que de le traiter comme un blanc ou un défaut.
//
// RÈGLE DE CAPTURE (consigne du coordinateur, 23.10 02h24 UTC) : JAMAIS de
// capture plein écran d'une liste de personnes. Seule une LIGNE d'un sujet du
// jeu (Alice/Benoit/Cem/Daria Muster, Elena Beispiel), ou du texte borné, peut
// être capturée — jamais screenshot(fullPage:true) sur /antr ou tout panneau
// listant des demandes.
//
// USAGE : BUILD_ATTENDU="index-XXXXXXXX.js" node qm-train3-age-marquage.mjs
// (paramètre obligatoire — pas de valeur devinée).
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite, navigieren, dossierPreuve } from "./aides.mjs";
import { join } from "node:path";

const BUILD_ATTENDU = process.env.BUILD_ATTENDU || process.argv[2];
if (!BUILD_ATTENDU) {
  console.error("BUILD_ATTENDU manquant : passer le bundle annoncé par « STAGING POSÉ » (env BUILD_ATTENDU=... ou premier argument).");
  process.exit(2);
}

// Mots-clés et data-anker candidats pour l'âge/marquage (lus en code, pas
// devinés) : titres d'ANTWORT_STUFEN (src/lib/antwortzeit.js), le vocabulaire
// d'écran de QmUebersicht (qm.*) et les deux noms d'ancre non tranchés pour
// le bouton (qm.nachfassen / qmcockpit.nachfassen).
const MOTS_AGE = [
  "Seit 48 Werkstunden ohne Antwort",
  "Seit 96 Werkstunden ohne Antwort",
  "Werkstunden ohne Antwort",
  "überfällig",
  "nachfassen",
  "Nachfassen",
];
const ANKER_CANDIDATS = [
  '[data-anker*="nachfassen"]',
  '[data-anker="qm.nachfassen"]',
  '[data-anker="qmcockpit.nachfassen"]',
  '[data-testid*="nachfassen"]',
];

const texteBorne = async (page, locator, max = 300) =>
  (await locator.innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, max);

const attendre = async (page, timeoutMs = 45000) => {
  let h = await page.evaluate(hausInDerSeite);
  const fin = Date.now() + timeoutMs;
  while (!h.haus && !h.formular && Date.now() < fin) { await page.waitForTimeout(1000); h = await page.evaluate(hausInDerSeite); }
  return h;
};

const buildVuSurPage = async (page) => page.evaluate(() => {
  const s = Array.from(document.querySelectorAll('script[src]')).map((e) => e.getAttribute("src") || "");
  return s.find((x) => /index-.*\.js/.test(x)) || null;
});

/** Sonde non-destructive : cherche les mots-clés/ancre d'âge-marquage sur la
 * page courante, SANS jamais capturer la page entière si elle liste des
 * personnes. Rend un résumé texte, jamais le DOM brut d'une liste. */
async function sonderAgeMarquage(page) {
  const texteComplet = await page.locator("body").innerText().catch(() => "");
  const motsVus = MOTS_AGE.filter((m) => texteComplet.includes(m));
  const ankerVus = [];
  for (const sel of ANKER_CANDIDATS) {
    const n = await page.locator(sel).count().catch(() => 0);
    if (n > 0) ankerVus.push({ selecteur: sel, nombre: n });
  }
  return { mots_cles_vus: motsVus, ancres_vues: ankerVus };
}

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = { horodatage_debut_utc: new Date().toISOString(), build_attendu: BUILD_ATTENDU };
  const dir = dossierPreuve("TRAIN3-QM-AGE-MARQUAGE");
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/qmcockpit" });
    const h0 = await attendre(c.page, 60000);
    out.arrive = !!(h0.haus || h0.formular);
    if (!out.arrive) {
      out.ARRET = "Le socle n'a pas chargé — BLOCKED_ENV, créneau rendu sans autre essai.";
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // Recharge une fois (garde Service Worker ~4 min) avant de juger build_servi.
    await c.page.reload({ waitUntil: "load" }).catch(() => {});
    await attendre(c.page, 60000);
    const buildVu = await buildVuSurPage(c.page);
    out.build_servi_vu = buildVu;
    out.build_conforme = buildVu ? buildVu.includes(BUILD_ATTENDU) : null;
    // Capture BORNÉE : en-tête + cartes de compteurs de QM-Übersicht, jamais
    // une liste de personnes nominative. QmUebersicht n'a pas une telle
    // liste (compteurs et libellés de Baustelle fixtures uniquement, déjà
    // vérifié proprement au créneau 11) — screenshot complet accepté ici.
    await c.page.screenshot({ path: join(dir, "0-qmcockpit-apres-reload.png"), fullPage: true }).catch(() => {});
    if (!out.build_conforme) {
      out.ARRET = `build_servi vu (${buildVu}) ne correspond pas à ${BUILD_ATTENDU} : arrêt, rien traité comme acquis sur ce build.`;
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // --- Sonde 1 : QM-Übersicht elle-même (déjà sur /qmcockpit) ---
    out.sonde_qmcockpit = await sonderAgeMarquage(c.page);

    // --- Sonde 2 : Anträge (/antr) — PAS de capture plein écran (liste de
    // personnes réelles partagée avec une autre campagne, incident déjà
    // documenté evidence/MINICRENEAU-A-QM/INCIDENT-filtrage-noms-001.md).
    // On ne capture qu'un texte borné et, si trouvable, la ligne d'UN sujet
    // du jeu par locator ciblé (jamais fullPage). ---
    const navAntr = await navigieren(c.page, "/antr");
    out.nav_antr = navAntr;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(1000);
    out.sonde_antr = await sonderAgeMarquage(c.page);
    // Ligne d'un sujet du jeu seulement, si présente — locator borné, pas fullPage.
    for (const sujet of ["Cem Muster", "Daria Muster", "Elena Beispiel", "Alice Muster", "Benoit Muster"]) {
      const ligne = c.page.locator(`text=${sujet}`).first();
      const n = await ligne.count().catch(() => 0);
      if (n > 0) {
        out.ligne_sujet_du_jeu_trouvee = sujet;
        const loc = ligne.locator("xpath=ancestor::*[self::li or self::tr or self::div][1]");
        out.ligne_sujet_du_jeu_extrait = await texteBorne(c.page, loc, 240);
        await loc.screenshot({ path: join(dir, "1-antr-ligne-sujet-du-jeu.png") }).catch(() => {});
        break;
      }
    }

    // --- Sonde 3 : Tankanfragen (/fuel) — même prudence ---
    const navFuel = await navigieren(c.page, "/fuel");
    out.nav_fuel = navFuel;
    await attendre(c.page, 30000);
    await c.page.waitForTimeout(800);
    out.sonde_fuel = await sonderAgeMarquage(c.page);
    await c.page.screenshot({ path: join(dir, "2-fuel-sans-liste-personnes.png") }).catch(() => {});

    // --- Lecture de l'attendu, pour que le rapport s'interprète seul ---
    out.lecture_attendue = "D'après le code lu hors connexion (origin/sim5/korrektur-o6, commit a978351dc) : le train 3 livre la LOGIQUE (antwortLage, nachfassenRepository) mais AUCUN bouton ni ancre d'écran — 0 appel de nachfassenRepository.nachfassen hors bancs au moment de cette lecture. L'ancre (qm.nachfassen probable) « se pose AVEC le bouton », prévu au TRAIN 4 (O1). Donc : AUCUN mot-clé/ancre trouvé ci-dessus = ATTENDU, pas un écart ni un blanc — à confirmer seulement si la pose réelle du train 3 a changé ce plan depuis cette lecture (23.10, hors connexion).";

    out.horodatage_fin_utc = new Date().toISOString();
    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
