// ============================================================
//  13.08 · DÉFAUT n°341 — LE SAKRA MALADE COMPTAIT ENCORE.
//  (numéroté n°108 jusqu'au 26.08 — voir la note de renumérotation en bas)
//
//  S-013 : « le Sakra tombe malade — l'équipe PERD son Sakra → alerte
//  Sakra-fähig sur les candidats ».
//
//  L'assistant de planification calculait :
//
//      const hatSakra = team.some(p => isSakraFn(p.perDay[d].funktion));
//
//  Rien que la FONCTION PLANIFIÉE. Un Sakra déclaré malade garde sa ligne au
//  plan et sa fonction « 150 SA » — donc `hatSakra` restait **vrai**, l'écran
//  affichait « ⭐ Sakra ok », et **aucun candidat ne recevait la pastille
//  « ⭐ Sakra-fähig »**. Exactement la situation où l'on en a besoin.
//
//  L'information manquante était à DIX LIGNES : la même fonction appelle
//  `isAbsent(abs, n, dd)` pour bâtir la liste « nicht frei ». La donnée était
//  là ; personne ne l'interrogeait ici. Troisième forme de défaut de ce
//  projet — la règle est juste, la donnée est présente, mais rien ne l'appelle
//  quand le fait arrive.
//
//  Une conséquence en cascade : l'équipe part sans Sakra, donc **sans
//  responsable du Leistungsnachweis** — et c'est le circuit LN entier qui
//  s'ouvre sur un trou, silencieusement.
//
//  ------------------------------------------------------------
//  RENUMÉROTATION DU 26.08 — POURQUOI CE DÉFAUT A CHANGÉ DE NUMÉRO
//  ------------------------------------------------------------
//  Le numéro 108 désignait DEUX défauts sans rapport : celui-ci (S-013,
//  `lib`) et « le refus total s'explique, le refus partiel non » (S-053,
//  `kraftstoff`). Le système de fichiers garantit l'unicité du NOM, jamais
//  celle du NUMÉRO — et c'est le NUMÉRO que citent les ledgers.
//
//  QUI BOUGE : le plus récent, jamais le plus ancien — la règle déjà
//  appliquée au `155` du Wortlaut et au `n°340`. DATÉ PAR GIT, pas déduit
//  du texte :
//   · S-053 kraftstoff  a7f9f664  12.08.2026 22:14:39  → GARDE n°108
//   · S-013 sakra (ici) 10c4b992  13.08.2026 00:46:41  → DEVIENT n°341
//  (la file annonçait « tous deux du 12.08 » ; git dit 13.08 00:46 pour
//  celui-ci — c'est la mesure qui tranche, pas le récit.)
//
//  POURQUOI 341 ET PAS UN TROU DE LA SÉRIE : la série compte 88 trous de
//  fichiers de banc, mais 75 d'entre eux sont DÉJÀ cités comme `n°X` dans
//  les ledgers — un défaut peut avoir été nommé sans jamais recevoir de
//  banc. Un trou n'est donc pas un numéro libre : le reprendre
//  fabriquerait la collision même qu'on répare. 341 = `1 + max`, la seule
//  valeur mesurée libre.
//
//  CE QUI N'A PAS BOUGÉ : la règle, le correctif, les attendus. Seule
//  l'étiquette change. Un TROISIÈME porteur du numéro 108 a été mesuré et
//  laissé INTACT : la clause (108) du Wortlaut — « PROJEKTE & NACHTRÄGE »
//  — dont la numérotation appartient à le propriétaire et se lit en lecture seule.
// ============================================================
import { describe, it, expect } from "vitest";
import { teamHatSakra, buildAbsences } from "../woche.js";

const JOUR = 1;                                   // mardi
const DATUM = new Date(2026, 7, 11);              // 11.08.2026

/** Une ligne de plan : la personne `gemeldet`, éventuellement remplacée. */
const zeile = (funktion, gemeldet, abgerechnet = "") => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[JOUR] = { funktion, gemeldet, abgerechnet, auto: "" };
  return { perDay };
};

const TEAM = [
  zeile("150 SA", "Sonja Sakra"),
  zeile("100 SI", "Peter Poser"),
];

/** Les absences telles que l'app les construit — une Map `nom|jour`.
 *  `buildAbsences` ne retient QUE les demandes **genehmigt** : une maladie
 *  encore en attente ne retire personne du plan, et c'est juste. Mon premier
 *  fixture l'oubliait — deux bancs échouaient, et c'était moi. */
const absences = (eintraege) =>
  buildAbsences((eintraege || []).map((a) => ({ status: "genehmigt", ...a })));

describe("n°341 · un Sakra malade ne tient plus le poste", () => {
  it("① équipe normale : le Sakra est là", () => {
    expect(teamHatSakra(TEAM, JOUR, { abs: absences([]), datum: DATUM })).toBe(true);
  });

  it("② le défaut, reproduit : le Sakra est MALADE ce jour-là", () => {
    const abs = absences([{ name: "Sonja Sakra", typ: "krank", von: "2026-08-11", bis: "2026-08-14" }]);
    expect(teamHatSakra(TEAM, JOUR, { abs, datum: DATUM }),
      "l'écran affichait « ⭐ Sakra ok »").toBe(false);
  });

  it("③ un ERSATZ déjà saisi rend son Sakra à l'équipe — rien à réclamer", () => {
    const team = [zeile("150 SA", "Sonja Sakra", "Sara Ersatz"), TEAM[1]];
    const abs = absences([{ name: "Sonja Sakra", typ: "krank", von: "2026-08-11", bis: "2026-08-14" }]);
    expect(teamHatSakra(team, JOUR, { abs, datum: DATUM }),
      "le remplaçant prime sur le remplacé").toBe(true);
  });

  it("④ …et si le REMPLAÇANT est lui aussi absent, l'équipe reste sans Sakra", () => {
    const team = [zeile("150 SA", "Sonja Sakra", "Sara Ersatz"), TEAM[1]];
    const abs = absences([{ name: "Sara Ersatz", typ: "krank", von: "2026-08-11", bis: "2026-08-11" }]);
    expect(teamHatSakra(team, JOUR, { abs, datum: DATUM })).toBe(false);
  });

  it("⑤ l'absence d'un AUTRE jour ne retire rien", () => {
    const abs = absences([{ name: "Sonja Sakra", typ: "urlaub", von: "2026-08-13", bis: "2026-08-14" }]);
    expect(teamHatSakra(TEAM, JOUR, { abs, datum: DATUM })).toBe(true);
  });

  it("⑥ l'absence d'un NON-Sakra ne change rien au poste", () => {
    const abs = absences([{ name: "Peter Poser", typ: "krank", von: "2026-08-11", bis: "2026-08-11" }]);
    expect(teamHatSakra(TEAM, JOUR, { abs, datum: DATUM })).toBe(true);
  });

  it("⑦ DEUX Sakras, un malade : le poste est tenu par l'autre", () => {
    const team = [...TEAM, zeile("175 SA W", "Sami Sakra")];
    const abs = absences([{ name: "Sonja Sakra", typ: "krank", von: "2026-08-11", bis: "2026-08-11" }]);
    expect(teamHatSakra(team, JOUR, { abs, datum: DATUM })).toBe(true);
  });

  it("⑧ une équipe SANS aucune fonction Sakra n'en a jamais eu", () => {
    expect(teamHatSakra([TEAM[1]], JOUR, { abs: absences([]), datum: DATUM })).toBe(false);
  });

  it("⑨ sans absences connues, la fonction fait foi — aucune régression", () => {
    expect(teamHatSakra(TEAM, JOUR, {})).toBe(true);
    expect(teamHatSakra([TEAM[1]], JOUR, {})).toBe(false);
  });
});

// ============================================================
//  DÉCISION 12.08 (le propriétaire) : « un BÜP ne peut pas remplacer un Sakra ».
//
//  La question s'est posée parce que le n°94 venait d'établir l'inverse pour
//  le Leistungsnachweis : le BÜP (325/350) le PORTE comme le Sakra. Les deux
//  notions se ressemblent au point qu'on pourrait « unifier » — et ce serait
//  laisser partir une équipe sans Sakra en croyant l'avoir.
//
//  Porter le justificatif ≠ tenir le poste. Ce banc fixe la frontière pour
//  qu'un futur refactor la heurte au lieu de l'effacer.
// ============================================================
describe("n°341 bis · un BÜP porte le LN, il ne tient pas le poste", () => {
  it("⑩ une équipe de BÜP seuls n'a PAS de Sakra", () => {
    const team = [zeile("325 BÜP", "Bruno Büp"), zeile("350 HBÜP", "Hilde Hbüp")];
    expect(teamHatSakra(team, JOUR, { abs: absences([]), datum: DATUM })).toBe(false);
  });

  it("⑪ le Sakra malade n'est pas « remplacé » par le BÜP présent", () => {
    const team = [zeile("150 SA", "Sonja Sakra"), zeile("325 BÜP", "Bruno Büp")];
    const abs = absences([{ name: "Sonja Sakra", typ: "krank", von: "2026-08-11", bis: "2026-08-11" }]);
    expect(teamHatSakra(team, JOUR, { abs, datum: DATUM }),
      "l'équipe reste sans Sakra — et doit le dire").toBe(false);
  });

  it("⑫ seuls 150 et 175 tiennent le poste", () => {
    for (const [fn, ok] of [["150 SA", true], ["175 SA W", true],
      ["325 BÜP", false], ["350 HBÜP", false], ["100 SI", false]]) {
      expect(teamHatSakra([zeile(fn, "X")], JOUR, {}), fn).toBe(ok);
    }
  });
});
