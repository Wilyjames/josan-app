// ============================================================
//  LE MIROIR DU MITARBEITER — SES ISTZEITEN, DANS SON COMPTE.
//  22.10.2026 · ordre de le propriétaire (15 h 05), volet 3 du chantier ISTZEITEN :
//  « toutes les Istzeiten d'un Mitarbeiter se REFLÈTENT dans son compte, et
//  toute CORRECTION s'y voit : la valeur corrigée ET le fait de la
//  correction. RIEN n'attend un OK. » La correction du Lohn-Manager
//  s'affiche dès qu'elle est écrite — pas de bande jaune qui attend une
//  confirmation ; le fait se dit par les motifs de la maison (badge sur la
//  journée, Verlauf déjà tracé par la porte, cloche déjà envoyée par elle).
//
//  UNE SEULE VÉRITÉ. Ce module ne recompose rien : il pose la question à la
//  carte des Befunds (leser.js, Wortlaut 226 — la porte de lecture unique)
//  et tranche par `istEinsatz` (lib/lohn.js) — LE MÊME arbitre que la paie :
//  décompte du Lohn-Manager d'abord, relevé « ok » ensuite, plan sinon. Un
//  écran du Mitarbeiter qui aurait son propre arbitre aurait fini par
//  contredire le bulletin de paie du même mois — exactement la famille de
//  défauts que la centralisation du 22.10 ferme.
//
//  PUR : aucun magasin lu, aucune écriture, aucun React. Ce qu'il sait, on
//  le lui donne — comme l'adaptateur et la carte.
// ============================================================
import { istEinsatz } from "../../lib/lohn.js";

/**
 *  Le reflet d'UN Einsatz pour les écrans du Mitarbeiter.
 *
 *  @param e      l'Einsatz du plan (avec `net`, `von`, `bis`)
 *  @param karte  la carte des Befunds (`befundKarte`) — `null` tant que la
 *                vague de chargement n'a pas rendu : le plan tient alors lieu
 *                de reflet et `gemessen:false` le DIT ([[le-garde-fou-qui-
 *                cache-le-manque]] : on ne répond pas « rien n'est corrigé »
 *                à une question qu'on n'a pas pu poser).
 *  @returns {{ echt:number, von:string, bis:string, istZeit:boolean,
 *              abrechnung:?object, gemessen:boolean }}
 *      `echt`       les minutes que la paie retient pour cet Einsatz ;
 *      `von`/`bis`  la plage effectivement retenue (celle du calcul, n°195) ;
 *      `istZeit`    vrai quand une Ist-Zeit (relevé « ok » ou décompte) a
 *                   remplacé le plan ;
 *      `abrechnung` le décompte du Lohn-Manager quand c'est LUI qui commande
 *                   (minuten, kategorie, label, text, ts) — le FAIT de la
 *                   correction, à montrer tel quel, sans attendre un OK.
 */
export function spiegelFuer(e, karte) {
  if (!karte) {
    return { echt: (e && e.net) || 0, von: (e && e.von) || "",
      bis: (e && e.bis) || "", istZeit: false, abrechnung: null,
      gemessen: false };
  }
  const r = istEinsatz(e, karte.istFuer(e));
  // Le fait de la correction vient du Befund complet (korrekturen → dernier
  // décompte en vigueur, abrechnung.js) — mais seulement quand l'arbitre l'a
  // vraiment retenu : un décompte repris ne se montre pas comme en vigueur.
  const zb = r.abrechnung ? karte.fuerEinsatz(e) : null;
  return {
    echt: r.e.net, von: r.e.von || "", bis: r.e.bis || "",
    istZeit: !!r.ist,
    abrechnung: (zb && zb.abrechnung) || null,
    gemessen: true,
  };
}
