// ============================================================
//  28-29.08 · TEST 16 · DÉFAUT n°393 — LA CLÉ ARBZG N'ÉTAIT
//  NORMALISÉE QUE DU CÔTÉ DE CELUI QUI ÉCRIT.
//
//  Mesuré à l'écran, en production, par K-0083 puis K-0089 (Kasten
//  Samstag de `P-R08-BAUSTELLE`, rôle einsatzleiter) : le samedi étendu
//  à 07:00-19:00, `P-R01-VOLLZEIT` posé sur la ligne, la porte accepte
//  le nom — et la ligne n'affiche QUE son chip de charge hebdomadaire.
//  Le chip « ⚠ ArbZG », qui devait dire « cette journée dépasse dix
//  heures » au moment MÊME de la saisie, reste muet. La pastille « ⚠ »
//  de la carte du mosaïque, censée avertir sans qu'on ouvre le détail,
//  reste muette elle aussi — mesurée pendant une violation réelle de
//  repos (K-0089 : 10.0 h entre deux Schichten, moins que les onze de
//  l'ArbZG §5).
//
//  LA CAUSE, en une phrase : `arbzgMap` ÉCRIT ses avertissements sous
//  `namensSchluessel(nom)` — une clé en minuscules, décidée par le
//  n°321 — et trois lecteurs sur quatre les REDEMANDENT sous le nom tel
//  qu'il est écrit dans les Stammdaten ou dans la cellule. « Alain
//  Pierre Nguemnang|5 » ne trouve jamais « alain pierre nguemnang|5 ».
//  Le seul lecteur juste était celui des candidats libres de
//  l'assistant, corrigé en son temps par le n°321 ; les autres n'ont
//  jamais été mis à l'épreuve d'un conflit réel, parce que le seul banc
//  qui les couvrait (n°178) fabriquait lui-même sa carte en casse
//  d'origine — écrivain faux et lecteur faux s'accordaient, et le vert
//  ne prouvait rien.
//
//  C'est un avertissement de SÉCURITÉ qui manque, pour TOUT Mitarbeiter
//  réel : les 69 fiches portent des noms en casse humaine.
//
//  LA CORRECTION : la clé cesse d'être une concaténation recopiée à cinq
//  endroits. `arbzgSchluessel` la fabrique, `arbzgHinweise` la lit, les
//  deux vivent à côté de `namensSchluessel` — l'autorité du nom. Celui
//  qui écrit et ceux qui lisent appellent la même fonction ; aucun site
//  ne peut plus se tromper tout seul.
//
//  L'INVARIANT À NE PAS CASSER : `wer` reste le nom LISIBLE. On
//  normalise la clé, jamais ce qui s'affiche — un avertissement doit
//  encore nommer la personne comme la maison l'écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { namensSchluessel, arbzgSchluessel, arbzgHinweise } from "../lib/format.js";
import { emptyBlock } from "../lib/woche.js";
import { arbzgMap } from "../lib/planungsAssistent.js";
import { befund, EBENE, HINWEIS } from "../modules/einsatzsteuerung/logic.js";

//  Le nom est celui d'un vrai Mitarbeiter du Fuhrpark : c'est la casse
//  humaine qui fait le défaut, pas un caractère exotique.
const ALAIN = { id: "ma-alain", name: "Alain Pierre Nguemnang", start: "Beispielweg 7, Rodgau" };
const SD = { mitarbeiter: [ALAIN] };
const MONTAG = new Date(2026, 7, 10);       // KW 33
const SAMSTAG = 5, SONNTAG = 6;
const DATUM_SA = new Date(2026, 7, 15);

const PERDAY = () => Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

/** La semaine de K-0083, reconstituée : le samedi de `P-R08-BAUSTELLE`
 *  étendu à douze heures, avec Alain posé dessus. `sonntag` ajoute le
 *  second jour de K-0089 — celui qui écrase le repos à 10 h. */
function woche({ samstag = "07:00-19:00", sonntag = null } = {}) {
  const b = emptyBlock();
  b.titles[SAMSTAG] = "P-R08-BAUSTELLE";
  b.days[SAMSTAG] = { ...b.days[SAMSTAG], uhrzeit: samstag, status: "" };
  b.pers = [{ perDay: PERDAY() }];
  b.pers[0].perDay[SAMSTAG] = { funktion: "100 SI", gemeldet: ALAIN.name, abgerechnet: "", auto: "" };
  if (sonntag) {
    b.titles[SONNTAG] = "P-R08-BAUSTELLE";
    b.days[SONNTAG] = { ...b.days[SONNTAG], uhrzeit: sonntag, status: "" };
    b.pers[0].perDay[SONNTAG] = { funktion: "100 SI", gemeldet: ALAIN.name, abgerechnet: "", auto: "" };
  }
  return { tag: "10.08-16.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}

const ktx = (over = {}) => ({
  stammdaten: SD, maDokumente: [], dokumentTypen: [], maFunktionen: [],
  antraege: [], schulungen: [], verfuegbarkeit: {},
  qualis: [], arbzg: {}, unterkuenfte: [], ...over,
});
const entwurf = (tag, datum) => ({
  datum, baustelle: "P-R08-BAUSTELLE", tag,
  posten: [{ ma: ALAIN, funktion: "100 SI" }],
});

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : une seule clé, fabriquée par une seule fonction.
// ------------------------------------------------------------
describe("n°393 · UNIT — celui qui écrit et celui qui lit fabriquent la même clé", () => {
  it("① la clé passe par l'autorité du nom, jamais par la concaténation brute", () => {
    expect(arbzgSchluessel(ALAIN.name, SAMSTAG)).toBe(`${namensSchluessel(ALAIN.name)}|${SAMSTAG}`);
    expect(arbzgSchluessel(ALAIN.name, SAMSTAG), "c'est exactement ce que le défaut cherchait en vain")
      .not.toBe(`${ALAIN.name}|${SAMSTAG}`);
  });

  it("② ⭐ le nom des Stammdaten retrouve l'avertissement que le plan a écrit", () => {
    const karte = arbzgMap(woche());
    expect(arbzgHinweise(karte, ALAIN.name, SAMSTAG), "douze heures dépassent les dix de l'ArbZG")
      .toContain(">10h");
  });

  it("③ le défaut d'origine, REJOUÉ : la lecture brute ne trouvait rien", () => {
    const karte = arbzgMap(woche());
    expect(karte[`${ALAIN.name}|${SAMSTAG}`],
      "sans cette reproduction, le banc ne mesurerait rien").toBeUndefined();
    expect(Object.keys(karte), "la carte n'était pourtant pas vide").toHaveLength(1);
  });

  it("④ l'autre famille — le repos sous onze heures — se retrouve pareil", () => {
    const karte = arbzgMap(woche({ samstag: "11:00-20:00", sonntag: "06:00-14:00" }));
    expect(arbzgHinweise(karte, ALAIN.name, SONNTAG), "K-0089 : 10.0 h de repos, mesurées à l'écran")
      .toContain("<11h Ruhe");
  });

  it("⑤ une carte absente, un nom inconnu, un espace en trop : jamais d'explosion", () => {
    const karte = arbzgMap(woche());
    for (const vide of [null, undefined, {}]) expect(arbzgHinweise(vide, ALAIN.name, SAMSTAG)).toEqual([]);
    expect(arbzgHinweise(karte, "Personne Inconnue", SAMSTAG)).toEqual([]);
    expect(arbzgHinweise(karte, `  ${ALAIN.name}  `, SAMSTAG), "clean() fait partie de l'autorité")
      .toContain(">10h");
    expect(arbzgHinweise(karte, "", SAMSTAG)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les vrais lecteurs, sur la carte du vrai écrivain.
//  Sens 1 (plan → panneau) : ce que le plan viole doit paraître.
//  Sens 2 (panneau → nom affiché) : la clé se normalise, le nom non.
// ------------------------------------------------------------
describe("n°393 · KETTE — le panneau du Befund lit enfin ce que le plan a écrit", () => {
  it("⑥ ⭐ le cas d'écran de K-0083 : douze heures, et le Befund le dit", () => {
    const r = befund(ktx({ arbzg: arbzgMap(woche()) }), entwurf(SAMSTAG, DATUM_SA));
    const az = r.b.filter((x) => x.code === HINWEIS.ARBZG);
    expect(az, "muet avant le n°393, pour tout nom en casse humaine").toHaveLength(1);
    expect(az[0].text).toContain(">10h");
    expect(az[0].ebene, "un avertissement, jamais un interdit").toBe(EBENE.B);
  });

  it("⑦ ⭐ le cas d'écran de K-0089 : dix heures de repos, et le Befund le dit", () => {
    const w = woche({ samstag: "11:00-20:00", sonntag: "06:00-14:00" });
    const r = befund(ktx({ arbzg: arbzgMap(w) }), entwurf(SONNTAG, new Date(2026, 7, 16)));
    expect(r.b.filter((x) => x.code === HINWEIS.RUHEZEIT), "ArbZG §5").toHaveLength(1);
  });

  it("⑧ la clé se normalise, le nom affiché reste celui de la maison", () => {
    const r = befund(ktx({ arbzg: arbzgMap(woche()) }), entwurf(SAMSTAG, DATUM_SA));
    for (const x of r.b) expect(x.wer, "un avertissement nomme la personne comme elle s'écrit")
      .toBe(ALAIN.name);
  });

  it("⑨ une semaine sans violation ne fabrique toujours aucun avertissement", () => {
    const r = befund(ktx({ arbzg: arbzgMap(woche({ samstag: "07:00-15:00" })) }), entwurf(SAMSTAG, DATUM_SA));
    expect(r.b.filter((x) => x.code === HINWEIS.ARBZG || x.code === HINWEIS.RUHEZEIT)).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 bis — KETTE : les deux lecteurs qui vivent dans le JSX.
//  La pastille du mosaïque et le chip de la ligne planifiée ne sont pas
//  atteignables sans rendre l'écran ; ce qui SE mesure ici, c'est qu'ils
//  ne fabriquent plus leur clé eux-mêmes. Le verdict d'écran, lui, est
//  joué en production — c'est la loi du moteur, un banc n'est pas un
//  navigateur.
// ------------------------------------------------------------
describe("n°393 · KETTE — plus aucun site ne fabrique la clé dans son coin", () => {
  const QUELLEN = ["src/legacy/App.jsx", "src/modules/einsatzsteuerung/logic.js", "src/lib/planungsAssistent.js"];
  // Une indexation `…arbzg…[` : la carte lue par crochet, donc avec une clé
  // que l'appelant a bâtie lui-même.
  const ROH = /\w*[Aa]rbzg\w*\s*(?:\|\|\s*\{\})?\s*\)?\s*\[/g;

  for (const f of QUELLEN) {
    it(`⑩ ${f} passe par l'autorité, jamais par le crochet`, () => {
      const src = readFileSync(f, "utf8");
      const roh = src.match(ROH) || [];
      expect(roh, "trois sites muets à l'écran venaient exactement d'ici").toEqual([]);
    });
  }

  it("⑪ et l'autorité est bien celle du nom — une seule définition de la clé", () => {
    const src = readFileSync("src/lib/format.js", "utf8");
    expect(src, "arbzgSchluessel doit s'appuyer sur namensSchluessel, pas le recopier")
      .toMatch(/arbzgSchluessel\s*=\s*\([^)]*\)\s*=>\s*namensSchluessel\(/);
  });
});
