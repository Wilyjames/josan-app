// ============================================================
//  kontrolleEntwurf — AUDIT-BUSINESS 2026-10-30 · 14-H2, Delta nach
//  K3-PRÜFER-H (#36 6523508104).
//
//  LE BROUILLON DE LA SAISIE DE CONTRÔLE, SES QUATRE MOMENTS — en fonctions
//  pures (le seul effet : `lib/entwurfWache.js`). `KontrolleErfassung` ne
//  décide rien : ses effets appellent ces portes, et le banc
//  `audit-14-h2-…` les joue dans l'ordre où l'écran les joue.
//
//  CE QUE H A MESURÉ sur la première forme :
//  (1) la comparaison prenait l'objet BRUT de l'écran contre la forme
//      NORMALISÉE du magasin (`erfassungLesen` : trim, isoTag) — un texte
//      fini par une espace restait « changé » après l'enregistrement, et
//      l'écran disait « le Bogen a été modifié entre-temps » ;
//  (2) le brouillon survivait à l'enregistrement, et l'ouverture suivante
//      le préférait à la version plus récente — l'enregistrement d'après
//      l'aurait écrasée.
//
//  LA RÈGLE :
//  · on compare toujours dans la forme que l'enregistrement produit
//    (`erfassungNorm` : `erfassungAnwenden` puis `erfassungLesen`) ;
//  · le brouillon porte sa BASE (la forme du Bogen sur lequel il est né) ;
//    à l'ouverture, une base dépassée se dit « überholt », jamais en silence ;
//  · un enregistrement réussi efface le brouillon, et la version qui revient
//    du magasin est reprise telle quelle.
// ============================================================
import { erfassungLesen, erfassungAnwenden } from "../../lib/kontrolleErfassung.js";
import { entwurfLesen, entwurfSchreiben, entwurfLoeschen } from "../../lib/entwurfWache.js";

/** La saisie dans la forme que l'enregistrement produit (texte comparable). */
export const erfassungNorm = (e) => JSON.stringify(erfassungLesen(erfassungAnwenden({}, e || {})));

const frisch = (dok) => {
  const gespeichert = erfassungLesen(dok);
  return { e: gespeichert, basis: erfassungNorm(gespeichert), ueberholt: false, gespeichertStand: null };
};

/** L'ouverture : le brouillon de ce tab s'il y en a un (avec sa base), sinon le Bogen. */
export function entwurfStart(dok, schluessel) {
  const z = frisch(dok);
  const d = entwurfLesen(schluessel);
  if (!d || !d.e || typeof d.basis !== "string") return z;
  return { e: d.e, basis: d.basis, ueberholt: d.basis !== z.basis, gespeichertStand: null };
}

/** Y a-t-il quelque chose à enregistrer ? Ni le Bogen, ni ce qu'on vient d'envoyer. */
export function istGeaendert(dok, z) {
  const n = erfassungNorm(z.e);
  return n !== erfassungNorm(erfassungLesen(dok)) && n !== z.gespeichertStand;
}

/** Après chaque frappe : ranger le brouillon (avec sa base), ou l'effacer. */
export function entwurfSichern(dok, z, schluessel) {
  if (!schluessel) return;
  if (istGeaendert(dok, z)) entwurfSchreiben(schluessel, { basis: z.basis, e: z.e });
  else entwurfLoeschen(schluessel);
}

/** L'enregistrement a réussi : le brouillon n'a plus d'objet. */
export function nachGespeichert(z, gesendet, schluessel) {
  if (schluessel) entwurfLoeschen(schluessel);
  return { ...z, gespeichertStand: erfassungNorm(gesendet) };
}

/** Une autre version du Bogen arrive (le nôtre revenu, ou celui d'un autre). */
export function nachNeuemStand(dokNeu, z, schluessel) {
  const neu = frisch(dokNeu);
  const lokal = erfassungNorm(z.e);
  const uebernehmen = () => { if (schluessel) entwurfLoeschen(schluessel); return neu; };
  if (z.gespeichertStand !== null) return uebernehmen();  // notre enregistrement est revenu
  if (lokal === neu.basis || lokal === z.basis) return uebernehmen();  // rien de local à garder
  return { ...z, ueberholt: true };
}

/** « Entwurf verwerfen » : le Bogen tel qu'il est rangé. */
export function entwurfVerwerfen(dok, schluessel) {
  if (schluessel) entwurfLoeschen(schluessel);
  return frisch(dok);
}
