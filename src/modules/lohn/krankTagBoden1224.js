// Z4 (24.12.2026) — KRANK GEGANGEN : LE JOUR INTERROMPU VAUT LE JOUR FAIT EN ENTIER (décision COORD4, clé lohn:krank_tag_antwort_1224).
//  Une Schicht prévue de 6 h se paie d'habitude 8 h quand la règle du minimum vaut pour cette personne. Partie malade après 2 h, elle a donc 2 h de travail et 6 h de Krank, une seule fois.
//  Ici, la question « combien le minimum aurait-il ajouté si le jour avait été fait en entier ? », posée au même juge que la paie (`mindestJeTag` : date, contrat, Büro, Sonderfall).
import { mindestJeTag } from "./logic.js";

/** `voll` : [{ e, netMin }], les Schichten du jour comme si elles avaient été faites. → minutes. */
export function krankTagBoden(iso, voll = [], { name = "", sd = null } = {}) {
  const l = voll.filter((x) => x && x.netMin > 0); if (!l.length) return 0;
  // `weekTag: null` : la question « reste en Krank ? » ne se repose pas sur le jour supposé entier ; taux 1 : seules les minutes sont lues
  return mindestJeTag(l.map(({ e, netMin }) => ({ ...e, date: iso, weekTag: null, lmEntschieden: false, L: { netMin, rate: 1 } })), { name, sd }).minuten;
}
