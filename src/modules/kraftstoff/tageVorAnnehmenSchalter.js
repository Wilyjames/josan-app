// ============================================================
//  T44 · HF3.b (demande du propriétaire, 16:20Z ; ordre M3
//  20261116T163507Z-M3-M3_ma-b-0z5z) — LE CHOIX DES JOURS SE VOIT AVANT LE
//  CLIC « ANNEHMEN ».
//
//  Le Kraftstoff-Manager peut répondre pour 1 jour sur 2 DEPUIS LE 09.11
//  (cs4n, `FreigabeFahrten`) — mais le choix n'apparaît qu'APRÈS « Annehmen ».
//  Qui ne clique pas ne sait pas qu'il peut n'accorder qu'une partie. C'est
//  l'interface seule : aucune règle de montant, aucune porte ne change.
//
//  CLÉ NEUVE, ÉTEINTE : `kraftstoff:tage_vor_annehmen`.
//   AUS (absente, autre valeur, carte illisible) : la carte d'aujourd'hui,
//     octet pour octet — le choix ne paraît qu'après le clic, comme depuis le
//     09.11.
//   AN : le MÊME composant `FreigabeFahrten`, avec le MÊME état, est rendu sur
//     la carte, avant les deux boutons. Ce qui est coché là est ce que le
//     formulaire reprend : une seule source, jamais deux choix qui divergent.
//     La porte `annehmen` juge comme avant — elle refuse de toute façon un
//     jour non demandé.
//
//  Fiche : docs/schalter/kraftstoff-tage-vor-annehmen.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const TAGE_VOR_ANNEHMEN = "kraftstoff:tage_vor_annehmen";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function tageVorAnnehmenAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(TAGE_VOR_ANNEHMEN) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function tageVorAnnehmenSetzen(an) { forciert = an == null ? null : !!an; }
