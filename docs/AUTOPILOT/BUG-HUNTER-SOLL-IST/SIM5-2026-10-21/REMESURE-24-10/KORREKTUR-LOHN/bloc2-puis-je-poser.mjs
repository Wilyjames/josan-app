// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 2 — AI-JE LE DROIT DE POSER, MOI ?
//
//  le propriétaire m'a signé l'autorisation de semer sur staging et de faire S028.
//  Avant d'ouvrir le compte d'une AUTRE ligne, je vérifie ce que le MIEN peut
//  faire — parce que la porte des comptes ne refuse pas par formalisme :
//  « le refresh token Supabase tourne à chaque chargement : deux sessions sur
//  un compte se déconnectent mutuellement » (porte-s3.mjs:63). Ouvrir
//  p-rolle-einsatzleiter pourrait déconnecter une session VIVANTE : S1 a
//  poussé il y a sept heures (origin/sim5-remesure-s1@08a39f44d, 02:44) et une
//  ligne « sim5-kw45-deblocage » a poussé à 09:03, trente minutes avant moi.
//
//  ET CE QUE CETTE LIGNE A RENDU CHANGE MA QUESTION. Son verdict du 25.10 :
//  la KW45 blanche n'est PAS un trou de fixture, c'est le symptôme terminal du
//  défaut de persistance déjà déclaré (ABW-S013-S017-S019-S020-PERSISTANCE-
//  RECONFIRME-24-10 : `dokumentSpeichern` → `sSet` → storage.js:711 —
//  Speichern cliqué, aucun toast, ZÉRO requête réseau). Elle a ARRÊTÉ son
//  semis pour ne pas fabriquer un « faux vert » : une KW45 verte dans un état
//  qu'aucun utilisateur réel ne peut atteindre.
//
//  CE QUE JE RETIENS, ET CE QUE JE DISTINGUE. Je ne sème pas de qualifications
//  (elle a raison : la source n'en prescrit aucune, et ce serait inventer la
//  sortie d'une étape mesurée). Mais le scénario n°15 est un exercice de PAIE
//  dont la source laisse les valeurs au choix de l'équipe (p.1 : « Choisissez
//  vos personnes, vos dates, vos montants et vos pièces d'exercice ») : poser
//  des Schichten de statuts variés pour mesurer ce qu'elles paient n'est pas
//  masquer un défaut du chemin DOCUMENT, c'est choisir des valeurs d'exercice.
//  Deux chemins différents : le défaut déclaré est sur `dokumentSpeichern` ;
//  mes 15 écritures de paie du 24.10 ont persisté à travers rechargement sur
//  `setStammdaten` → PATCH /rest/v1/app_state. Je ne les confonds pas.
//
//  DONC, SANS ÉCRIRE : le Wochenplan m'est-il ouvert, le Kasten se monte-t-il,
//  les prises `k2-*` apparaissent-elles, et si l'écran refuse — AVEC QUEL
//  MOTIF ? Un refus motivé est une mesure ; c'est même la conduite que la
//  source prescrit (p.2 : « notez simplement le repère de l'étape et ce qui
//  bloque »).
//
//  LECTURE SEULE, STRICTEMENT. Aucune écriture, aucun champ rempli, aucun
//  Speichern. Masquage : des tiers, ni nom ni montant.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const SEMAINES = ["kw45-2026", "kw44-2026"];

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
const r = { par_semaine: {} };
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: "S2", melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (q) => journalPage.requetes_echouees.push({ methode: q.method(), url: q.url().split("?")[0], echec: (q.failure() || {}).errorText }));
  // Toute écriture éventuelle serait vue ici : ce run doit en compter ZÉRO.
  const ecrituresVues = [];
  page.on("request", (q) => { if (["POST", "PATCH", "PUT", "DELETE"].includes(q.method()) && /\/rest\/v1\//.test(q.url())) ecrituresVues.push({ methode: q.method(), url: q.url().split("?")[0] }); });

  for (const sem of SEMAINES) {
    const arr = await ankommen(page, STAGING, `/plan/${sem}`, { timeoutMs: 90000 });
    await page.waitForTimeout(10000);
    const bloc = { arrivee: arr };
    bloc.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
    bloc.etat = await page.evaluate(() => {
      const bod = document.body.innerText || "";
      return {
        titres: [...document.querySelectorAll(".sec-t")].map((e) => e.textContent.trim()).slice(0, 6),
        cartes_wochenplan: document.querySelectorAll('[data-anker="wochenplan.karte"]').length,
        prises_k2_avant_clic: document.querySelectorAll('[data-anker^="k2-"]').length,
        semaine_vide: /Keine Schichten in dieser Woche/.test(bod),
        mots_de_refus: ["nur lesen", "Nur Lesen", "keine Berechtigung", "nicht berechtigt", "gesperrt", "Schreibrechte", "Qualifikation", "Prüfungsschein", "fehlt", "blockiert"].filter((m) => bod.includes(m)),
        boutons_d_ecriture: [...document.querySelectorAll("button")].map((b) => ({ t: (b.textContent || "").trim().slice(0, 30), off: !!b.disabled }))
          .filter((b) => /Speichern|Neu|Schicht|Hinzu|\+/.test(b.t)).slice(0, 10),
      };
    });
    // Monter le Kasten — un CLIC D'AFFICHAGE, pas une écriture (le geste que S1 a documenté).
    if (bloc.etat.cartes_wochenplan) {
      await page.evaluate(() => { const c = document.querySelector('[data-anker="wochenplan.karte"]'); if (c) c.click(); });
      await page.waitForTimeout(5000);
      bloc.apres_montage_du_kasten = await page.evaluate(() => {
        const k2 = [...document.querySelectorAll('[data-anker^="k2-"]')];
        return {
          prises_k2: k2.length,
          ancres_distinctes: [...new Set(k2.map((e) => e.getAttribute("data-anker")))],
          premier_champ: k2[0] ? { ancre: k2[0].getAttribute("data-anker"), tag: k2[0].tagName.toLowerCase(), desactive: !!k2[0].disabled, lecture_seule: !!k2[0].readOnly, valeur: k2[0].value !== undefined ? String(k2[0].value).slice(0, 30) : null } : null,
          combien_desactives: k2.filter((e) => e.disabled || e.readOnly).length,
          nb_lignes_vides: k2.filter((e) => e.value === "").length,
        };
      });
    }
    r.par_semaine[sem] = bloc;
  }
  r.ecritures_reseau_observees = ecrituresVues;

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc2-droit-de-poser-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    question: "Mon propre compte peut-il poser une Schicht au Wochenplan ? Si oui, je sème le scénario n°15 sans ouvrir le compte de personne. Si non, l'écran doit me dire AVEC QUEL MOTIF.",
    pourquoi_cette_question_avant_S028: "la porte des comptes refuse pour une raison matérielle (porte-s3.mjs:63 : deux sessions sur un compte se déconnectent mutuellement) et S1 n'est PAS dormante — elle a poussé à 02:44 aujourd'hui, et la ligne sim5-kw45-deblocage à 09:03",
    ce_que_je_ne_semerai_pas: "aucune qualification Verwaltung : la ligne sim5-kw45-deblocage a prouvé que la source n'en prescrit aucune et que la table vide EST le défaut de persistance déjà déclaré. Semer là serait un faux vert. Je ne confonds pas ce chemin (dokumentSpeichern → sSet → storage.js:711, zéro requête) avec celui de mes 15 écritures de paie du 24.10 (setStammdaten → PATCH /rest/v1/app_state), qui ont persisté à travers rechargement",
    ...r, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/21-bloc2-puis-je-poser.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/21-bloc2-puis-je-poser.json`);
  console.log(JSON.stringify(r, null, 1).slice(0, 7000));
  console.log("écritures réseau observées (doit être 0):", ecrituresVues.length);
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
