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

/**
 * Cette chaine est-elle une CLE EXACTE du dictionnaire ?
 *
 * ⚠ ON N'UTILISE PAS `ttFor(l, s) !== s` POUR CELA. Mesure du 21.10 (S5) :
 * `i18n.js#ausWoerterbuch` ne fait pas qu'une recherche exacte — il coupe
 * aussi sur « : », « · », « — » et sur les parentheses, et traduit le
 * MORCEAU qu'il reconnait. Un message libre ecrit par une personne
 * (« Du: … ») rendait donc `ttFor !== s` et passait pour une chaine de la
 * maison : le texte d'autrui serait entre dans une preuve. La seule question
 * sure est : cette chaine est-elle une CLE, entiere ?
 */
export function estChaineMaison(s) {
  return !!s && CLES_AUTO.has(s);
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
  if (!CLES_AUTO.has(s)) return estLitteralDuCode(s) ? { classe: "litteral_de_src_absent_du_dictionnaire" } : { classe: "donnee" };
  const v = (auto[lang] || {})[s];           // lecture EXACTE, jamais ausWoerterbuch
  if (v === undefined) {
    const ailleurs = LANGUES_TRADUITES.filter((l) => l !== lang && (auto[l] || {})[s] !== undefined);
    return { classe: "cle_absente", traduite_en: ailleurs };
  }
  if (v === s) return { classe: "identique_dico" };
  return { classe: "non_applique", attendu: v };
}

/** Le texte d'un element peut-il etre mis sous evidence/ ? Oui seulement si
 *  CHACUNE de ses lignes est une chaine de la maison. */
export function texteSansDonnee(texte) {
  const lignes = String(texte || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (!lignes.length) return false;
  return lignes.every((l) => recopiable(l));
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
    // Un identifiant, un chemin, une classe CSS — mais PAS un mot allemand
    // seul (« FUNKTIONEN », « Lohnbuchhaltung ») : l'ancien test les jetait
    // avec l'eau du bain et perdait de vrais libelles.
    if (/^[\w.$/@-]+$/.test(brut) && (/[./@]/.test(brut) || /^[a-z_$]/.test(brut) || /[-_]/.test(brut))) continue;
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
export function estTexteDeLaMaison(s) { return recopiable(s); }

// ------------------------------------------------------------
//  LE GARDE-FOU DE CONFIDENTIALITE, ET POURQUOI IL EXISTE.
//
//  Mesure du 21.10 (S5) : `src/lib/dispo/wocheErsetzenPlan.js` porte EN DUR
//  des noms de personnes reelles. L'index des litteraux du code, pris seul,
//  les laissait donc passer pour « du texte de la maison » — et trois noms
//  de personnes qui ne sont PAS des cinq du jeu sont entres dans un premier
//  rendu de `ist/formes-X16.json`. CONSIGNES-SIM5.md §7 l'interdit.
//
//  La regle qui ferme cela ne devine pas ce qu'est un nom : elle demande que
//  CHAQUE mot de trois lettres ou plus de la chaine soit un mot que le
//  dictionnaire allemand de la maison emploie deja. Un nom de famille n'y est
//  pas. Un code de vacation importe (« ATWS BED », « WS HFE ») n'y est pas non
//  plus — et c'est juste : ce sont des donnees du plan, pas des libelles a
//  traduire.
// ------------------------------------------------------------
const MOTS_ALLEMANDS = new Set();
for (const k of CLES_AUTO) {
  for (const m of String(k).toLowerCase().match(/\p{L}{3,}/gu) || []) MOTS_ALLEMANDS.add(m);
}
export { MOTS_ALLEMANDS };

/** Tous ses mots de 3 lettres ou plus sont-ils des mots que la maison emploie
 *  deja en allemand — et y en a-t-il au moins un ? */
export function motsTousConnus(s) {
  const mots = String(s || "").toLowerCase().match(/\p{L}{3,}/gu) || [];
  if (!mots.length) return false;
  return mots.every((m) => MOTS_ALLEMANDS.has(m));
}

/**
 * CETTE CHAINE PEUT-ELLE ETRE RECOPIEE DANS UNE PREUVE ?
 * C'est le seul test que les rendus doivent appeler.
 *   · une CLE EXACTE du dictionnaire : oui, c'est un libelle de la maison ;
 *   · un LITTERAL du code : oui, mais seulement si tous ses mots sont des
 *     mots allemands que la maison emploie deja (garde-fou ci-dessus).
 * Tout le reste est COMPTE, jamais recopie.
 */
export function recopiable(s) {
  if (!s) return false;
  if (CLES_AUTO.has(s)) return true;
  return estLitteralDuCode(s) && motsTousConnus(s);
}

// ------------------------------------------------------------
//  LE TROISIEME SIGNAL : LA VALEUR TRADUITE, POUR UN ECRAN QUI N'EST PAS
//  EN ALLEMAND.
//
//  Mesure du 21.10 (S5) : le premier jeu de captures a rendu 0 preuve sur
//  19 tentatives. La cause n'etait pas la confidentialite : `recopiable()`
//  ne connait que des chaines ALLEMANDES (les cles du dictionnaire et les
//  litteraux de src/). Sur un ecran turc, le menu de gauche porte les
//  VALEURS turques du dictionnaire — 1 ligne « de la maison » sur 52, alors
//  que les 52 sont des libelles de la maison. Le garde refusait donc tout
//  ecran traduit par construction.
//
//  Ce qu'on ajoute n'ouvre rien : une valeur de `src/i18n.auto.js` est une
//  chaine LIVREE DANS LE DEPOT, ecrite par la maison, pas une donnee de
//  fiche — verifie le 21.10 : aucune des 65 900 valeurs ne porte un des noms
//  vus a l'ecran de staging. Et on ne l'accepte que si SA CLE allemande
//  passe deja le garde-fou `motsTousConnus` : la traduction d'un libelle sur
//  lequel on se serait refuse reste refusee.
// ------------------------------------------------------------
const VALEURS = new Map();          // lang -> Set de valeurs recopiables
const VALEURS_MASQUEES = new Map(); // lang -> Set des memes, nombres masques

function valeursDe(lang) {
  if (VALEURS.has(lang)) return VALEURS.get(lang);
  const brut = new Set(), masq = new Set();
  const table = auto[lang] || {};
  for (const [k, v] of Object.entries(table)) {
    if (typeof v !== "string" || !v) continue;
    if (!motsTousConnus(k)) continue;   // la cle allemande doit deja passer le garde-fou
    brut.add(v);
    const m = masquerNombres(v);
    if (m.length >= 3) masq.add(m);
  }
  VALEURS.set(lang, brut); VALEURS_MASQUEES.set(lang, masq);
  return brut;
}

/** Recopiable SUR UN ECRAN DONNE : chaine de la maison en allemand, ou
 *  valeur livree du dictionnaire pour la langue affichee. */
export function recopiableEn(s, lang) {
  if (!s) return false;
  if (recopiable(s)) return true;
  if (NOMS_DE_LANGUE.has(s)) return true;
  if (!lang || lang === "de" || !LANGUES_TRADUITES.includes(lang)) return false;
  valeursDe(lang);
  if (VALEURS.get(lang).has(s)) return true;
  const m = masquerNombres(s);
  return m.length >= 3 && VALEURS_MASQUEES.get(lang).has(m);
}

/** Une ligne qui ne porte aucune lettre (un compteur, une puce, « ▾ ») ne
 *  peut designer personne : elle ne bloque pas une capture. */
const sansLettre = (s) => !/\p{L}/u.test(String(s || ""));

/** Aucun mot de trois lettres ou plus : « KW43 », « Mo », « Σ h », « … +12 ».
 *  Un nom de famille importe en porte toujours un — c'est exactement ce que
 *  le garde-fou `motsTousConnus` cherche. Un morceau qui n'en porte aucun ne
 *  peut donc designer personne. */
const sansMotNommable = (s) => !/\p{L}{3,}/u.test(String(s || ""));

/** Les ornements de bord : l'icone « ⓘ », la fleche « ▾ », la puce. On les
 *  retire avant de comparer, jamais au milieu : « ⓘ Info » est le libelle
 *  « Info » de la maison, pas une donnee. */
const sansOrnement = (s) => String(s || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{N}%)]+$/u, "").trim();

/** Les separateurs que la maison met entre un libelle et son compte :
 *  « Archiv (3) », « KW 43 · 19.10. », « Lohn — offen ». */
const MORCEAUX = /[()·•|/,;]|\s[—–]\s|:\s/;

/** UNE LIGNE PEUT-ELLE PARTIR EN PREUVE ?
 *  Soit elle est, entiere, un texte de la maison dans la langue affichee ;
 *  soit CHACUN de ses morceaux l'est, ou ne nomme personne. Un nom de
 *  personne ne porte pas de separateur : il reste un seul morceau, et ce
 *  morceau est refuse. Le decoupage ne peut donc pas ouvrir la porte — il ne
 *  fait que rendre lisibles les libelles que la maison assemble elle-meme. */
export function ligneSansDonnee(l, lang) {
  const t = sansOrnement(l);
  if (!t || sansLettre(t) || sansMotNommable(t)) return true;
  if (recopiableEn(t, lang)) return true;
  const morceaux = t.split(MORCEAUX).map((x) => sansOrnement(x)).filter(Boolean);
  if (morceaux.length < 2) return false;
  return morceaux.every((m) => sansLettre(m) || sansMotNommable(m) || recopiableEn(m, lang));
}

/** Le texte d'un element peut-il partir en preuve, SUR UN ECRAN DONNE ?
 *  Oui seulement si CHACUNE de ses lignes passe `ligneSansDonnee`. */
export function texteSansDonneeEn(texte, lang) {
  const lignes = String(texte || "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (!lignes.length) return false;
  return lignes.every((l) => ligneSansDonnee(l, lang));
}

// ------------------------------------------------------------
//  LES SIX NOMS DE LANGUE.
//
//  « Türkçe » et « Română » ne sont ni des cles allemandes ni des mots que
//  la maison emploie en allemand : le garde-fou les refusait, et avec eux le
//  selecteur de langue — l'element qui porte justement la preuve de X16.
//  Ils ne sont pas devines : ils sont LUS dans le tableau `LANGS` de
//  `src/i18n.js`. Six chaines fixes du depot, qui ne designent personne.
// ------------------------------------------------------------
const NOMS_DE_LANGUE = new Set();
try {
  const src = readFileSync(join(ICI, "..", "..", "..", "..", "..", "..", "src", "i18n.js"), "utf8");
  const ligne = src.match(/const\s+LANGS\s*=\s*\[(.+?)\]\s*;/s);
  for (const m of (ligne?.[1] || "").matchAll(/\[\s*"([a-z]{2})"\s*,\s*"([^"]+)"\s*\]/g)) NOMS_DE_LANGUE.add(m[2]);
} catch { /* laisse le jeu vide : le garde reste ferme, jamais ouvert par defaut */ }
export { NOMS_DE_LANGUE };
