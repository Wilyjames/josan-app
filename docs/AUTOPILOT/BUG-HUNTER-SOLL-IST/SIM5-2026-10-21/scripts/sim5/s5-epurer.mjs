// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · EPURER UN RELEVE AVANT QU'IL N'ENTRE AU DEPOT.
//
//  CONSIGNES-SIM5.md §7 : « Aucune capture ne doit montrer une personne autre
//  que les cinq salaries du jeu : le staging porte des fiches reelles
//  importees. » Un releve de TEXTE l'emporte tout autant qu'une capture.
//
//  Deux fois dans cette session, du texte d'ecran est entre dans un fichier
//  alors qu'il n'aurait pas du :
//    1. le premier filtre tenait `ttFor(l,s) !== s` pour « c'est un libelle de
//       la maison » — or `i18n.js#ausWoerterbuch` coupe sur « : », « · »,
//       « — » et sur les parentheses et traduit le MORCEAU reconnu, si bien
//       qu'un message libre ecrit par une personne passait ;
//    2. un selecteur de mesure trop large (`main [data-anker]`) a ramene des
//       pans entiers du Wochenplan, noms des salaries compris.
//  La lecon est la meme : on ne filtre pas au cas par cas, on FERME PAR
//  DEFAUT. Toute chaine sous une clef connue pour porter du texte d'ECRAN est
//  remplacee par null si elle ne passe pas le portillon durci
//  (`s5-dico.mjs#recopiable`). Les comptes, les chemins, les statuts et les
//  phrases que la mesure a elle-meme ecrites restent : eux ne nomment personne.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { recopiable, masquerNombres } from "./s5-dico.mjs";

/** Les clefs qui portent du TEXTE VENU DE L'ECRAN. La chaine rangee SOUS
 *  l'une d'elles (directement, ou comme element d'un tableau de chaines) ne
 *  s'ecrit que si elle passe le portillon.
 *
 *  La garde se fait CLEF PAR CLEF, et non « tout ce qui est en dessous » :
 *  un premier jet effacait aussi les chemins CSS, les noms de balise, les
 *  codes de langue et les noms d'ecran ranges a cote du texte — or ceux-la ne
 *  nomment personne, et les perdre aurait rendu les ecarts illisibles sans
 *  rien proteger de plus.
 *
 *  `attendu` / `attendu_par_le_dictionnaire` ne sont PAS gardes : ce sont des
 *  valeurs du dictionnaire LIVRE avec l'app — par construction, elles ne
 *  peuvent pas porter la donnee d'une personne. */
export const CLEFS_D_ECRAN = new Set([
  "vu", "texte", "texte_masque", "texte_si_de_la_maison", "cle", "libelle", "placeholder", "ph",
  "titre", "intitule", "intitule_masque", "refus_lu", "grund", "lignes", "lignes_de_la_maison",
  "signature", "jours", "heures", "heures_masquees", "dates", "dates_a_l_ecran", "bord_de_mois",
  "bord_d_annee", "minuit", "regle_dite", "regle_dite_a_l_ecran", "phrases_de_regle",
  "mots_de_changement_d_heure", "mots_dst", "exemples", "exemples_perdues", "groupes",
  "seulement_chez_unterkunft", "seulement_chez_fahrgemeinschaft", "valeurAffichee", "selecteur",
  "compteur", "note",
]);

let gardes = 0, refuses = 0;

/**
 * `clef` est la clef sous laquelle `x` est range. Un tableau transmet SA clef
 * a ses elements (un tableau de chaines sous « lignes » est bien du texte
 * d'ecran) ; un objet, lui, repart de ses propres clefs.
 */
function epurer(x, clef = null) {
  if (Array.isArray(x)) return x.map((v) => epurer(v, clef));
  if (x && typeof x === "object") { const o = {}; for (const [k, v] of Object.entries(x)) o[k] = epurer(v, k); return o; }
  if (typeof x === "string" && clef && CLEFS_D_ECRAN.has(clef)) {
    if (recopiable(x)) { gardes++; return masquerNombres(x); }
    refuses++; return null;
  }
  return x;
}

const NOTE = "Relevé ÉPURÉ (scripts/sim5/s5-epurer.mjs). Toute chaîne venue de l'écran a repassé le portillon durci de s5-dico.mjs#recopiable : elle n'est écrite que si elle est une CLÉ EXACTE du dictionnaire de la maison, ou un LITTÉRAL de src/ dont chaque mot de trois lettres ou plus est un mot allemand que la maison emploie déjà. Ce qui n'a pas passé vaut null et n'est que compté. Tout nombre est masqué par « # ». Le staging porte des fiches réelles importées (CONSIGNES-SIM5.md §7).";

const fichiers = process.argv.slice(2);
if (!fichiers.length) { console.error("usage : node s5-epurer.mjs <fichier.json> [...]"); process.exit(2); }
for (const f of fichiers) {
  const apres = epurer(JSON.parse(readFileSync(f, "utf8")));
  apres.epure_le = new Date().toISOString();
  apres.note_de_confidentialite = NOTE;
  writeFileSync(f, JSON.stringify(apres, null, 1));
  console.log(`epure : ${f}`);
}
console.log(`${gardes} texte(s) d'ecran garde(s), ${refuses} refuse(s) et remplace(s) par null.`);
