// ============================================================
//  SIM5 · DOKUMENTREGEL-ROLLEN-LISTE-RECOPIEE-01 — LA MATRICE GELÉE,
//  ET LA RAISON POUR LAQUELLE LA LISTE NE SE REMPLACE PAS.
//
//  L'ORDRE. Geler AVANT toute la matrice porte × profil, paire par paire,
//  puis retirer `DOKUMENTREGEL_ROLLEN` pour lire sa source, et prouver la
//  matrice IDENTIQUE APRÈS. Avec cette réserve, mot pour mot : « SI UNE
//  PAIRE CHANGE, TU T'ARRÊTES ».
//
//  CE BANC EST LA MOITIÉ QUI TIENT. Le gel est écrit, mesuré, et il reste.
//  Le retrait, lui, N'A PAS EU LIEU — et ce banc dit pourquoi, par la
//  mesure, pour que personne ne le retente en croyant à un oubli.
//
//  ① LA SOURCE N'EXISTE PAS. `SCHREIB_BEREICHE` porte 51 domaines. AUCUN
//     ne vaut exactement master · chefin · teamleiter · verwaltung (clause
//     ④, mesurée ici et non supposée). Les six plus proches sont à UN
//     profil près : cinq (`entscheidung`, `ziele`, `erfahrung`, `verlauf`,
//     `nichtkonformitaet_abschluss`) n'ont pas la Verwaltung, et
//     `verwaltung` lui-même n'a pas le Teamleiter. Lire l'un d'eux à la
//     place de la liste, c'est donc ajouter ou retirer un droit : la paire
//     qui change, exactement.
//
//  ② ET MÊME SI UN DOMAINE AVAIT LES QUATRE NOMS, IL NE FERAIT PAS LA MÊME
//     CHOSE. Les deux gardes n'ont pas la même forme, et la différence est
//     tout le sujet :
//        darfSchreiben(bereich, drole, OVERRIDES)   ← consulte la surcharge
//        darfDokumentRegel(drole)                   ← n'en prend aucune
//     Un domaine est RÉGLABLE : les Stammdaten peuvent surcharger sa liste
//     (`schreibRollen`, clause ⑤). La liste, elle, est DURE. Faire du
//     régime documentaire un domaine ne déplace aucune paire le jour même
//     — il rend déplaçable, par un réglage, ce qui ne l'était pas.
//
//  ③ ET LE SEUL PROFIL QU'UNE SURCHARGE POURRAIT RETIRER EST PRÉCISÉMENT
//     CELUI POUR QUI LA LISTE A ÉTÉ ÉCRITE. `unentziehbar` ne protège que
//     `DARF_RECHTE_AENDERN ∩ standard` = master · chefin · teamleiter. La
//     VERWALTUNG n'en est pas (clause ⑥). Or c'est elle que S35 envoie
//     basculer le régime à 20 h 50, et c'est le mur que la réparation du
//     04.09 a abattu. Domaine, un Teamleiter seul la retire par un réglage
//     de Stammdaten, et le mur se relève — sans toucher une ligne de code,
//     donc sans qu'aucun banc figeant la matrice STANDARD ne vire au rouge.
//
//  CE QUE LA LISTE N'EST PAS : un oubli. Le commentaire qui la précède
//  (`roles.js`, juste au-dessus) dit déjà POURQUOI elle n'est pas
//  `DARF_RECHTE_AENDERN`, et nomme le rouge ③ de S35. Elle est délibérée,
//  et le fichier le disait avant ce banc.
//
//  780 PAIRES GELÉES : 765 (51 portes × 15 profils) + 15 pour le régime
//  documentaire. Table littérale, pas recalculée depuis la source — un gel
//  qui se recalcule ne gèle rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ALLE_PROFILE, SCHREIB_BEREICHE, DOKUMENTREGEL_ROLLEN, DARF_RECHTE_AENDERN,
  darfSchreiben, darfDokumentRegel, schreibRollen, unentziehbar,
} from "../roles.js";

const PROFILE = [...ALLE_PROFILE].sort();

/** LA MATRICE, AU 23.10.2026. Un domaine par ligne, les profils qui peuvent
 *  y écrire SANS surcharge. Relevée par la mesure, recopiée ici à la main :
 *  c'est le point fixe. Toute ligne qui bouge doit être voulue et dite. */
const GEFROREN = {
  "abschluss"                   : ["chefin", "lohn", "master"],
  "abwesenheit"                 : ["chefin", "einsatzleiter", "fahrgemeinschaft", "lohn", "master", "teamleiter", "unterkunft", "verwaltung"],
  "akte"                        : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "anschlaege"                  : ["chefin", "einsatzleiter", "master", "material", "projektmanager", "teamleiter", "unterkunft", "verwaltung"],
  "antraege"                    : ["chefin", "einsatzleiter", "lohn", "master", "teamleiter", "verwaltung"],
  "audit_mappe"                 : ["chefin", "master", "qm"],
  "berichte_lesen"              : ["chefin", "master", "qm", "teamleiter"],
  "bestaetigung"                : ["chefin", "einsatzleiter", "master"],
  "buero"                       : ["chefin", "lohn", "master"],
  "dateien"                     : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "teamleiter", "verwaltung"],
  "dokument-senden"             : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "dokument_archivieren"        : ["chefin", "master"],
  "dokumentation"               : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "durchfuehrung"               : ["chefin", "einsatzleiter", "lohn", "master", "teamleiter"],
  "einsatz_freigabe"            : ["chefin", "einsatzleiter", "master"],
  "entscheidung"                : ["chefin", "master", "teamleiter"],
  "entscheidung_vorschlag"      : ["chefin", "master", "statistiker", "teamleiter"],
  "erfahrung"                   : ["chefin", "master", "teamleiter"],
  "fahrgemeinschaft"            : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "master"],
  "fuhrpark"                    : ["chefin", "fuhrpark", "master"],
  "kette"                       : ["chefin", "einsatzleiter", "master", "teamleiter"],
  "koordination"                : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "kosten"                      : ["chefin", "master", "statistiker"],
  "kraftstoff"                  : ["chefin", "kraftstoff", "master"],
  "lesequittung"                : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "ln"                          : ["chefin", "lnb", "master"],
  "ln_anforderung"              : ["chefin", "lnb", "master", "qm", "teamleiter"],
  "lohn"                        : ["chefin", "lohn", "master"],
  "lohn_abzuege"                : ["chefin", "lohn", "master"],
  "lohn_export"                 : ["chefin", "lohn", "master"],
  "material"                    : ["chefin", "einsatzleiter", "master", "material", "teamleiter"],
  "meldungen"                   : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "nachfassen"                  : ["chefin", "master", "qm"],
  "nachrichten"                 : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "nachtrag"                    : ["chefin", "master", "projektmanager", "teamleiter"],
  "nachtrag_entscheiden"        : ["chefin", "master"],
  "nichtkonformitaet"           : ["chefin", "master", "qm", "teamleiter"],
  "nichtkonformitaet_abschluss" : ["chefin", "master", "teamleiter"],
  "nichtkonformitaet_massnahme" : ["chefin", "einsatzleiter", "master", "qm", "teamleiter"],
  "nichtkonformitaet_melden"    : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "notation"                    : ["chefin", "einsatzleiter", "master", "teamleiter"],
  "plan"                        : ["chefin", "einsatzleiter", "master", "teamleiter"],
  "projekte"                    : ["chefin", "master", "projektmanager", "statistiker", "teamleiter"],
  "qm_freigabe"                 : ["chefin", "master", "qm", "teamleiter"],
  "sakra"                       : ["chefin", "einsatzleiter", "lnb", "master", "teamleiter"],
  "tankbeleg_zuordnung"         : ["chefin", "kraftstoff", "lnb", "master"],
  "unterkunft"                  : ["chefin", "einsatzleiter", "master", "unterkunft", "verwaltung"],
  "verlauf"                     : ["chefin", "master", "teamleiter"],
  "verwaltung"                  : ["chefin", "master", "verwaltung"],
  "zeitbefund"                  : ["chefin", "einsatzleiter", "lnb", "lohn", "master", "teamleiter"],
  "ziele"                       : ["chefin", "master", "teamleiter"],
};

/** Les quatre profils du régime documentaire, gelés eux aussi. */
const GEFROREN_DOKUMENTREGEL = ["chefin", "master", "teamleiter", "verwaltung"];

describe("SIM5 · la matrice porte × profil, gelée à la paire", () => {
  it("① les 51 portes sont exactement celles-ci — aucune ajoutée, aucune retirée", () => {
    expect(Object.keys(SCHREIB_BEREICHE).sort()).toEqual(Object.keys(GEFROREN).sort());
  });

  it("② les 15 profils sont exactement ceux-ci", () => {
    expect(PROFILE).toEqual(["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark",
      "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm",
      "statistiker", "teamleiter", "unterkunft", "verwaltung"]);
  });

  it("③ LES 765 PAIRES — porte par porte, profil par profil, sans surcharge", () => {
    // Paire à paire et NON porte à porte : un `toEqual` sur la liste dirait
    // « ça diffère » ; on veut QUI, sur QUELLE porte, et dans quel sens.
    const abweichungen = [];
    for (const bereich of Object.keys(GEFROREN).sort()) {
      for (const profil of PROFILE) {
        const soll = GEFROREN[bereich].includes(profil);
        const ist = darfSchreiben(bereich, profil, null);
        if (soll !== ist) abweichungen.push(`${bereich} × ${profil} : ${soll ? "OUI→NON" : "NON→OUI"}`);
      }
    }
    expect(abweichungen, "la matrice a bougé").toEqual([]);
    expect(Object.keys(GEFROREN).length * PROFILE.length, "765 paires pesées").toBe(765);
  });

  it("④ LES 15 PAIRES DU RÉGIME DOCUMENTAIRE", () => {
    expect(PROFILE.filter(darfDokumentRegel)).toEqual(GEFROREN_DOKUMENTREGEL);
    expect([...DOKUMENTREGEL_ROLLEN].sort()).toEqual(GEFROREN_DOKUMENTREGEL);
    // Les onze autres sont dehors, et le banc le dit plutôt que de le taire.
    expect(PROFILE.filter((p) => !darfDokumentRegel(p)), "les exclus sont nommés").toEqual(
      ["einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn",
        "material", "projektmanager", "qm", "statistiker", "unterkunft"]);
  });
});

describe("SIM5 · pourquoi la liste recopiée ne se remplace pas par une lecture", () => {
  it("⑤ AUCUN des 51 domaines ne porte ce jeu — il n'y a pas de source à lire", () => {
    const jeu = [...DOKUMENTREGEL_ROLLEN].sort().join("|");
    const treffer = Object.keys(SCHREIB_BEREICHE)
      .filter((b) => [...schreibRollen(b, null)].sort().join("|") === jeu);
    // C'EST LA CLAUSE QUI ARRÊTE LE TRAVAIL. Si elle vire au rouge un jour,
    // c'est qu'un domaine a pris exactement ces quatre profils — et alors la
    // lecture redevient PENSABLE, sans être pour autant sûre : les clauses
    // ⑥ et ⑦ restent entières.
    expect(treffer, "un domaine candidat est apparu : relire ⑥ et ⑦ avant d'y toucher").toEqual([]);
  });

  it("⑥ la garde du régime documentaire NE CONSULTE AUCUNE SURCHARGE — un domaine, si", () => {
    // La garde dure ignore tout ce qu'on lui tend : elle ne prend qu'un profil.
    expect(darfDokumentRegel.length, "un seul paramètre : le profil").toBe(1);
    // Et un domaine, lui, se laisse surcharger — démonstration sur un domaine
    // réel, avec une surcharge valable : le droit se déplace.
    const probe = "entscheidung";
    expect(schreibRollen(probe, null), "le standard").toEqual(["master", "chefin", "teamleiter"]);
    expect(schreibRollen(probe, { [probe]: ["master"] }), "la surcharge prend").toEqual(["master"]);
    expect(darfSchreiben(probe, "teamleiter", { [probe]: ["master"] }),
      "le Teamleiter vient d'être retiré par un réglage").toBe(false);
  });

  it("⑦ et la VERWALTUNG serait le seul profil qu'une surcharge pourrait lui retirer", () => {
    // `unentziehbar` ne protège que ceux qui peuvent CHANGER les droits, et
    // seulement là où le standard les porte déjà.
    expect([...DARF_RECHTE_AENDERN].sort()).toEqual(["chefin", "master", "teamleiter"]);
    const schuetzbar = DOKUMENTREGEL_ROLLEN.filter((r) => DARF_RECHTE_AENDERN.includes(r));
    const entziehbar = DOKUMENTREGEL_ROLLEN.filter((r) => !DARF_RECHTE_AENDERN.includes(r));
    expect(schuetzbar.sort(), "protégés si c'était un domaine").toEqual(["chefin", "master", "teamleiter"]);
    expect(entziehbar, "RETIRABLE par un simple réglage").toEqual(["verwaltung"]);
    // Sur un domaine réel qui porte la Verwaltung, la démonstration tient :
    // elle n'est pas dans la liste des indéboulonnables.
    expect(unentziehbar("verwaltung"), "la Verwaltung n'est jamais indéboulonnable")
      .not.toContain("verwaltung");
    // Or c'est elle que S35 envoie basculer le régime à 20 h 50. Domaine, un
    // Teamleiter seul la met dehors sans toucher une ligne de code.
  });

  it("⑧ TÉMOIN — la liste est toujours écrite à la main, et le fichier dit pourquoi", () => {
    // Si un jour quelqu'un retire la liste malgré ⑤⑥⑦, ce témoin vire au
    // rouge et renvoie ici plutôt que de laisser passer le changement.
    expect(Array.isArray(DOKUMENTREGEL_ROLLEN), "une liste littérale, assumée").toBe(true);
    expect(DOKUMENTREGEL_ROLLEN).toEqual(["master", "chefin", "teamleiter", "verwaltung"]);
  });
});
