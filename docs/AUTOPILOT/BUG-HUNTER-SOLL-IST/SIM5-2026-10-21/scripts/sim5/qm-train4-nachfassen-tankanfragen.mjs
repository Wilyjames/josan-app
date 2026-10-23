// SIM5-2026-10-21 · TRAIN QM · PREUVE TRAIN 4 (préparée hors connexion, à
// jouer UNE SEULE FOIS, à l'ouverture du tour de QM, après « STAGING POSÉ
// <bundle> » pour le train 4). Couvre le bouton Nachfassen + la file des
// Tankanfragen ouvertes sous QM, livrés par O1 (commit afd66bc1a,
// origin/sim5/korrektur-o1, lu hors connexion le 23.10).
//
// CE QUE LE CODE DIT (lu, pas deviné) :
//   - Section rendue dans QmUebersicht.jsx (donc sur /qmcockpit), data-anker
//     "qm.nachfassen", titre "Offene Tankanfragen" — UNIQUEMENT les
//     Tankanfragen (art=tankanfrage), PAS Urlaub/Anträge (wartetAuf="haus"
//     seulement pour tankanfrage, voir antwortzeit.js lu au train 3).
//   - Droit : darfSchreiben("nachfassen", …) ; roles.js (SCHREIB_BEREICHE)
//     donne standard=[master, chefin, qm] pour le domaine "nachfassen" —
//     qm DOIT voir le bouton Relancer, pas seulement la file en lecture.
//   - Ancres utiles : qm.nachfassen (section), qm.nachfassen.verweigert
//     (si le droit manquait — ne doit PAS apparaître sous qm),
//     qm.nachfassen.laedt (chargement), qm.nachfassen.liste (liste, à NE
//     JAMAIS capturer en entier), qm.nachfassen.zeile (une ligne, porte le
//     nom — a.maName||a.name||a.maId), qm.nachfassen.alter (pastille d'âge
//     en Werkstunden), qm.nachfassen.ueberfaellig (marquage Überfällig),
//     qm.nachfassen.knopf (bouton Relancer, data-anfrage=<id>),
//     qm.nachfassen.meldung (message après le geste), qm.nachfassen.leer
//     (file vide).
//
// GESTE D'ÉCRITURE : cliquer Relancer appelle nachfassenRepository.nachfassen
// qui écrit SEULEMENT nachgefasstAm (un "dernier regard", pas une décision —
// c'est l'interdit du 22.10 21h05 : « le QM pointe, il ne décide rien »,
// tenu par le banc d'O1 qui interdit nommément annehmen/ablehnen/etc. dans
// cette vue). C'est donc le geste MÊME que ce script doit prouver, pas un
// effet de bord à éviter — MAIS il ne se joue QUE sur une ligne dont le nom
// correspond à un sujet du jeu (règle §0bis) ; sans correspondance, le script
// reste lecture seule et le dit clairement plutôt que de cliquer au hasard.
//
// RÈGLE DE CAPTURE : JAMAIS data-anker="qm.nachfassen.liste" ni son parent en
// plein écran — seule UNE ligne (data-anker="qm.nachfassen.zeile") dont le
// nom correspond à un sujet du jeu peut être capturée, par locator borné.
//
// USAGE : BUILD_ATTENDU="index-XXXXXXXX.js" node qm-train4-nachfassen-tankanfragen.mjs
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

const SUJETS_DU_JEU = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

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
const texteBorne = async (locator, max = 300) =>
  (await locator.innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, max);

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const out = { horodatage_debut_utc: new Date().toISOString(), build_attendu: BUILD_ATTENDU };
  const dir = dossierPreuve("TRAIN4-QM-NACHFASSEN");
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/qmcockpit" });
    const h0 = await attendre(c.page, 60000);
    out.arrive = !!(h0.haus || h0.formular);
    if (!out.arrive) {
      out.ARRET = "Le socle n'a pas chargé — BLOCKED_ENV, créneau rendu sans autre essai.";
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    await c.page.reload({ waitUntil: "load" }).catch(() => {});
    await attendre(c.page, 60000);
    const buildVu = await buildVuSurPage(c.page);
    out.build_servi_vu = buildVu;
    out.build_conforme = buildVu ? buildVu.includes(BUILD_ATTENDU) : null;
    if (!out.build_conforme) {
      out.ARRET = `build_servi vu (${buildVu}) ne correspond pas à ${BUILD_ATTENDU} : arrêt, rien traité comme acquis sur ce build.`;
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // --- Section qm.nachfassen : présence, droit, état ---
    const section = c.page.locator('[data-anker="qm.nachfassen"]');
    out.section_presente = (await section.count().catch(() => 0)) > 0;
    if (!out.section_presente) {
      out.ARRET = "data-anker=\"qm.nachfassen\" absent de l'écran : pas encore posé, ou ancre différente de celle lue en code (afd66bc1a) — à relire avant de conclure à un écart.";
      await c.page.screenshot({ path: join(dir, "0-qmcockpit-section-absente.png"), fullPage: true }).catch(() => {});
      console.log(JSON.stringify(out, null, 2));
      return;
    }
    out.verweigert = (await c.page.locator('[data-anker="qm.nachfassen.verweigert"]').count().catch(() => 0)) > 0;
    out.laedt_encore = (await c.page.locator('[data-anker="qm.nachfassen.laedt"]').count().catch(() => 0)) > 0;
    out.file_vide = (await c.page.locator('[data-anker="qm.nachfassen.leer"]').count().catch(() => 0)) > 0;
    // Capture bornée au titre + état (pas la liste) : zone sûre, pas de personne.
    const entete = c.page.locator('[data-anker="qm.nachfassen"] > .qmu-rest-t').first();
    if (await entete.count().catch(() => 0)) {
      await entete.screenshot({ path: join(dir, "1-nachfassen-entete.png") }).catch(() => {});
    }

    if (out.verweigert) {
      out.ARRET_DROIT = "qm.nachfassen.verweigert affiché : le droit nachfassen manque à l'écran, EN CONTRADICTION avec roles.js (standard=[master,chefin,qm] lu le 23.10 sur origin/sim5/korrektur-o1) — écart potentiel à router, PAS un blanc.";
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // --- Chercher UNE ligne d'un sujet du jeu, jamais la liste entière ---
    let ligneSujet = null, sujetTrouve = null;
    for (const sujet of SUJETS_DU_JEU) {
      const candidate = c.page.locator('[data-anker="qm.nachfassen.zeile"]').filter({ hasText: sujet }).first();
      if (await candidate.count().catch(() => 0)) { ligneSujet = candidate; sujetTrouve = sujet; break; }
    }
    out.sujet_du_jeu_trouve = sujetTrouve;

    if (!ligneSujet) {
      out.constat = "Aucune ligne de qm.nachfassen.zeile ne correspond à un sujet du jeu — soit la file est vide/filtrée, soit les Tankanfragen ouvertes appartiennent à une autre campagne (staging partagé, même prudence que l'incident BLANCS/Unterkunft/créneau-a). AUCUN CLIC TENTÉ : lecture seule par défaut faute de ligne sûre à manipuler.";
      console.log(JSON.stringify(out, null, 2));
      return;
    }

    // --- Ligne trouvée : lecture bornée (âge, überfällig, bouton), capture bornée ---
    out.ligne_extrait = await texteBorne(ligneSujet, 300);
    const agePastille = ligneSujet.locator('[data-anker="qm.nachfassen.alter"]');
    out.age_affiche = (await agePastille.count().catch(() => 0)) ? await texteBorne(agePastille, 100) : null;
    out.ueberfaellig_marque = (await ligneSujet.locator('[data-anker="qm.nachfassen.ueberfaellig"]').count().catch(() => 0)) > 0;
    const bouton = ligneSujet.locator('[data-anker="qm.nachfassen.knopf"]');
    out.bouton_present = (await bouton.count().catch(() => 0)) > 0;
    await ligneSujet.screenshot({ path: join(dir, "2-ligne-sujet-du-jeu.png") }).catch(() => {});

    // --- Le geste lui-même : Relancer, SEULEMENT sur cette ligne sujet-du-jeu ---
    if (out.bouton_present) {
      await bouton.click().catch((e) => { out.clic_erreur = e.message; });
      await c.page.waitForTimeout(1200);
      const meldung = c.page.locator('[data-anker="qm.nachfassen.meldung"]').first();
      out.meldung_apres_clic = (await meldung.count().catch(() => 0)) ? await texteBorne(meldung, 200) : null;
      // Rechargement + relecture de la MÊME ligne pour confirmer l'âge réinitialisé.
      await c.page.reload({ waitUntil: "load" }).catch(() => {});
      await attendre(c.page, 30000);
      await navigieren(c.page, "/qmcockpit");
      await attendre(c.page, 30000);
      const ligneApres = c.page.locator('[data-anker="qm.nachfassen.zeile"]').filter({ hasText: sujetTrouve }).first();
      if (await ligneApres.count().catch(() => 0)) {
        const ageApres = ligneApres.locator('[data-anker="qm.nachfassen.alter"]');
        out.age_affiche_apres_rechargement = (await ageApres.count().catch(() => 0)) ? await texteBorne(ageApres, 100) : null;
        await ligneApres.screenshot({ path: join(dir, "3-ligne-apres-relance-et-reload.png") }).catch(() => {});
      } else {
        out.constat_apres_clic = "La ligne a disparu après rechargement (peut-être close entretemps par ailleurs, ou la liste a changé d'ordre) — pas une anomalie en soi, à lire avec le reste.";
      }
    } else {
      out.constat_bouton = "qm.nachfassen.knopf absent sur cette ligne précise bien que le droit ne soit pas refusé globalement — à relire (peut-être une condition par ligne non lue en code) avant de conclure.";
    }

    out.horodatage_fin_utc = new Date().toISOString();
    console.log(JSON.stringify(out, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
