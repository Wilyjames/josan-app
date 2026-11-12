// ============================================================
//  SIM5 · KORREKTUR-LOHN · ⑦ LA LIGNE ③ MESURÉE SUR LES DONNÉES RÉELLES
//
//  Décision de le propriétaire du 25.10 (source primaire : branche
//  `d2-decision-ligne3` @ 1ae75edb8, DECISIONS/LIGNE-3-….md, verbatim) : une
//  Schicht confirmée non réalisée se résout TOUJOURS en l'un de TROIS états —
//  storniert : 0 · Ausfallschicht unbezahlt : 0 · Ausfallschicht bezahlt :
//  payée SANS Zuschläge. Pas de quatrième cas.
//
//  POURQUOI JE NE MESURE PAS CE QUE LA SECTION « CONSÉQUENCES » DE CE
//  DOCUMENT DEMANDE, TEL QUEL. Elle dit : « le comportement actuel de
//  statusWirkung — payer PLEIN une Schicht confirmée non réalisée restée dans
//  son état brut — est un ÉCART ». Cette phrase n'est pas de le propriétaire (son
//  verbatim ne parle pas de code) : c'est une conséquence tirée de MON
//  RENDU — et de la phrase que j'y avais écrite PUIS RÉTRACTÉE. Mesurer un
//  « statusWirkung qui paie plein une Schicht non réalisée » serait mesurer
//  un fantôme, parce que la règle existe et qu'elle est AILLEURS :
//
//    src/lib/woche.js:835-847 —
//      const dst = durchfuehrungStatus(week.tag, name, bi, d, pi);
//      const nd  = dst === "nicht_durchgefuehrt";
//      const basis = nd ? NICHT_DURCHGEFUEHRT : statusWirkung(D.status);
//
//  Un constat `nicht_durchgefuehrt` donne donc bien 0 (NICHT_DURCHGEFUEHRT,
//  woche.js:59, Wortlaut du 24.07). MAIS `durchfuehrungStatus` rend
//  « offen » quand PERSONNE N'A RIEN POSÉ (woche.js:53), et « offen » tombe
//  dans `statusWirkung(D.status)` — qui, sans statut, paie PLEIN, Zuschläge
//  compris.
//
//  L'ÉCART RÉEL EST DONC CELUI-CI, et il est plus précis que celui qu'on m'a
//  demandé de mesurer : **une Schicht confirmée, passée, dont personne n'a
//  constaté la réalisation et qui ne porte aucun statut, est payée PLEIN** —
//  alors que la décision dit « TOUJOURS l'un des trois ». Ce n'est pas une
//  règle absente : c'est une résolution qui n'est pas FORCÉE.
//
//  Et la maison connaît déjà cette famille : le commentaire de woche.js:837-845
//  raconte que la règle du Prüfassistent testait `durchgefuehrt === false` sur
//  un champ construit NULLE PART, si bien qu'« un mois plein d'heures que
//  l'Einsatzleitung n'avait jamais constatées se clôturait sans un mot ».
//  D'où la question à mesurer : ce garde-fou parle-t-il, aujourd'hui, sur
//  octobre 2026 ?
//
//  CE QUE CE SCRIPT MESURE, et ça ne demande NI S028 NI mes cinq sujets :
//   ① le PRÜFASSISTENT d'octobre : dit-il quelque chose des heures non
//      constatées ? (son propre texte : « Nur die Auffälligkeiten ») ;
//   ② les 16 lignes du Lohn-Monat d'octobre, DÉPLIÉES : pour chaque ligne de
//      détail, le libellé de Wirkung (`· Ausfall · bezahlt`, `· Nicht
//      durchgeführt`, `· Storniert`, ou rien) et sa colonne Zuschläge. Cela
//      répond directement à la seconde demande — « la branche Ausfallschicht
//      bezahlt paie-t-elle des Zuschläge aujourd'hui ? » — sur des euros
//      réels, et non sur une lecture de code.
//
//  MASQUAGE STRICT. Ce sont les lignes de TIERS (mes cinq sujets n'ont aucune
//  ligne). Je n'enregistre donc AUCUN nom, AUCUNE Baustelle, AUCUN euro
//  individuel : seulement des LIBELLÉS de Wirkung, des COMPTES, et pour les
//  Zuschläge un booléen « vide ou non ». Un agrégat ne nomme personne.
//
//  LECTURE SEULE. Les seuls clics déplient des lignes.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../../scripts/sim5/comptes.mjs";
import { ouvrirCompteS3, STAGING } from "../../scripts/s3/porte-s3.mjs";
import { ankommen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const SORTIE = "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/REMESURE-24-10/KORREKTUR-LOHN";
const LIGNE_GARDE = "S2";

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
const abandonsGarde = [];
const journalPage = { console_erreurs: [], requetes_echouees: [] };
try {
  const { page } = await ouvrirCompteS3(browser, "p-rolle-lohn", {
    ligne: LIGNE_GARDE, melde: (n) => abandonsGarde.push({ methode: n.methode, host: n.host, chemin: n.pfad }),
  });
  page.on("console", (m) => { if (m.type() === "error") journalPage.console_erreurs.push(m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => journalPage.requetes_echouees.push({ methode: r.method(), url: r.url().split("?")[0], echec: (r.failure() || {}).errorText }));

  const arr = await ankommen(page, STAGING, "/lohnauto", { timeoutMs: 90000 });
  await page.waitForTimeout(10000);
  const build = await page.evaluate(() => { const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || "")); return s ? s.split("/").pop() : null; });

  // ---------- ① LE PRÜFASSISTENT : parle-t-il des heures non constatées ? ----------
  // On ne garde que la FORME de chaque alerte : sa sévérité et sa phrase de
  // RÈGLE, jamais le nom qu'elle cite. Les phrases de ce panneau nomment des
  // Mitarbeiter (« jede Zeile nennt den Mitarbeiter ») : on les réduit donc à
  // leur motif, en coupant tout ce qui suit le premier « : ».
  const pruef = await page.evaluate(() => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => /PRÜFASSISTENT/.test((s.querySelector(".sec-t") || {}).textContent || ""));
    if (!sec) return { present: false };
    const lignes = [...sec.querySelectorAll("tbody tr, li, .karte, [class*='zeile']")];
    const motifs = {};
    for (const l of lignes) {
      const t = (l.textContent || "").trim().replace(/\s+/g, " ");
      if (!t) continue;
      const motif = t.split(":")[0].slice(0, 90);
      motifs[motif] = (motifs[motif] || 0) + 1;
    }
    return {
      present: true,
      titre: (sec.querySelector(".sec-t") || {}).textContent.trim(),
      nb_lignes: lignes.length,
      motifs_sans_nom: motifs,
      // Le vocabulaire du constat, cherché dans la section entière.
      parle_de_constat: /durchgef|konstat|nicht durchgef|Nachweis der Durchf/i.test(sec.textContent || ""),
      phrases_de_regle: [...sec.querySelectorAll(".hint")].map((e) => e.textContent.trim().replace(/\s+/g, " ").slice(0, 240)).slice(0, 4),
    };
  });

  // ---------- ② LES 16 LIGNES DÉPLIÉES : libellés de Wirkung et Zuschläge ----------
  const nbLignes = await page.evaluate(() => document.querySelectorAll('[data-anker="lohn.monat-zeile"]').length);
  for (let i = 0; i < nbLignes; i++) {
    const ouvert = await page.evaluate((k) => {
      const tr = document.querySelectorAll('[data-anker="lohn.monat-zeile"]')[k];
      if (!tr) return false;
      if (/▴/.test(tr.textContent || "")) return true;
      tr.setAttribute("data-s15-open", "1"); return "aOuvrir";
    }, i);
    if (ouvert === "aOuvrir") { await page.click('[data-s15-open="1"]').catch(() => {}); await page.waitForTimeout(900); await page.evaluate(() => document.querySelectorAll("[data-s15-open]").forEach((e) => e.removeAttribute("data-s15-open"))); }
  }
  await page.waitForTimeout(3000);
  const agregat = await page.evaluate(() => {
    const det = [...document.querySelectorAll("tr.lm-det")];
    const parLibelle = {};
    let sansLibelle = 0, total = 0;
    for (const tr of det) {
      const cells = {};
      for (const td of tr.children) { const l = td.getAttribute("data-lbl"); if (l) cells[l] = (td.textContent || "").trim().replace(/\s+/g, " "); }
      const premier = Object.keys(cells).find((k) => /Datum/.test(k));
      if (!premier) continue;
      total++;
      // « Mo 05.10.2026 · Baustelle · <libellé de Wirkung> » : on ne prend QUE
      // le dernier segment, le libellé — jamais la date ni la Baustelle.
      const seg = cells[premier].split("·").map((x) => x.trim());
      const lib = seg.length >= 3 ? seg.slice(2).join(" · ") : "";
      const zus = Object.keys(cells).find((k) => /Zuschl/.test(k));
      const zusVide = zus ? (cells[zus] === "–" || cells[zus] === "-" || cells[zus] === "") : null;
      if (!lib) { sansLibelle++; continue; }
      const e = parLibelle[lib] || (parLibelle[lib] = { lignes: 0, zuschlaege_vides: 0, zuschlaege_non_vides: 0 });
      e.lignes++;
      if (zusVide === true) e.zuschlaege_vides++; else if (zusVide === false) e.zuschlaege_non_vides++;
    }
    return { nb_lignes_de_detail: total, lignes_sans_libelle_de_wirkung: sansLibelle, par_libelle: parLibelle };
  });

  const ausfallBezahlt = Object.entries(agregat.par_libelle).find(([k]) => /Ausfall/i.test(k) && /bezahlt/i.test(k) && !/unbezahlt/i.test(k));
  const verdictZuschlaege = !ausfallBezahlt
    ? "NON MESURABLE — aucune ligne « Ausfall · bezahlt » dans les 16 lignes d'octobre : la branche n'a pas d'instance ici. Reste un blanc, à fermer par un semis (hors de mon compte)."
    : (ausfallBezahlt[1].zuschlaege_non_vides === 0
      ? `CONFORME — les ${ausfallBezahlt[1].lignes} ligne(s) « ${ausfallBezahlt[0]} » ont TOUTES une colonne Zuschläge vide, comme la décision l'exige`
      : `ÉCART — ${ausfallBezahlt[1].zuschlaege_non_vides} ligne(s) « ${ausfallBezahlt[0]} » portent des Zuschläge, alors que la décision du 25.10 dit « SANS Zuschläge »`);

  const resultat = {
    schema: "sim5-korrektur-lohn-ligne3-reelle-v1", ligne: "KORREKTUR-LOHN", konto: "p-rolle-lohn",
    niveau_preuve: "BROWSER_STAGING", staging: STAGING, t0: new Date().toISOString(), build_servi: build,
    decision_source_primaire: "origin/d2-decision-ligne3 @ 1ae75edb8 — DECISIONS/LIGNE-3-SCHICHT-CONFIRMEE-NON-REALISEE.md (verbatim de le propriétaire, 25.10 ~08h05 UTC)",
    ce_que_je_ne_mesure_pas_et_pourquoi: "la section « Conséquences » de ce document demande de mesurer « statusWirkung paie PLEIN une Schicht confirmée non réalisée ». Cette phrase n'est pas de le propriétaire et elle est bâtie sur une affirmation de MON RENDU que j'ai RÉTRACTÉE : la règle existe, en amont, dans la Durchführung (woche.js:835-847 + NICHT_DURCHGEFUEHRT, woche.js:59, Wortlaut 24.07). Mesurer cela serait mesurer un fantôme.",
    ecart_reformule: "une Schicht confirmée, passée, SANS constat (durchfuehrungStatus rend « offen », woche.js:53) et SANS statut est payée PLEIN, Zuschläge compris — alors que la décision dit « se résout TOUJOURS en l'un des trois ». La règle n'est pas absente : la RÉSOLUTION n'est pas forcée. Famille déjà connue de la maison : woche.js:837-845 raconte un garde-fou du Prüfassistent dormant depuis sa naissance, qui laissait « un mois plein d'heures jamais constatées se clôturer sans un mot ».",
    arrivee: arr,
    pruefassistent_octobre: pruef,
    lohn_monat_octobre_deplie: agregat,
    verdict_zuschlaege_ausfall_bezahlt: verdictZuschlaege,
    masquage: "aucun nom, aucune Baustelle, aucun euro individuel : seuls des libellés de Wirkung, des comptes, et pour les Zuschläge un booléen vide/non-vide. Les motifs du Prüfassistent sont coupés au premier « : » pour ne pas emporter les noms qu'il cite.",
    ecritures_de_donnee_de_ce_run: 0,
    journal_page: journalPage, abandons_garde_reseau: abandonsGarde,
  };
  mkdirSync(SORTIE, { recursive: true });
  writeFileSync(`${SORTIE}/12-ligne3-mesure-reelle.json`, JSON.stringify(resultat, null, 1), "utf8");
  console.log("écrit:", `${SORTIE}/12-ligne3-mesure-reelle.json`);
  console.log(JSON.stringify({ build, pruefassistent: pruef, agregat, verdict_zuschlaege: verdictZuschlaege }, null, 1));
  console.log("console erreurs:", journalPage.console_erreurs.length, "| requêtes échouées:", journalPage.requetes_echouees.length);
} finally {
  await browser.close().catch(() => {});
}
