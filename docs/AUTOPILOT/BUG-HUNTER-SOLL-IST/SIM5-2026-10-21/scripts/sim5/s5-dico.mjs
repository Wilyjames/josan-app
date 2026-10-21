// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · LE DICTIONNAIRE DE LA MAISON, COTE NODE.
//
//  A QUOI IL SERT, ET POURQUOI IL EST INDISPENSABLE ICI :
//
//  1. LA REGLE DE PREUVE. Le staging porte des FICHES REELLES IMPORTEES
//     (CONSIGNES-SIM5.md §7 : « Aucune capture ne doit montrer une personne
//     autre que les cinq salaries du jeu »). Mesure du 21.10 (S5) : l'ecran
//     /unterkunft affiche le nom d'une personne qui n'est PAS des cinq du
//     jeu. Un releve de texte brut mis sous evidence/ emporterait ces noms
//     dans le depot. Ce module donne le filtre qui l'empeche PAR
//     CONSTRUCTION : seule une chaine QUI EST UNE CHAINE DE LA MAISON (une
//     cle du dictionnaire) est jamais ecrite dans une preuve. Tout le reste
//     — noms, adresses, montants, dates — est compte, jamais recopie.
//
//  2. LA REGLE DE LECTURE. « Une phrase qui porte un nombre n'est pas une
//     cle de traduction » : la comparaison de-vs-langue ne peut pas se faire
//     a l'oeil sur du texte rendu. Ici, la question se pose au DICTIONNAIRE
//     lui-meme : la maison a-t-elle une traduction pour cette chaine, dans
//     cette langue, et l'ecran l'a-t-il appliquee ?
// ============================================================
import { ttFor, uebersetzungenEinmischen } from "../../../../../../src/i18n.js";
import auto from "../../../../../../src/i18n.auto.js";

export const LANGUES_TRADUITES = Object.freeze(["fr", "en", "tr", "pl", "ro"]);

uebersetzungenEinmischen(auto); // le tableau auto entre une fois pour toutes

/** Les chaines sources (allemandes) que le tableau auto connait. */
export const CLES_AUTO = new Set(Object.keys(auto.fr || {}));

/** Cette chaine est-elle une chaine DE LA MAISON (et non une donnee) ? */
export function estChaineMaison(s) {
  if (!s) return false;
  if (CLES_AUTO.has(s)) return true;
  return LANGUES_TRADUITES.some((l) => ttFor(l, s) !== s); // bloc cure de i18n.js
}

/**
 * Le verdict d'UNE chaine vue a l'ecran dans la langue `lang`, sachant
 * qu'elle etait deja la, identique, en allemand.
 *   · "donnee"        : pas une chaine de la maison — jamais recopiee.
 *   · "identique_dico": la maison la traduit par elle-meme (« Chat », « Cockpit »,
 *                       un nom propre) — ce n'est PAS un defaut.
 *   · "non_applique"  : la maison A une traduction, l'ecran montre l'allemand
 *                       → ECART.
 *   · "cle_absente"   : la maison connait la chaine dans une AUTRE langue mais
 *                       pas dans celle-ci → BLANC (trou de dictionnaire).
 *   · "hors_dico"     : chaine de la maison connue seulement par le bloc cure
 *                       et sans entree pour aucune langue → BLANC.
 */
export function verdictChaine(s, lang) {
  if (!estChaineMaison(s)) return { classe: "donnee" };
  const t = ttFor(lang, s);
  if (t !== s) return { classe: "non_applique", attendu: t };
  if (CLES_AUTO.has(s)) {
    const v = (auto[lang] || {})[s];
    if (v === undefined) return { classe: "cle_absente" };
    if (v === s) return { classe: "identique_dico" };
    return { classe: "non_applique", attendu: v };
  }
  const ailleurs = LANGUES_TRADUITES.filter((l) => l !== lang && ttFor(l, s) !== s);
  if (ailleurs.length) return { classe: "cle_absente", traduite_en: ailleurs };
  return { classe: "hors_dico" };
}

/** Le texte d'un element peut-il etre mis sous evidence/ ? Oui seulement si
 *  CHACUNE de ses lignes est une chaine de la maison. */
export function texteSansDonnee(texte) {
  const lignes = String(texte || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (!lignes.length) return false;
  return lignes.every((l) => estTexteDeLaMaison(l));
}

// ------------------------------------------------------------
//  LE SECOND SIGNAL : LES LITTERAUX DU CODE SOURCE.
//
//  Mesure du 21.10 (S5) : l'ecran turc de /unterkunft montre « Entfernung
//  unbekannt » — de l'allemand, en pleine page turque. Le dictionnaire ne
//  connait PAS cette chaine : le seul test « est-ce une cle ? » la classait
//  donc comme une DONNEE, et le defaut se serait perdu. Une chaine ecrite
//  EN DUR dans src/ est pourtant, par definition, un texte de la maison et
//  non une donnee de personne. Cet index le dit exactement, sans heuristique
//  de langue : on lit les litteraux du code.
//
//  Les nombres sont MASQUES des les deux cotes (« 16 Tage » ↔ « ${n} Tage »)
//  parce qu'une phrase qui porte un nombre n'est pas une cle de traduction,
//  et parce qu'un chiffre vu a l'ecran ne doit pas entrer dans une preuve.
// ------------------------------------------------------------
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const SRC = join(ICI, "..", "..", "..", "..", "..", "..", "src");

/** Les chiffres (et les trous de gabarit) deviennent « # » : des deux cotes
 *  de la comparaison, et dans tout texte qui part en preuve. */
export const masquerNombres = (s) => String(s == null ? "" : s)
  .replace(/\$\{[^}]*\}/g, "#")
  .replace(/\d[\d.,:\u00a0 ]*\d|\d/g, "#")
  .replace(/#+/g, "#")
  .trim();

function fichiersSrc(dir, aus = []) {
  let e = []; try { e = readdirSync(dir, { withFileTypes: true }); } catch { return aus; }
  for (const x of e) {
    if (x.name === "node_modules" || x.name === "__tests__" || x.name.startsWith(".")) continue;
    const p = join(dir, x.name);
    if (x.isDirectory()) fichiersSrc(p, aus);
    else if (/\.(js|jsx)$/.test(x.name) && !/\.test\.|i18n\.auto\.js$/.test(x.name)) {
      try { if (statSync(p).size < 4e6) aus.push(p); } catch { /* illisible */ }
    }
  }
  return aus;
}

const LITTERAUX = new Set();
const LITTERAUX_MASQUES = new Set();
for (const f of fichiersSrc(SRC)) {
  let t = ""; try { t = readFileSync(f, "utf8"); } catch { continue; }
  for (const m of t.matchAll(/"((?:[^"\\\n]|\\.){3,160})"|'((?:[^'\\\n]|\\.){3,160})'|`((?:[^`\\]|\\.){3,160})`/g)) {
    const brut = (m[1] ?? m[2] ?? m[3] ?? "").replace(/\\n/g, " ").replace(/\\"/g, '"').replace(/\\'/g, "'").trim();
    if (brut.length < 3 || brut.length > 160) continue;
    if (/^[\w.$/@-]+$/.test(brut)) continue;          // un identifiant, un chemin, une classe CSS
    LITTERAUX.add(brut);
    LITTERAUX_MASQUES.add(masquerNombres(brut));
  }
}
export { LITTERAUX, LITTERAUX_MASQUES };

/** Cette chaine vue a l'ecran est-elle ECRITE EN DUR dans src/ ? */
export function estLitteralDuCode(s) {
  if (!s) return false;
  if (LITTERAUX.has(s)) return true;
  const m = masquerNombres(s);
  return m.length >= 3 && LITTERAUX_MASQUES.has(m);
}

/** Chaine de la maison au sens LARGE : cle du dictionnaire OU litteral du
 *  code. C'est ce test-la qui autorise une chaine a entrer dans une preuve. */
export function estTexteDeLaMaison(s) { return estChaineMaison(s) || estLitteralDuCode(s); }
