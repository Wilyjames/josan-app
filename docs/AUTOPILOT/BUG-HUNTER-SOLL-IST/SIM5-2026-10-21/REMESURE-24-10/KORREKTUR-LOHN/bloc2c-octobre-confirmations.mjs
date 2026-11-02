// ============================================================
//  SIM5 · KORREKTUR-LOHN · BLOC 2 b — CE QUI MANQUE, DANS LES MOTS DE L'APP
//
//  JE CORRIGE D'ABORD UNE CHOSE QUE J'AI ÉCRITE. Mon blanc
//  BLANC-KORREKTUR-LOHN-S15-AUCUNE-SCHICHT-01 dit : « les Schichten de
//  l'exercice n'existent dans AUCUNE semaine ». C'est FAUX, et je viens de le
//  mesurer : le Wochenplan porte **38 cartes en KW45** et **64 en KW44**, avec
//  la marque « ⛔ 38 Schichten unvollständig ». Je l'avais conclu de deux
//  écrans qui ne montrent que le CONFIRMABLE (`/unbest`, « Keine Schichten in
//  dieser Woche ») et du Lohn — jamais du Wochenplan lui-même, qui est
//  l'écran où une Schicht EXISTE. Troisième fois que je conclus de l'absence
//  sur un écran à l'absence dans la donnée ; cette fois-ci je le prends sur
//  moi avant que quiconque ait agi dessus.
//
//  ET MON COMPTE NE PEUT PAS POSER : l'écran dit « Nur Lesen » pour
//  p-rolle-lohn. KW44 dit en plus « Prüfungsschein » — le mur de
//  qualifications que la ligne sim5-kw45-deblocage a nommé ce matin, et que je
//  retrouve ici depuis une surface indépendante de la sienne.
//
//  DONC LA BONNE QUESTION N'EST PLUS « qui pose S028 » MAIS « que manque-t-il
//  à ces 38 Schichten pour que la paie les voie ? » — et l'app le dit
//  elle-même, dans trois prises que je n'ai pas à interpréter :
//   · `wochenplan.luecken` porte un aria-label « Unvollständig: <raisons> » ;
//   · la carte sans personne porte `.wm-crew-leer` → « Noch niemand
//     eingeplant » ; une ligne sans nom porte « offen » ;
//   · `wochenplan.fuss` porte `.wm-conf` = « confirmés / nommés ».
//
//  Si les 38 cartes sont des créneaux SANS PERSONNE, alors S028 (l'affectation)
//  est bien l'étape manquante, elle demande un compte qui n'est pas le mien, et
//  mon blanc se reformule juste au lieu d'être faux. Si elles sont peuplées
//  mais non confirmées, la cause est la porte de confirmation et je peux la
//  mesurer seul. Les deux réponses sont utiles ; aucune n'est supposée.
//
//  LECTURE SEULE. Masquage : ni nom de personne, ni Baustelle — des COMPTES et
//  les raisons telles que l'app les écrit.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const SEMAINES = ["kw40-2026", "kw41-2026", "kw42-2026", "kw43-2026"];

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

  for (const sem of SEMAINES) {
    await ankommen(page, STAGING, `/plan/${sem}`, { timeoutMs: 90000 });
    await page.waitForTimeout(11000);
    r.build_servi = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });
    r.par_semaine[sem] = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll('[data-anker="wochenplan.karte"]')];
      const raisons = {}, conf = {}, etats = {};
      let sans_personne = 0, avec_personne = 0, lignes_offen = 0, lignes_nommees = 0;
      for (const c of cartes) {
        if (c.querySelector(".wm-crew-leer")) sans_personne++;
        else if (c.querySelector('[data-anker="wochenplan.besetzung"]')) {
          avec_personne++;
          for (const l of c.querySelectorAll('[data-anker="wochenplan.besetzung"] .wm-crow')) {
            if (l.classList.contains("offen")) lignes_offen++; else lignes_nommees++;
          }
        }
        const l = c.querySelector('[data-anker="wochenplan.luecken"]');
        if (l) {
          const a = l.getAttribute("aria-label") || "";
          // « Unvollständig: a, b, c » — on garde les RAISONS, pas la carte
          const apres = a.split(":").slice(1).join(":").trim();
          for (const raison of apres.split(",").map((x) => x.trim()).filter(Boolean)) raisons[raison] = (raisons[raison] || 0) + 1;
        }
        const f = c.querySelector(".wm-conf");
        if (f) { const t = (f.textContent || "").trim(); conf[t] = (conf[t] || 0) + 1; }
        const st = c.querySelector(".wm-state");
        const lbl = st ? (st.getAttribute("title") || st.getAttribute("aria-label") || "?") : "— sans pastille de statut —";
        etats[lbl] = (etats[lbl] || 0) + 1;
      }
      const bod = document.body.innerText || "";
      return {
        nb_cartes: cartes.length,
        cartes_SANS_personne: sans_personne, cartes_AVEC_personne: avec_personne,
        lignes_de_poste_offen: lignes_offen, lignes_de_poste_nommees: lignes_nommees,
        raisons_d_incompletude: raisons,
        confirmations_confd_sur_nommes: conf,
        statuts_des_cartes: etats,
        bandeau_incomplet: (bod.match(/⛔\s*\d+\s*Schichten unvollständig/) || [])[0] || null,
        mots_de_refus: ["Nur Lesen", "Prüfungsschein", "Qualifikation", "keine Berechtigung", "gesperrt"].filter((m) => bod.includes(m)),
      };
    });
  }

  const resultat = {
    schema: "sim5-korrektur-lohn-bloc2c-octobre-confirmations-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(),
    correction_que_je_porte_sur_mon_propre_blanc: "BLANC-KORREKTUR-LOHN-S15-AUCUNE-SCHICHT-01 affirme que « les Schichten de l'exercice n'existent dans AUCUNE semaine ». C'est FAUX : le Wochenplan en porte 38 en KW45 et 64 en KW44. Je l'avais conclu d'écrans qui ne montrent que le CONFIRMABLE (/unbest, /durchfuehrung) et du Lohn, jamais du Wochenplan — l'écran où une Schicht existe. Le blanc se reformule, il ne disparaît pas",
    mon_compte_ne_peut_pas_poser: "l'écran du Wochenplan porte « Nur Lesen » pour p-rolle-lohn ; S028 demande donc bien un compte qui n'est pas le mien",
    corroboration_independante: "KW44 porte le mot « Prüfungsschein » — le mur de qualifications nommé ce matin par la ligne sim5-kw45-deblocage (défaut de persistance ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10), retrouvé ici depuis une surface indépendante de la sienne",
    masquage: "ni nom de personne ni Baustelle : des comptes, et les raisons telles que l'app les écrit dans ses aria-label",
    ...r, ecritures_de_donnee_de_ce_run: 0, journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/23-bloc2c-octobre-confirmations.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/23-bloc2c-octobre-confirmations.json`);
  console.log(JSON.stringify(r, null, 1).slice(0, 7000));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally { await browser.close().catch(() => {}); }
