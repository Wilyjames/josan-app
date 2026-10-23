// ============================================================
//  23.10.2026 · SIM5 lot A — `stundenProTag: 0` EST UNE SAISIE, PAS UNE ABSENCE.
//
//  LE TROU, mesuré par Lohn et routé en décision déléguée : `nachweis.js`
//  l.1183 écrit
//
//      stunden: +s.stundenProTag || stundenProTag
//
//  et `||` ne distingue pas 0 de « rien ». Une Schulung dont la durée est
//  saisie à 0 h/jour se paie donc 8 h — la journée du contrat.
//
//  ET CE N'EST PAS UNE AMBIGUÏTÉ DE LA MAISON : ses deux PRODUCTEURS
//  distinguent explicitement les deux cas, et ce banc le prouve sur leur
//  source plutôt que de l'affirmer.
//
//   · LA PORTE autorise 0 (`verwaltung/logic.js` l.700-701) : la borne est
//     `+x.stundenProTag >= 0`, et le commentaire du n°469 dit « une journée de
//     formation dure entre rien et vingt-quatre heures ».
//   · LE MAGASIN écrit `null` pour vide et `0` pour un zéro saisi
//     (`verwaltung/repository.js` l.1798) :
//        `s.stundenProTag == null || String(s.stundenProTag).trim() === ""
//           ? null : +s.stundenProTag`
//     avec le commentaire : « Vide = la journée du contrat […] ; saisie = ce
//     que la formation dure, et la paie la suit. »
//
//  Les deux producteurs tiennent la différence ; le consommateur la perd. Le
//  remède est donc d'appliquer AU CONSOMMATEUR le test que le magasin applique
//  déjà — une seule question, posée une fois (leçon n°275), et pas un troisième
//  dialecte de « vide ».
//
//  CE QUE LE REMÈDE NE DOIT PAS CASSER, et c'est l'essentiel du banc : l'ancien
//  `||` était NaN-SAFE PAR ACCIDENT (`+"abc"` → NaN → 8) et traitait `""`
//  comme vide (`+""` → 0 → 8). Un remède naïf (`== null ? défaut : +valeur`)
//  rendrait 0 pour `""` et NaN pour une saisie non numérique. Les cas ⑤ et ⑥
//  gardent ces deux replis.
//
//  DONNÉES INVENTÉES : « Musterperson SPT », thèmes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kategorienAusDaten, kategorienVerlauf } from "../nachweis.js";

const MA = { id: "ma-spt", name: "Musterperson SPT" };
/** Une Schulung d'UN jour dans le mois mesuré. `stundenProTag` est le sujet :
 *  il se passe tel quel, y compris `0`, `null` et l'absence du champ. */
const schulung = (over = {}) => ({
  id: "S-SPT-1", mitarbeiterId: MA.id, thema: "Muster-Unterweisung",
  von: "2026-11-03", bis: "2026-11-03", datum: "2026-11-03", bisDatum: "2026-11-03",
  kosten: 0, bezahlt: "offen", ...over,
});
const up = (over = {}) => {
  const liste = kategorienAusDaten({
    monat: "2026-11", ma: MA, schulungen: [schulung(over)],
  });
  return liste.filter((k) => k && k.kuerzel === "UP");
};
const stundenVon = (over = {}) => {
  const l = up(over);
  expect(l.length, "la Schulung pose bien UNE journée UP").toBe(1);
  return l[0].stunden;
};

describe("SIM5 · stundenProTag — 0 est une saisie, pas une absence", () => {
  it("① LE TROU : une durée saisie à 0 h/jour ne doit pas se payer la journée du contrat", () => {
    expect(stundenVon({ stundenProTag: 0 }),
      "0 saisi vaut 0 — c'est ce que la formation dure").toBe(0);
  });

  it("② vide (`null`) reste la journée du contrat — le défaut de la fonction", () => {
    expect(stundenVon({ stundenProTag: null }), "null = vide = 8").toBe(8);
  });

  it("③ champ absent : même chose, et c'est le cas des anciennes fiches", () => {
    expect(stundenVon({}), "absent = vide = 8").toBe(8);
  });

  it("④ une durée saisie non nulle passe inchangée", () => {
    expect(stundenVon({ stundenProTag: 4 }), "4 h de formation").toBe(4);
    expect(stundenVon({ stundenProTag: 7.5 }), "une demi-heure compte aussi").toBe(7.5);
  });

  it("⑤ GARDE — la chaîne vide reste « vide », elle ne devient pas 0", () => {
    // `+"" === 0` : un remède naïf paierait 0 h pour un champ jamais rempli.
    expect(stundenVon({ stundenProTag: "" }), "\"\" = vide = 8").toBe(8);
    expect(stundenVon({ stundenProTag: "   " }), "des espaces aussi").toBe(8);
  });

  it("⑥ GARDE — une saisie non numérique retombe sur le défaut, jamais sur NaN", () => {
    // L'ancien `||` était NaN-safe PAR ACCIDENT ; le remède doit l'être EXPRÈS.
    expect(stundenVon({ stundenProTag: "abc" }), "NaN n'est pas une durée").toBe(8);
    expect(Number.isFinite(stundenVon({ stundenProTag: "abc" })), "et jamais NaN").toBe(true);
  });

  it("⑦ une saisie en TEXTE numérique est une durée — le magasin en écrit", () => {
    // `schulungSpeichern` écrit `+s.stundenProTag`, mais un appelant plus
    // ancien (ou une reprise de données) peut porter la graphie texte.
    expect(stundenVon({ stundenProTag: "0" }), "« 0 » est un zéro saisi").toBe(0);
    expect(stundenVon({ stundenProTag: "6" }), "« 6 » est six heures").toBe(6);
  });

  it("⑧ `kategorienVerlauf` hérite du même jugement — il délègue, il ne recopie pas", () => {
    const l = kategorienVerlauf({ ma: MA, schulungen: [schulung({ stundenProTag: 0 })] })
      .filter((k) => k && k.kuerzel === "UP");
    expect(l.length, "la journée est bien là").toBe(1);
    expect(l[0].stunden, "et son 0 a survécu au passage").toBe(0);
  });

  it("⑨ LA MAISON DISTINGUE DÉJÀ LES DEUX CAS — prouvé sur ses deux producteurs", () => {
    const PORTE = readFileSync(new URL("../../verwaltung/logic.js", import.meta.url), "utf8");
    const MAGASIN = readFileSync(new URL("../../verwaltung/repository.js", import.meta.url), "utf8");
    // La porte autorise 0 : la borne basse est « >= 0 », pas « > 0 ».
    expect(PORTE, "la borne basse autorise zéro")
      .toContain("!(+x.stundenProTag >= 0 && +x.stundenProTag <= 24)");
    // Et le magasin écrit `null` pour vide, `0` pour un zéro saisi.
    expect(MAGASIN, "le magasin tient la différence")
      .toContain('stundenProTag: s.stundenProTag == null || String(s.stundenProTag).trim() === "" ? null : +s.stundenProTag');
    // Le consommateur applique DÉSORMAIS le même test que le magasin : une
    // seule question, posée une fois — pas un troisième dialecte de « vide ».
    const MOTEUR = readFileSync(new URL("../nachweis.js", import.meta.url), "utf8");
    expect(MOTEUR, "et plus jamais le `||` qui avalait le zéro")
      .not.toContain("+s.stundenProTag || stundenProTag");
    expect(MOTEUR, "le test du magasin, repris tel quel")
      .toMatch(/s\.stundenProTag == null \|\| String\(s\.stundenProTag\)\.trim\(\) === ""/);
  });

  it("⑩ ET nachweis.js NE BOUGE PAS D'UNE LIGNE — l'invariant, gardé ici", () => {
    // Ce fichier est cité 149 fois par numéro de ligne dans `docs` — dont 20
    // fois la seule l.211. UNE ligne est remplacée SUR PLACE, aucune insérée.
    const MOTEUR = readFileSync(new URL("../nachweis.js", import.meta.url), "utf8");
    const l = MOTEUR.split("\n");
    expect(l.length, "le nombre de lignes de nachweis.js").toBe(1374);
    expect(l[1182], "l.1183 — la ligne remplacée, et elle seule").toContain('kuerzel: "UP"');
    // Les trois lignes les plus citées, relues là où les documents les citent.
    expect(l[210], "l.211 — 20 citations").toContain("saisies Verwaltung : Schulungen");
    expect(l[570], "l.571 — 8 citations").toContain("Tant qu'UNE seule ligne s'imprimait");
    expect(l[490], "l.491 — 8 citations").toContain("if (z.code) letzterTagJeCode[z.code] = z.datum;");
  });
});
