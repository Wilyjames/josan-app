// ============================================================
//  07.10.2026 · Q7 — CE QUE LA GLEISSICHERUNG EXIGE, ET QUE L'APP NE
//  REGARDAIT PAS.
//
//  ORDRE DE LE PROPRIÉTAIRE : « fait les recherche sur internet pour un
//  Qualitätsmanager dans le gleichsicherung dans notre contexte et oriente
//  son profil vers ce sens egalement ».
//
//  TROIS FAITS, relevés le 07.10.2026 aux sources de la Deutsche Bahn, qui
//  changent ce que l'app doit mesurer :
//
//  ① UNE QUALIFICATION MEURT DE SON SILENCE, PAS DE LA DATE IMPRIMÉE SUR SON
//     PAPIER. Chez DB Netz, la qualification de Sicherungsüberwacher et de
//     Sicherungsposten expire lorsque plus de DIX-HUIT MOIS se sont écoulés
//     depuis la dernière Fortbildung. L'app surveillait une date de fin
//     portée par un document ; elle doit aussi surveiller un INTERVALLE
//     depuis un événement, ce qui n'est pas la même mesure et ne se lit pas
//     dans la même colonne.
//
//  ② ElBa REMPLACE LE CARNET PAPIER, ET C'EST OBLIGATOIRE. Depuis le
//     1er janvier 2025, l'Elektronischer Befähigungsnachweis remplace le
//     Befähigungsnachweis papier pour les Sicherungsposten et le personnel
//     de sécurité ; son usage est prescrit par la RRil 132.0118 A12. Une
//     pièce scannée au Datencenter ne suffit donc plus à prouver la capacité
//     d'un homme sur la voie, et le registre doit distinguer la pièce
//     DÉTENUE de la capacité PROUVÉE.
//
//  ③ LE SICHERUNGSPLAN A DES FORMES NOMMÉES. La Ril 132.0118 connaît le
//     grand plan (V10), le petit (V11), et les formes V12 et V13 pour les
//     travaux sur les quais. Dire « SiPla manquant » quand un V11 est au
//     dossier et qu'un V10 était requis, c'est taire la seule chose utile.
//
//  LA RÈGLE QUE CE FICHIER NE TRANSGRESSE PAS : un champ absent ne vaut
//  jamais « valide ». Ces trois mesures portent sur des données que la
//  saisie ne produit pas encore partout ; chacune rend donc un état
//  « nicht_gemessen » DISTINCT de « abgelaufen », parce qu'un inconnu montré
//  comme un fait est la faute que cette maison traque depuis le n°450. Le
//  jour où la saisie les produira, les mêmes fonctions rendront un verdict
//  sans changer d'une ligne.
//
//  CE FICHIER EST PUR : aucun magasin, aucun écran, aucune date implicite.
//  Le jour de référence se DEMANDE, il ne se suppose pas.
// ============================================================
import { isoDay } from "./dates.js";
import { clean } from "./format.js";

/** Dix-huit mois, et la source qui le dit. Le nombre vit ICI et nulle part
 *  ailleurs : un seuil recopié dans un écran diverge au premier changement
 *  de règlement. */
export const FORTBILDUNG_MONATE = 18;

/** Les fonctions de SÉCURITÉ au sens de la Gleissicherung, par leur code de
 *  la maison (`FUNKTION_SCHEIN`). Ce sont celles dont la capacité se périme
 *  par le silence, et non celles dont le métier est dangereux : un Arbeiter
 *  travaille près de la voie sans porter la sécurité des autres.
 *
 *  LA LISTE EXACTE EST UNE DÉCISION D'ENTREPRISE, et elle attend le propriétaire :
 *  la source nomme le Sicherungsüberwacher et le Sicherungsposten pour la
 *  qualification DB Netz. Les trois codes ci-dessous sont ceux que la maison
 *  emploie pour ces rôles. Tant que la décision n'est pas prise, élargir
 *  serait inventer une règle, et restreindre serait en taire une. */
export const SICHERUNGS_FUNKTIONEN = Object.freeze(["100", "325", "350"]);

/** Les formes de Sicherungsplan de la Ril 132.0118. */
export const SICHERUNGSPLAN_FORMEN = Object.freeze(["V10", "V11", "V12", "V13"]);

const txt = (v) => clean(v).toUpperCase();

/** Le jour, `n` mois plus tôt, sans dérive de fin de mois : le 31 mars moins
 *  un mois rend le 28 ou le 29 février, jamais le 3 mars. */
function moisAvant(jour, n) {
  const d = new Date(jour);
  if (Number.isNaN(d.getTime())) return null;
  const j = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() - n);
  const dernier = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(j, dernier));
  return d;
}

/** La capacité tient-elle encore, au sens de l'intervalle depuis la dernière
 *  Fortbildung ?
 *
 *  → "ja"            la Fortbildung date de moins de dix-huit mois
 *  → "abgelaufen"    elle est plus ancienne : la qualification est tombée
 *  → "nicht_gemessen" aucune date de Fortbildung n'est enregistrée
 *  → "ohne_pflicht"  cette fonction n'est pas une fonction de sécurité
 *
 *  « nicht_gemessen » n'est PAS « abgelaufen » : on ne déclare pas un homme
 *  non planifiable parce que personne n'a saisi sa date.
 */
export function fortbildungStand(schein, funktionsCodeOderCode, stichtag) {
  const code = clean(funktionsCodeOderCode);
  if (!SICHERUNGS_FUNKTIONEN.includes(code)) return "ohne_pflicht";
  // LA FORME SE LIT CHEZ SON PRODUCTEUR : `isoDay` n accepte QUE des objets
  // Date et rend une chaine VIDE pour tout le reste. Lui passer la date du
  // Schein telle qu elle est stockee — une chaine — comparait "" a une date,
  // donc rendait "abgelaufen" pour une Fortbildung d il y a quatre mois.
  // Mesure du 07.10 avant la premiere ligne de banc.
  const brut = clean(schein && schein.fortbildung);
  if (!brut) return "nicht_gemessen";
  const date = new Date(brut);
  if (Number.isNaN(date.getTime())) return "nicht_gemessen";
  const jour = stichtag ? new Date(stichtag) : null;
  if (!jour || Number.isNaN(jour.getTime())) return "nicht_gemessen";
  const limite = moisAvant(jour, FORTBILDUNG_MONATE);
  if (!limite) return "nicht_gemessen";
  return isoDay(date) >= isoDay(limite) ? "ja" : "abgelaufen";
}

/** Sous quelle forme la capacité est-elle prouvée ?
 *
 *  → "elba"           l'Elektronischer Befähigungsnachweis, la seule forme
 *                     prescrite depuis le 01.01.2025
 *  → "papier"         une pièce au dossier : elle existe, elle ne suffit plus
 *  → "nicht_gemessen" le registre ne dit rien de la forme
 */
export function nachweisForm(schein) {
  const s = schein || {};
  if (s.elba === true || txt(s.nachweisArt) === "ELBA") return "elba";
  if (s.elba === false || txt(s.nachweisArt) === "PAPIER" || clean(s.dokumentId)) return "papier";
  return "nicht_gemessen";
}

/** La forme du Sicherungsplan au dossier répond-elle à celle qui est requise ?
 *
 *  → "ja"             la forme au dossier est celle attendue
 *  → "falsche_form"   une autre forme est au dossier : on dit LAQUELLE
 *  → "fehlt"          aucune forme au dossier, alors qu'une est attendue
 *  → "nicht_gemessen" personne n'a dit quelle forme est requise
 *
 *  La valeur rendue est un objet, et non un mot : « un V11 est au dossier,
 *  un V10 était requis » est la seule phrase utile, et elle a besoin des
 *  deux formes.
 */
export function sicherungsplanStand({ erwartet = "", vorhanden = "" } = {}) {
  const e = txt(erwartet), v = txt(vorhanden);
  const connue = (x) => SICHERUNGSPLAN_FORMEN.includes(x);
  if (!connue(e)) return { stand: "nicht_gemessen", erwartet: null, vorhanden: connue(v) ? v : null };
  if (!v) return { stand: "fehlt", erwartet: e, vorhanden: null };
  if (!connue(v)) return { stand: "nicht_gemessen", erwartet: e, vorhanden: null };
  return v === e
    ? { stand: "ja", erwartet: e, vorhanden: v }
    : { stand: "falsche_form", erwartet: e, vorhanden: v };
}

/** Les trois mesures d'un homme sur une fonction, en une fois. L'écran du
 *  Qualitätsmanagement lit CE verdict, et non trois appels séparés qui
 *  pourraient diverger. */
export function gleissicherungStand(schein, funktionsCode, stichtag) {
  return {
    fortbildung: fortbildungStand(schein, funktionsCode, stichtag),
    nachweis: nachweisForm(schein),
  };
}
