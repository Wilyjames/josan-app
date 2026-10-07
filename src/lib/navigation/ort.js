// ============================================================
//  NAVIGATION · LA CHOSE OUVERTE DANS UN ÉCRAN. (Clause 407, lot N1.)
//
//  La coque sait quel écran est ouvert ; elle ne sait pas quel Kasten le
//  Wochenplan tient ouvert, parce que cet état vit DANS l'écran. L'écran le
//  déclare ici, la coque l'écoute et l'écrit dans l'adresse. Un état de
//  fichier, comme la porte de la phase C (`lib/phasec.js`) : aucun écran n'a
//  à recevoir une fonction de plus par ses props.
// ============================================================

let stand = Object.freeze({});
const hoerer = new Set();

/** Un écran déclare sa chose ouverte (`null` quand il la ferme). */
export function ortMelden(art, wert) {
  const a = String(art || "");
  if (!a) return;
  const neu = wert == null ? null : wert;
  if (stand[a] === neu) return;
  stand = Object.freeze({ ...stand, [a]: neu });
  for (const f of hoerer) { try { f(stand); } catch { /* un auditeur cassé ne casse pas l'écran */ } }
}

/** Ce que les écrans ont déclaré, figé. */
export function ortStand() { return stand; }

/** S'abonner ; rend la fonction de désabonnement. */
export function ortAbonnieren(fn) {
  hoerer.add(fn);
  return () => { hoerer.delete(fn); };
}

/** Remise à zéro, RÉSERVÉE AUX BANCS. */
export function ortZuruecksetzen() { stand = Object.freeze({}); hoerer.clear(); }
