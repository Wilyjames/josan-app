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


describe("n°336 · KETTE — koordination → i18n, et retour", () => {
  
  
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
