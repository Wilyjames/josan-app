// ============================================================
//  SIM5 · A8 — LA MATRICE PROFIL × ÉCRAN, GELÉE ; ET POURQUOI LA PAIRE
//  DEMANDÉE N'EN EST PAS UNE.
//
//  L'ORDRE. « Le profil kraftstoff reçoit l'entrée de menu du
//  Kraftstoffpostfach (roles.js:321) : UNE vue de plus, à ce profil seul.
//  Ton banc de matrice prouve UNE paire ajoutée, kraftstoff × Postfach, et
//  toutes les autres identiques à la paire près. » Wortlaut 523 ③ et 525.
//
//  DEUX CHOSES À DIRE AVANT, ET LA MESURE LES DIT.
//
//  ① LE GEL DE DOKUMENTREGEL NE POUVAIT PAS MONTRER CETTE PAIRE. Il gèle
//     `SCHREIB_BEREICHE` — QUI PEUT ÉCRIRE un domaine : 765 paires porte ×
//     profil. Une entrée de MENU n'y figure pas : c'est `ansichtenVon`, une
//     matrice DIFFÉRENTE, et personne ne l'avait gelée. Ce fichier la gèle :
//     15 profils × 68 écrans = 1020 paires. Écrire que l'autre gel « prouve
//     kraftstoff × Postfach » aurait été faux, et un gel dont on croit à
//     tort qu'il couvre un champ est pire que pas de gel du tout.
//
//  ② LA PAIRE DEMANDÉE EXISTE DÉJÀ — TROIS FOIS. Mesuré, pas lu :
//     `ansichtenVon("kraftstoff")` porte DÉJÀ `postfach` (le Baustellen-
//     Postfach, via STATS_BASE), `fzpostfach` et `fuel`. Et AUCUN écran de
//     Kraftstoffpostfach n'existe dans le catalogue : il n'y a pas de vue à
//     ajouter. Le clause ④ le tient.
//
//     Le contenu que le Wortlaut 523 ③ décrit pour cette boîte — demandes
//     de Tankgeld, Tankbelege à valider, dépassements, semaines archivées —
//     vit déjà derrière la vue `fuel`, dans `KraftstoffLeitstand` et ses
//     `LeitstandAnfragen` / `LeitstandBelege` / `LeitstandRueckzahlungen`.
//
//     Donc : ajouter un identifiant de vue à la ligne 321 ne donnerait pas
//     un écran de plus au Kraftstoff — il donnerait un DROIT SUR RIEN, et
//     la clause 525 (« chaque profil a son Postfach ») demande une boîte à
//     construire, pas une ligne de droit à écrire. C'est la première des
//     trois réserves que Wilfrid s'est gardées (« un droit qu'on retire ou
//     qu'on donne à un profil ») : elle ne se dépense pas sur une vue qui
//     n'existe pas.
//
//  CE BANC NE DONNE DONC AUCUN DROIT. Il gèle, et il mesure. Le jour où la
//  boîte existera, la paire kraftstoff × <la vue> se prouvera ici, seule,
//  contre cette table.
// ============================================================
import { describe, it, expect } from "vitest";
import { ALLE_PROFILE, ansichtenVon, profileMitAnsicht } from "../roles.js";

const PROFILE = [...ALLE_PROFILE].sort();

/** LA MATRICE DES ÉCRANS, AU 23.10.2026. Un écran par ligne, les profils qui
 *  le voient. Relevée par `ansichtenVon` (donc STATS_BASE résolu), recopiée
 *  ici à la main : c'est le point fixe. */
const GEFROREN_ANSICHTEN = {
  "abweichungen"     : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "abwesenheiten"    : ["chefin", "einsatzleiter", "fahrgemeinschaft", "lohn", "master", "qm", "teamleiter", "unterkunft", "verwaltung"],
  "antr"             : ["chefin", "einsatzleiter", "lohn", "master", "qm", "teamleiter", "verwaltung"],
  "assistent"        : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "auditmappe"       : ["chefin", "master", "qm"],
  "berichte"         : ["chefin", "master", "qm"],
  "bestaetigungen"   : ["chefin", "master", "qm", "verwaltung"],
  "bilanz"           : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "cockpit"          : ["chefin", "einsatzleiter", "master", "teamleiter"],
  "datencenter"      : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "defizit"          : ["chefin", "master", "statistiker"],
  "diagnose"         : ["master"],
  "dokumentation"    : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "dokumente"        : ["chefin", "master", "qm", "verwaltung"],
  "durchfuehrung"    : ["chefin", "einsatzleiter", "lohn", "master", "qm", "teamleiter"],
  "entscheidungen"   : ["chefin", "master", "qm"],
  "fahrgemeinschaft" : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "master", "qm", "teamleiter", "unterkunft"],
  "finanzen"         : ["chefin", "master", "statistiker", "teamleiter"],
  "fuel"             : ["chefin", "kraftstoff", "lohn", "master", "qm", "teamleiter"],
  "fzadac"           : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzereignis"       : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzfahrten"        : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzfuehrerschein"  : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzkosten"         : ["chefin", "fuhrpark", "kraftstoff", "master", "verwaltung"],
  "fzliste"          : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "master", "qm"],
  "fzpostfach"       : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzprotokoll"      : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzversicherung"   : ["chefin", "fuhrpark", "kraftstoff", "master", "verwaltung"],
  "fzwartung"        : ["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "master"],
  "fzzuord"          : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "master"],
  "gfcockpit"        : ["chefin", "master"],
  "konto"            : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "koord"            : ["chefin", "master", "teamleiter"],
  "kosten"           : ["chefin", "master", "verwaltung"],
  "lage"             : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "ln"               : ["chefin", "lnb", "master", "qm", "teamleiter"],
  "loehne"           : ["chefin", "lohn", "master", "qm"],
  "lohn"             : ["chefin", "lohn", "master"],
  "lohnauto"         : ["chefin", "einsatzleiter", "lohn", "master", "qm"],
  "lohnmonat"        : ["chefin", "lohn", "master"],
  "material"         : ["chefin", "einsatzleiter", "master", "material", "qm", "teamleiter"],
  "matverfolgung"    : ["chefin", "einsatzleiter", "master", "material", "teamleiter"],
  "medizinisch"      : ["chefin", "master", "verwaltung"],
  "monat"            : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "msgs"             : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "notation"         : ["chefin", "einsatzleiter", "master", "teamleiter"],
  "plan"             : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "postfach"         : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "projekte"         : ["chefin", "master", "projektmanager", "qm", "statistiker", "teamleiter"],
  "psakleidung"      : ["chefin", "master", "qm", "verwaltung"],
  "qmcockpit"        : ["chefin", "master", "qm"],
  "quartal"          : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "rentab"           : ["chefin", "master", "projektmanager", "statistiker", "teamleiter"],
  "schulungen"       : ["chefin", "master", "qm", "verwaltung"],
  "showroom"         : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "speicher"         : ["chefin", "lnb", "master"],
  "stamm"            : ["chefin", "einsatzleiter", "master", "teamleiter", "verwaltung"],
  "statkosten"       : ["chefin", "master", "statistiker"],
  "statzuord"        : ["chefin", "master", "statistiker"],
  "todos"            : ["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm", "statistiker", "teamleiter", "unterkunft", "verwaltung"],
  "todosall"         : ["chefin", "master", "teamleiter"],
  "ueberwachung"     : ["chefin", "master", "teamleiter"],
  "unbest"           : ["chefin", "einsatzleiter", "lohn", "master", "teamleiter"],
  "unterkunft"       : ["chefin", "einsatzleiter", "fahrgemeinschaft", "master", "qm", "teamleiter", "unterkunft", "verwaltung"],
  "urlaubverw"       : ["chefin", "master", "verwaltung"],
  "verlauf"          : ["chefin", "master", "qm", "teamleiter"],
  "wa"               : ["chefin", "einsatzleiter", "master", "teamleiter"],
  "ziele"            : ["chefin", "master", "teamleiter"],
};

describe("SIM5 · A8 — la matrice profil × écran, gelée à la paire", () => {
  it("① les 68 écrans sont exactement ceux-ci — aucun ajouté, aucun retiré", () => {
    const ist = [...new Set(PROFILE.flatMap((p) => ansichtenVon(p) || []))].sort();
    expect(ist).toEqual(Object.keys(GEFROREN_ANSICHTEN).sort());
  });

  it("② les 15 profils sont exactement ceux-ci", () => {
    expect(PROFILE).toEqual(["chefin", "einsatzleiter", "fahrgemeinschaft", "fuhrpark",
      "kraftstoff", "lnb", "lohn", "master", "material", "projektmanager", "qm",
      "statistiker", "teamleiter", "unterkunft", "verwaltung"]);
  });

  it("③ LES 1020 PAIRES — écran par écran, profil par profil", () => {
    // Paire à paire : on veut QUI, sur QUEL écran, et dans quel sens — pas
    // un « ça diffère » sur une liste.
    const abweichungen = [];
    for (const ansicht of Object.keys(GEFROREN_ANSICHTEN).sort()) {
      for (const profil of PROFILE) {
        const soll = GEFROREN_ANSICHTEN[ansicht].includes(profil);
        const ist = (ansichtenVon(profil) || []).includes(ansicht);
        if (soll !== ist) abweichungen.push(`${ansicht} × ${profil} : ${soll ? "OUI→NON" : "NON→OUI"}`);
      }
    }
    expect(abweichungen, "la matrice des écrans a bougé").toEqual([]);
    expect(Object.keys(GEFROREN_ANSICHTEN).length * PROFILE.length, "1020 paires pesées").toBe(1020);
  });

  it("④ A8 — le kraftstoff a DÉJÀ ses boîtes, et il n'existe aucune vue « Kraftstoffpostfach »", () => {
    // La mesure qui dit pourquoi aucune ligne n'a été écrite en 321.
    const seine = ansichtenVon("kraftstoff") || [];
    expect(seine, "le Baustellen-Postfach, via STATS_BASE").toContain("postfach");
    expect(seine, "le Fahrzeug-Postfach").toContain("fzpostfach");
    expect(seine, "l'écran Kraftstoff, qui porte le Leitstand").toContain("fuel");

    // Et aucune vue de Kraftstoffpostfach n'existe NULLE PART dans la
    // matrice : il n'y a donc pas « une vue de plus » à donner. Le jour où
    // la boîte sera construite, cette clause virera au rouge — et c'est
    // exactement ce qu'on lui demande : signaler que la paire est enfin
    // possible, pour qu'elle soit prouvée seule contre la table ci-dessus.
    // La question se pose à la matrice VIVANTE, jamais à la table gelée :
    // une clause qui interroge le gel se répond à elle-même et ne gèle rien.
    const alle = [...new Set(PROFILE.flatMap((p) => ansichtenVon(p) || []))];
    expect(alle.filter((v) => /postfach/i.test(v)).sort(),
      "les SEULES boîtes du catalogue, et aucune n'est celle du carburant")
      .toEqual(["fzpostfach", "postfach"]);
  });

  it("⑤ TÉMOIN — `profileMitAnsicht` et `ansichtenVon` disent la même chose", () => {
    // Deux lectures de la MÊME matrice. Si elles divergeaient, le gel
    // ci-dessus ne gèlerait qu'une moitié du fait, et un droit pourrait
    // bouger sans qu'aucune clause ne le voie.
    const uneinig = [];
    for (const ansicht of Object.keys(GEFROREN_ANSICHTEN)) {
      const a = [...(profileMitAnsicht(ansicht) || [])].filter((p) => PROFILE.includes(p)).sort();
      const b = PROFILE.filter((p) => (ansichtenVon(p) || []).includes(ansicht));
      if (a.join("|") !== b.join("|")) uneinig.push(ansicht);
    }
    expect(uneinig, "les deux lectures de la matrice s'accordent").toEqual([]);
  });
});
