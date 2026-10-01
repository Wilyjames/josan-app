// ============================================================
//  DEFAUT n°336 — LE DIGEST MATINAL DE LA DIRECTION PARLE ALLEMAND EN
//  FRANCAIS, ET LE GARDIEN QUI DEVAIT L'INTERDIRE NE POUVAIT PAS LE VOIR.
//
//  Mesure en production le 22.08.2026, build `index-f4r_ElUu.js`, profil
//  Geschaeftsfuehrung, langue `fr` choisie au selecteur d'en-tete. Le cadre
//  de l'ecran est bien traduit (« RESUME DU MATIN », « Bonjour », « Ouvrir »,
//  « Premier aujourd'hui »), et pourtant DEUX des quatre lignes rendues ce
//  jour-la restent en allemand :
//
//    RESUME DU MATIN (4)
//      ⛔ Premier aujourd'hui: 69 Collaborateurs non planifiables   ← traduit
//      🕒 4 Schicht(en) nicht bestätigt                            ← ALLEMAND
//      ⛔ 69 Collaborateurs non planifiables                        ← traduit
//      ✅ 6 Baustelle(n) ohne LN                                    ← ALLEMAND
//      🧾 3 Chantier(s) sans recette enregistrée (facture manquante) ← traduit
//
//    🗂️ Verwaltung  ⚠ nicht planbar: 69   ← ALLEMAND
//    ⛽ Carburant   • offene Anfragen: 0   ← ALLEMAND
//
//  RELEVE MECANIQUE : six des huit lignes du digest et quatre libelles de
//  `koordination/logic.js` n'ont AUCUNE entree dans les cinq langues.
//
//  LA CAUSE N'EST PAS « on a oublie », C'EST LE GARDIEN. Le banc
//  `src/__tests__/i18n.coverage.test.js` promet, pour chacune des cinq
//  langues, que « chaque cle d'interface possede une traduction ». Il est
//  vert. Il ne voit pourtant AUCUNE de ces chaines, pour deux raisons
//  structurelles :
//    · il ne lit que les fichiers `.jsx` (`fichiersJsx`) — or ces quatre
//      libelles vivent dans `koordination/logic.js`, un `.js` ;
//    · il ne retient que `tt("litteral")` (visiteur `CallExpression`,
//      `arguments[0].type === "StringLiteral"`) — or le cockpit range ses
//      chaines dans un tableau puis rend `tt(p.text)` et `tt(m.label)` :
//      des VARIABLES, invisibles a son AST.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Les chaines SONT des
//  chaines d'interface ; le seul lecteur charge de les verifier ne peut pas
//  les atteindre, et son silence se lit comme une approbation.
//
//  CE BANC FERME LE TROU AUTREMENT : au lieu de relire la source, il APPELLE
//  les fonctions exportees sur leur DOMAINE ENTIER (`TODO_STATUS`,
//  `TODO_PRIO`, `TODO_QUELLE`, `ZIEL_STATUS`, les huit tuiles) et exige une
//  traduction pour chaque libelle qu'elles peuvent emettre. Aucune analyse
//  syntaxique, aucun faux positif, et il reste vrai quand le code evolue.
//
//  CE QUI EST MESURE ET NON CORRIGE, ET DIT COMME TEL :
//    · `haupt` des tuiles (`3 Schichten`) est une chaine INTERPOLEE, et le
//      composant la rend SANS `tt` (`{c.haupt}`, GfCockpit.jsx l.282) : deux
//      empechements, pas un. Meme limite structurelle que les six escalades
//      soeurs du n°334. Constat, pas correctif.
//    · un balayage grossier `label|text|titel` sur tout `src/modules` et
//      `src/lib` remonte 184 chaines sans traduction complete, mais la
//      plupart sont des donnees de demonstration (`repository.js` : messages
//      de chat, rapports temoins). Elles demandent une lecture piece par
//      piece, pas un gardien elargi a l'aveugle. Ce tick ferme les DEUX
//      structures prouvees a l'ecran, et laisse le reste ouvert en file.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, expect, it } from "vitest";
import {
  TODO_PRIO, TODO_QUELLE, TODO_STATUS, ZIEL_STATUS,
  abteilungsKacheln, prioInfo, quelleInfo, statusInfo, zielStatusInfo,
} from "../logic.js";
// 29.09.2026 · D4 — le Morgen-Digest est devenu une VUE de la file unique :
// ses lignes viennent des regles de `lib/entscheidungen.js`, et les quatre
// que la file ne porte pas vivent dans une table nommee.
import { DIGEST_AUSSERHALB } from "../sichten.js";
import { ENTSCHEIDUNG_REGELN } from "../../../lib/entscheidungen.js";
import auto from "../../../i18n.auto.js";
import { ttFor } from "../../../i18n.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

// « Traduit » ne veut pas dire « different ». Mesure du 22.08 : la priorite
// `Info` s'ecrit « Info » en fr, en, pl et ro — le dictionnaire PORTE la cle,
// et sa valeur est identique. Comparer les chaines aurait invente un defaut
// la ou il n'y en a pas. Le critere est donc la PRESENCE de la cle (comme
// dans `i18n.coverage`), ou, a defaut, une traduction reellement differente
// — ce second cas rattrape les chaines rangees dans `i18n.js` a la main.
const couvert = (cle, l) =>
  Object.prototype.hasOwnProperty.call(auto[l] || {}, cle) || ttFor(l, cle) !== cle;
const traduit = (cle) => LANGUES.filter((l) => couvert(cle, l));

// Les huit tuiles, remplies : chaque metrique doit exister pour etre lue.
const TOUTES_TUILES = abteilungsKacheln({
  einsatz: { schichten: 3, unbestaetigt: 4, stellungnahmen: 0 },
  kraftstoff: { betrag: 120, offen: 2, belegeFehlen: 1 },
  fuhrpark: { kfzKosten: 90, fahrzeuge: 44, tuevFaellig: 4 },
  verwaltung: { kosten: 3108, nichtPlanbar: 69, dokLaeuftAb: 1 },
  lohn: { summe: 660, mitarbeiter: 69, stunden: 45 },
  ln: { offen: 6, gesamt: 7, abgelehnt: 0 },
  material: { positionen: 4, radar: 0, nachbestellen: 0 },
  statistiker: { gewinn: -3768, plus: 1, minus: 0, ohneErloes: 3 },
});

const GF = path.resolve(process.cwd(), "src/modules/koordination/components/GfCockpit.jsx");
const GF_SOURCE = fs.readFileSync(GF, "utf8");

/** LES LIBELLES QUE LE MORGEN-DIGEST PEUT MONTRER — le banc suit le code.
 *
 *  29.09.2026 · D4 : ils ne sont plus un tableau ecrit au corps du composant,
 *  qu'on lisait en texte source. Le digest est une VUE de la file unique : il
 *  peut donc montrer la phrase de N'IMPORTE LAQUELLE des quinze regles, plus
 *  les quatre lignes que la file ne porte pas. On lit les VALEURS des deux
 *  tables — c'est plus large qu'avant (dix-neuf phrases au lieu de huit) et
 *  plus sur : une valeur ne peut pas etre un commentaire. */
function digestEtiketten() {
  return [
    ...ENTSCHEIDUNG_REGELN.map((r) => r.text),
    ...DIGEST_AUSSERHALB.map((z) => z.text),
  ];
}

describe("n°336 · UNIT — le domaine ENTIER des libelles de koordination", () => {
  it("① les huit tuiles ont un titre traduit dans les cinq langues", () => {
    expect(TOUTES_TUILES).toHaveLength(8);
    for (const k of TOUTES_TUILES) {
      expect(traduit(k.titel), `${k.rolle} · ${k.titel}`).toHaveLength(5);
    }
  });

  it("② chaque metrique de chaque tuile est traduite dans les cinq langues", () => {
    const labels = TOUTES_TUILES.flatMap((k) => k.metriken.map((m) => m.label));
    expect(labels.length).toBeGreaterThanOrEqual(16);
    // les deux que l'ecran du 22.08 a rendues en allemand
    expect(labels).toContain("nicht planbar");
    expect(labels).toContain("offene Anfragen");
    for (const l of labels) expect(traduit(l), l).toHaveLength(5);
  });

  // 04.09.2026 (20 h 00), WILFRID — « le meme cycle de suivi » pour une
  // Aufgabe : `unzureichend` est le neuvieme statut. Le banc ne mesure pas un
  // NOMBRE pour lui-meme, il refuse un ECHANTILLON : la longueur suit le
  // catalogue, la regle (« chaque libelle traduit dans les cinq langues »),
  // elle, ne bouge pas d'un pouce.
  it("③ `statusInfo` sur TOUT `TODO_STATUS` — les neuf, pas un echantillon", () => {
    expect(TODO_STATUS).toHaveLength(9);
    const labels = TODO_STATUS.map((s) => statusInfo(s).label);
    // les deux trous mesures : `in_arbeit` et `blockiert`
    expect(labels).toContain("in Bearbeitung");
    expect(labels).toContain("blockiert");
    for (const l of labels) expect(traduit(l), l).toHaveLength(5);
  });

  it("④ `prioInfo`, `quelleInfo` et `zielStatusInfo` sur leurs domaines complets", () => {
    const labels = [
      ...TODO_PRIO.map((p) => prioInfo(p).label),
      ...TODO_QUELLE.map((q) => quelleInfo(q).label),
      ...ZIEL_STATUS.map((z) => zielStatusInfo(z).label),
    ];
    expect(labels.length).toBe(TODO_PRIO.length + TODO_QUELLE.length + ZIEL_STATUS.length);
    for (const l of labels) expect(traduit(l), l).toHaveLength(5);
  });
});

describe("n°336 · KETTE — koordination → i18n, et retour", () => {
  it("⑤ l'assertion a des dents : une cle absente revient en allemand", () => {
    const inventee = "Diese Zeichenkette steht in keinem Wörterbuch (n°336)";
    expect(traduit(inventee)).toHaveLength(0);
    for (const l of LANGUES) expect(ttFor(l, inventee)).toBe(inventee);
  });

  it("⑥ chaque ligne du Morgen-Digest est traduite dans les cinq langues", () => {
    const etiketten = digestEtiketten();
    // 30.09.2026 · E4 (update 16) : la vingtième ligne, « Stunden vom
    // Lohn-Manager abgerechnet — noch nicht angesehen ».
    //
    // 01.10.2026 — CE NOMBRE ÉTAIT ROUGE SUR LA TÊTE AVANT S1 (vingt-cinq
    // lignes pour vingt attendues), parce que la fusion de L3 avait ajouté cinq
    // règles à la file sans que ce compte le sache. Un nombre écrit en dur ici
    // DOUBLAIT celui de `d1-die-eine-warteschlange-des-entscheidungen`, qui est
    // le seul juge du compte des règles : il les compte exactement (vingt-deux)
    // ET nomme chaque code neuf. Deux comptes du même fait, c'est le tort que
    // D4 ferme partout ailleurs.
    //
    // Ce que ce cas garde, et qui ne faiblit pas : que le digest ne PERDE pas
    // de lignes (le cliquet ci-dessous), et que CHACUNE soit traduite dans les
    // cinq langues — la boucle qui suit, qui est sa vraie dent.
    expect(etiketten.length, "le digest ne montre plus toutes les règles de la file")
      .toBe(ENTSCHEIDUNG_REGELN.length + DIGEST_AUSSERHALB.length);
    expect(etiketten.length, "le digest a PERDU des lignes").toBeGreaterThanOrEqual(26);
    // Les cinq lignes que l'ecran du 22.08 a rendues en allemand. Trois
    // d'entre elles sont devenues des FAITS de la file unique (D4) : leur
    // phrase a perdu son compte entre parentheses, parce que le nombre voyage
    // desormais a cote de la cle au lieu d'y entrer (S74, 05.09) — ce qui les
    // rend traduisibles PARTOUT, et pas seulement la ou `tt` sait couper.
    for (const attendu of ["Schicht nicht bestätigt", "Tankbeleg fehlt", "LN fehlt",
      "Baustelle(n) im Minus", "Material überfällig (Rückgabe einfordern)"]) {
      expect(etiketten, attendu).toContain(attendu);
    }
    for (const e of etiketten) expect(traduit(e), e).toHaveLength(5);
  });

  it("⑦ la forme meme qui echappe au gardien `i18n.coverage` est nommee ici", () => {
    // Ces deux appels sont la RAISON d'etre de ce banc : `tt` recoit une
    // variable, donc le visiteur AST de `i18n.coverage` ne voit rien.
    expect(GF_SOURCE).toMatch(/\{tt\(p\.text\)\}/);
    expect(GF_SOURCE).toMatch(/\{tt\(m\.label\)\}/);
    // et l'autre moitie du trou : le fichier qui porte les libelles de tuile
    // n'est pas un `.jsx`.
    expect(fs.existsSync(path.resolve(process.cwd(), "src/modules/koordination/logic.js"))).toBe(true);
  });

  it("⑧ le chiffre principal des tuiles reste hors traduction — constat assume", () => {
    // `haupt` est interpole ET rendu sans `tt` : aucune traduction n'est
    // possible aujourd'hui. Le banc le CONSTATE pour que la regression soit
    // visible le jour ou quelqu'un croit l'avoir traduit.
    const einsatz = TOUTES_TUILES.find((k) => k.rolle === "einsatzleiter");
    expect(einsatz.haupt).toBe("3 Schichten");
    expect(GF_SOURCE).toMatch(/\{c\.haupt\}/);
    expect(GF_SOURCE).not.toMatch(/\{tt\(c\.haupt\)\}/);
  });
});
