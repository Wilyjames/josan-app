import { tt } from "../../i18n.js";
import { DROLE_LABEL } from "../../lib/roles.js";

// ============================================================
//  LES MOTS DE LA MAISON, ET CEUX QUI N'EN SONT PAS.
//
//  Cette loi n'est pas neuve : elle a été écrite dans
//  `components/DatencenterView.jsx` (au-dessus de sa colonne « Von »), et son
//  commentaire d'origine dit le dilemme mieux qu'un résumé —
//
//    « Tantôt une DONNÉE (le nom d'une personne, le nom d'un fichier déposé),
//      tantôt un MOT DE LA MAISON. Un `tt` posé sur toute la valeur traduirait
//      un fichier nommé « Rechnung » et une personne qui s'appellerait comme
//      un profil : on ne traduit donc que ce qui EST un mot de la maison, et
//      la table le dit. Tout le reste sort tel qu'il est entré. »
//
//  SIM5 · ABW-X16-LANG-01/04/07/10/13 (22.10.2026, O4) — elle était juste, et
//  elle n'était appelée qu'à UN endroit. Trois autres écrans d'O4 peignaient
//  le même genre de valeur à cru, et un profil y restait donc en allemand pour
//  cinq sixièmes de la maison. La loi déménage ici pour être appelée par les
//  quatre, parce que DEUX copies de la même loi en seraient une de trop : un
//  profil ajouté demain doit se traduire partout, ou nulle part.
// ============================================================

/** Les mots que la maison emploie pour désigner un profil. */
export const ROLLEN_WORTE = new Set(Object.values(DROLE_LABEL).map((l) => String(l).trim()));

/** Le « qui » d'une pièce : le mot d'un profil se traduit, un nom non. */
export function werWort(v) {
  const s = String(v == null ? "" : v).trim();
  if (!s) return "—";
  // AUD-D18-002 (04.11.2026) : « p-rolle-fuhrpark@josan-test.invalid » dans la colonne « Von » —
  // l'adresse du COMPTE n'est pas un nom (minimisation DSGVO) ; aucun annuaire de noms n'est
  // lu ici : la colonne dit « Konto », la personne se lit à la fiche du compte.
  if (/^[^\s@]+@[^\s@]+$/.test(s)) return tt("Konto");
  return ROLLEN_WORTE.has(s) ? tt(s) : s;
}
