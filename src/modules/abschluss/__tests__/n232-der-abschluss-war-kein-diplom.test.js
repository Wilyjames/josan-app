// n°232 — LE MOT DE LA CLOTURE DISAIT « DIPLOME »
//
// L ecran du Monatsabschluss est le seul endroit ou l application AVERTIT que
// les chiffres d un mois deja ferme ont bouge. En production, en francais, cette
// alerte disait :
//
//     « Le mois a change depuis l'obtention du diplome: 88,00 EUR ->
//       709,29 EUR (+621,29 EUR). Veuillez expliquer ou completer a nouveau
//       pour le mois. »
//
// Les chiffres etaient justes — c est le n°231 qui les a portes jusqu aux
// portes d export. Le MOT, lui, mentait : `Abschluss` avait ete lu dans son
// sens scolaire (obtenir un diplome) et non dans son sens metier (fermer le
// mois), et `abschliessen` dans le sens « completer » et non « clore ». La
// phrase qui doit faire agir demandait donc de COMPLETER un mois qu il faut
// RE-CLORE. Famille (ii) — une valeur que personne ne lit : le fait metier
// existait, calcule et affiche, mais la couche de traduction ne le lisait pas
// et le remplacait par un autre.
//
// LECON 48 — un mot est une assertion, et se teste comme un calcul.
//
// BALAYAGE DE FAMILLE. Le motif n est pas « une chaine fausse » mais « le mot
// de la fermeture lu dans son sens scolaire ». Il frappait CINQ chaines
// allemandes, dans les CINQ langues (25 lignes de `src/i18n.auto.js`) :
//   1. "Der Monat hat sich seit dem Abschluss verändert"   -> diplome
//   2. "Unverändert seit dem Abschluss."                   -> diplome
//   3. "Bitte erklären oder Monat neu abschließen."        -> completer
//   4. "Die offenen Punkte werden im Abschluss vermerkt."  -> en conclusion
//   5. "🔒 Kontrolle abschließen"  (bouton Praesenzkontrolle) -> inspection complete
//
// VALEUR ATTENDUE — elle ne vient pas du code corrige, elle vient de la
// convention DEJA JUSTE de l application sur le meme fait metier :
//   "Häkchen „abgerechnet“ = Monats-Abschluss je Mitarbeiter" -> fr « cloture
//   mensuelle », en « monthly closing », tr « aylık kapanış », pl « zamknięcie
//   miesięczne », ro « închidere lunară » ; et "Kontrolle abschließen?" (la
//   confirmation du meme bouton) -> « Clore le controle ? », « Close the
//   check? », « Kontrol kapatılsın mı? », « Zamknąć kontrolę? », « Închizi
//   controlul? ». L application avait donc DEUX rendus justes et CINQ faux
//   par langue, sur le meme verbe.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { ttFor } from "../../../i18n.js";
import { schnappschuss, abweichungZumSchnappschuss } from "../logic.js";
import { euro } from "../../../lib/format.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

/** Le texte source sans ses commentaires — un banc qui casse quand on
 *  documente apprend a ne plus documenter. */
function sansCommentaires(rel) {
  return readFileSync(join(RACINE, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
}

/** Les litteraux passes a tt("...") dans un fichier d ecran. */
function clesEcran(rel) {
  const src = sansCommentaires(rel);
  // 24.12. : tt(cond ? "a" : "b") demande aussi ses deux phrases (après un Nachtrag compensé, l'écran dit l'autre)
  return [...new Set([...src.matchAll(/tt\((?:[^"?]*\? *"([^"]*)" *: *)?"([^"]*)"\)/g)].flatMap((m) => [m[1], m[2]]).filter(Boolean))];
}

const ECRAN_MOIS = join("modules", "abschluss", "components", "MonatsAbschluss.jsx");
const ECRAN_KONTROLLE = join("modules", "durchfuehrung", "components", "PraesenzKontrolle.jsx");

// Les cinq chaines que le balayage de famille a nommees.
const CHAINES = [
  "Der Monat hat sich seit dem Abschluss verändert",
  "Unverändert seit dem Abschluss.",
  "Bitte erklären oder Monat neu abschließen.",
  "Die offenen Punkte werden im Abschluss vermerkt.",
  "🔒 Kontrolle abschließen",
];

// Par langue : le mot de la FERMETURE que l application emploie deja ailleurs
// pour ce meme fait, et les mots du sens SCOLAIRE qui l avaient remplace.
const LANGUES = {
  fr: { ferme: /cl[oô]/i, scolaire: /dipl[oô]m|graduat|conclusion|compl[eé]t|complète/i },
  en: { ferme: /clos(e|ing)/i, scolaire: /graduat|diploma|conclusion|complete/i },
  tr: { ferme: /kapa/i, scolaire: /mezun|tamamla|sonuç bölüm|tam inceleme/i },
  pl: { ferme: /zamkn/i, scolaire: /studi|uzupełni|wnioskach|pełna inspekcja/i },
  // `nchi(d|z)` et non `nchid` : le roumain conjugue « a inchide » en
//   « Închizi controlul? ». Mesure du banc, pas du produit.
  ro: { ferme: /nchi(d|z)/i, scolaire: /absolvir|concluzie|completa|inspecție completă/i },
};

const LANGS_TRAD = Object.keys(LANGUES);


describe("n232 — KETTE amont : l ecran remet bien CES cles au traducteur", () => {
  // Sens 1 — CALLER -> MODULE. Une cle qui derive dans le JSX ne casse rien
  // visiblement : `tt()` rend l allemand tel quel. L alerte redeviendrait donc
  // muette en francais sans qu un seul test rougisse. On mesure le contrat.
  it("MonatsAbschluss.jsx passe les trois phrases de la cloture a tt()", () => {
    const cles = clesEcran(ECRAN_MOIS);
    for (const de of CHAINES.slice(0, 4)) {
      expect(cles, `${de} n est plus demandee par l ecran`).toContain(de);
    }
  });

  it("PraesenzKontrolle.jsx passe le bouton ET sa confirmation a tt()", () => {
    const cles = clesEcran(ECRAN_KONTROLLE);
    expect(cles).toContain("🔒 Kontrolle abschließen");
    expect(cles).toContain("Kontrolle abschließen?");
  });

  });

describe("n232 — KETTE aval : le chiffre du module et le mot arrivent ensemble", () => {
  // Sens 2 — MODULE -> CONSUMER. Les VRAIS calculs de `abschluss/logic.js`
  // produisent l ecart ; la VRAIE couche i18n produit la phrase ; on recompose
  // la ligne exactement comme MonatsAbschluss.jsx:163-169 la rend, et on la
  // compare a ce qui a ete MESURE en production.
  const photo = schnappschuss({
    monat: "2026-08",
    lohnRes: { summe: { mitarbeiter: 3, count: 3, netMin: 1140, brutto: 88 } },
  });
  const vivant = { summe: { mitarbeiter: 3, count: 3, netMin: 1140, brutto: 709.29 } };

  /** La ligne d alerte telle que le JSX l assemble. */
  const ligneAlerte = (lang, ab) => `⚠ ${ttFor(lang, CHAINES[0])}: `
    + `${euro(ab.damals)} → ${euro(ab.jetzt)} `
    + `(${ab.differenz > 0 ? "+" : ""}${euro(ab.differenz)}). `
    + `${ttFor(lang, CHAINES[2])}`;

  it("le module de cloture donne bien l ecart mesure en production", () => {
    const ab = abweichungZumSchnappschuss(photo, vivant);
    expect(ab.damals).toBe(88);
    expect(ab.jetzt).toBe(709.29);
    expect(ab.differenz).toBe(621.29);
    expect(ab.auffaellig).toBe(true);
  });

  
  it("les quatre autres langues portent le meme chiffre et leur mot juste", () => {
    const ab = abweichungZumSchnappschuss(photo, vivant);
    for (const lang of LANGS_TRAD) {
      const ligne = ligneAlerte(lang, ab);
      // Les deux bouts cites egaux : le chiffre du module est dans la phrase.
      expect(ligne, `montants ${lang}`).toContain("88,00 €");
      expect(ligne, `montants ${lang}`).toContain("709,29 €");
      expect(ligne, `ecart ${lang}`).toContain("(+621,29 €)");
      expect(ligne, `mot scolaire encore la en ${lang}`).not.toMatch(LANGUES[lang].scolaire);
    }
  });

  
  it("le mot de la cloture n a pas emporte les montants avec lui", () => {
    // n°230/n°231 restent vrais : corriger un mot ne touche pas un euro.
    const ab = abweichungZumSchnappschuss(photo, vivant);
    expect(photo.lohn.brutto).toBe(88);
    expect(ab.jetzt - ab.damals).toBeCloseTo(621.29, 2);
    expect(euro(ab.jetzt)).toBe("709,29 €");
  });
});
