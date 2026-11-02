// ===========================================================================
//  SIM5 O1 · LA MUTATION DU GESTE « ADRESSES DE DEPART ».
//  23.10.2026
//
//  POURQUOI ELLE N EST PAS DANS L ECRAN. `mutiereStammdaten` (App.jsx:2453)
//  REJOUE la mutation qu on lui donne sur une lecture FRAICHE, dans la file
//  CAS de la clef. Une mutation qui se souvient d un instantane de l ecran
//  annule tout le benefice : elle repose la liste telle qu elle etait AVANT,
//  et le geste de quelqu un d autre disparait sans bruit. Elle doit donc etre
//  PURE et ne connaitre que la verite qu on lui passe.
//
//  Elle vit hors d App.jsx pour une raison simple : aucun banc n importe
//  App.jsx, et une regle recopiee dans un banc ne mesure qu elle-meme
//  (faute n°97). Ici, l ecran et le banc lisent LA MEME fonction.
// ===========================================================================
import { clean } from "../../lib/format.js";

/** La mutation du geste, applicable a n importe quelle verite.
 *  `werte` est la saisie du formulaire, indexee par ID de salarie — jamais
 *  par place dans une liste, parce que la liste fraiche n a pas le meme ordre
 *  ni la meme longueur que celle qui etait a l ecran. Un champ vide ne touche
 *  a rien : effacer une adresse n est pas le geste de ce formulaire. */
export const startadressenMutation = (werte) => (roh) => ({
  ...(roh || {}),
  mitarbeiter: ((roh && roh.mitarbeiter) || []).map((m) => {
    const v = clean(werte && werte[m && m.id]);
    return m && v ? { ...m, start: v } : m;
  }),
});

/** Combien de champs la saisie a REELLEMENT remplis — ce que le message de
 *  fin a le droit d annoncer, et rien de plus. */
export const startadressenAnzahl = (werte) =>
  Object.values(werte || {}).filter((v) => clean(v)).length;
