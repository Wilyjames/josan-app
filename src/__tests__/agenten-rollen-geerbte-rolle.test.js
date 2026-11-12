// ============================================================
//  ROLLEN · LA GARDE QUI RECONNAÎT QUATORZE PROFILS EN RECONNAÎT AUSSI
//  CEUX QUE TOUT OBJET PORTE DE NAISSANCE.
//
//  CE QUI L'A FAIT NAÎTRE. La matrice réglable (§14.2, entrée 139 du
//  Wortlaut) promet deux garde-fous « qui ne se négocient pas », écrits en
//  toutes lettres dans src/lib/roles.js l.511-515 :
//    · l'Administrator n'est JAMAIS retirable ;
//    · « une surcharge vide ou ILLISIBLE retombe sur la règle standard,
//      jamais sur "personne ne peut écrire" ».
//  Le second garde-fou repose entièrement sur une seule question, posée
//  trois fois dans le fichier :
//
//      const gueltig = roh.filter((r) => DISPO_ALLOW[r]);        (l.567)
//      const unbekannt = rollen.filter((r) => !DISPO_ALLOW[r]);  (l.581)
//      const allow=DISPO_ALLOW[drole]||DISPO_ALLOW.master;       (l.293)
//
//  `DISPO_ALLOW[r]` n'est pas « r est un profil » : c'est « l'objet répond
//  quelque chose à r ». Or tout objet JavaScript répond à `constructor`,
//  `toString`, `valueOf`, `hasOwnProperty` — il en hérite. La garde
//  reconnaît donc quatorze profils PLUS une dizaine de noms que personne
//  n'a écrits.
//
//  LE SCÉNARIO, entrées → sortie fausse. La surcharge vit dans
//  `app:stammdaten.schreibrechte`, une clé du KV que la serrure du 13.08
//  laisse ouverte à toute session connectée (elle ne ferme que les clés de
//  paie et la Personalakte). Une surcharge y arrive, écrite à la main ou
//  recopiée de travers : `{"plan": ["toString"]}`.
//
//    · `schreibRechteFehler("plan", ["toString"])` rend `null` —
//      « aucune erreur, enregistre ». Le message d'erreur ment : il ne
//      nomme pas la seule chose fausse de la saisie.
//    · `schreibRollen("plan", {plan:["toString"]})` ne retombe PAS sur le
//      standard : la liste est jugée exploitable, et rend
//      `["master","toString"]`. La Geschäftsführung, le Teamleiter et
//      l'Einsatzleitung perdent le droit d'écrire dans l'Einsyaztabelle —
//      le plan de la semaine se fige pour tout le monde sauf l'Administrator,
//      et rien n'est dit.
//    · `startAnsicht("constructor")` ne rend pas un écran : il LÈVE une
//      TypeError (`allow.includes is not a function`), parce que le repli
//      `DISPO_ALLOW[drole]||DISPO_ALLOW.master` a trouvé quelque chose et
//      n'est jamais retombé sur le master. La même exception atteint
//      `darfLohnsaetze` (lohnsaetze.js l.106), qui pose la même question.
//
//  C'est la rubrique A5 du R6, « les bords » : ce que la matrice répond
//  quand on lui donne autre chose qu'un profil. Et c'est le contraire exact
//  de la promesse : une surcharge illisible NE retombe pas sur le standard,
//  elle le remplace.
//
//  RÈGLE MÉTIER : non. Qui a le droit d'écrire dans quel domaine appartient
//  à le propriétaire ; que la garde sache distinguer un profil d'un héritage est de
//  la mécanique.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  DISPO_ALLOW, schreibRollen, schreibRechteFehler, darfSchreiben, startAnsicht,
  DISPO_PLAN_SCHREIBT,
} from "../lib/roles.js";
import { darfLohnsaetze } from "../lib/lohnsaetze.js";

/** Les noms que tout objet JavaScript porte sans qu'on les ait écrits. */
const GEERBT = ["constructor", "toString", "valueOf", "hasOwnProperty", "isPrototypeOf"];

describe("ROLLEN · garde-fou du banc — la garde est bien celle-là", () => {
  it("aucun de ces noms n'est un profil de la maison", () => {
    for (const n of GEERBT) expect(Object.keys(DISPO_ALLOW)).not.toContain(n);
  });

  it("SAIN — un nom vraiment inconnu est bien refusé, et il est NOMMÉ", () => {
    expect(schreibRechteFehler("plan", ["gast"])).toBe("Unbekannte Rolle: gast");
    expect(schreibRollen("plan", { plan: ["gast"] })).toEqual(DISPO_PLAN_SCHREIBT);
  });

  it("SAIN — une surcharge vide retombe bien sur le standard", () => {
    expect(schreibRollen("plan", { plan: [] })).toEqual(DISPO_PLAN_SCHREIBT);
    expect(schreibRollen("plan", { plan: "nimportequoi" })).toEqual(DISPO_PLAN_SCHREIBT);
  });

  // 03.09 (Q06/Q41) : ce qui était SAIN hier est devenu le défaut. Un profil
  // inconnu n ouvre plus le Datencenter du Master, il ouvre son compte.
  it("un profil inconnu ouvre son compte, pas le Datencenter du Master", () => {
    expect(startAnsicht("gast")).toBe("konto");
  });
});

describe("ROLLEN · A5 — le bord : ce n'est pas un profil, et la garde dit oui", () => {
  it("① le validateur nomme l'héritage comme il nomme un rôle inconnu", () => {
    expect(schreibRechteFehler("plan", ["toString"])).toBe("Unbekannte Rolle: toString");
  });

  it("② une surcharge illisible retombe sur le standard — la promesse de la l.514", () => {
    expect(schreibRollen("plan", { plan: ["toString"] })).toEqual(DISPO_PLAN_SCHREIBT);
  });

  //  ----------------------------------------------------------------
  //  RE-VISÉE DU 24.10.2026 — LE TEAMLEITER A PERDU CE DROIT, PAR ORDRE.
  //  Cette clause exigeait `darfSchreiben("plan", "teamleiter", …) === true`.
  //  Le hotfix du 24.10 le lui retire, sur l'ordre de le propriétaire qui nomme ce
  //  domaine EN PROPRE : « tout ce qui n'est pas de son travail il doit lire
  //  uniquement... par exemple le Einsatztabelle il peut voir sans écrire ».
  //  `DISPO_PLAN_SCHREIBT` (roles.js:922) ne porte plus que master, chefin et
  //  einsatzleiter. Il GARDE la vue (`DISPO_ALLOW`, intacte).
  //
  //  CE QUE LA CLAUSE MESURE N'A PAS CHANGÉ et sort même RENFORCÉ : une
  //  surcharge illisible (« toString », qui n'est pas un rôle) retombe sur le
  //  STANDARD et ne redistribue rien. Elle le prouve maintenant dans les deux
  //  sens — ceux qui ont le droit le gardent, ET celui à qui le propriétaire l'a
  //  retiré ne le récupère pas par la bande d'une surcharge invalide.
  //  ----------------------------------------------------------------
  it("③ l'Einsatzleitung ne perd pas l'Einsatztabelle sur un mot qui n'est pas un rôle", () => {
    const ueber = { plan: ["toString"] };
    expect(darfSchreiben("plan", "einsatzleiter", ueber)).toBe(true);
    expect(darfSchreiben("plan", "chefin", ueber)).toBe(true);
    expect(darfSchreiben("plan", "teamleiter", ueber),
      "hotfix du 24.10 : « le Einsatztabelle il peut voir sans écrire » — "
      + "et une surcharge invalide ne le lui rend pas").toBe(false);
    //  la surcharge illisible n'a RIEN changé : on retombe mot pour mot sur le standard
    expect(schreibRollen("plan", ueber)).toEqual(DISPO_PLAN_SCHREIBT);
  });

  it("④ un nom hérité rend un écran, pas une exception — et cet écran est le compte", () => {
    expect(startAnsicht("constructor")).toBe("konto");
  });

  it("⑤ la même question posée par la paie ne lève pas d'exception non plus", () => {
    expect(darfLohnsaetze("constructor")).toBe(false);
  });
});
