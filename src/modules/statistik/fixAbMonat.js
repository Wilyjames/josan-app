// ============================================================
//  T44 · 42 ST-16 — LE FIXE NE COURT PAS AVANT D'EXISTER.
//
//  CE QUI EST MESURÉ (firmenkosten.js, l.105-113) : si la fiche porte un
//  `eintritt`, le fixe du Bureau court DEPUIS L'ENTRÉE —
//  `abMonat[maId] = eintrittMonat[maId]` écrase la borne et `continue`. La
//  note de ST-05 l'assume (« comme la paie »), mais elle ne regarde pas les
//  mois où la personne était payée À L'HEURE, avant que le salaire fixe
//  n'existe. Ces mois-là reçoivent alors un Fixgehalt qui n'a jamais été
//  versé — et `bueroLohnMonat` écrase même le calcul horaire par ce fixe
//  (« Le salaire mensuel FIXE écrase le calcul horaire — jamais les deux »).
//  Le coût du Bureau est donc surestimé sur toute cette période.
//
//  CE QUE CE LOT TOUCHE, et c'est important : un calcul de COÛTS
//  (modules/statistik). `firmenkosten.js` n'est lu que par les écrans de
//  statistique et le cockpit — mesuré : aucun écran de paie ne l'importe. La
//  PAIE n'est pas touchée d'une ligne : BueroTab appelle `bueroLohnMonat`
//  avec sa propre configuration, pas avec celle-ci.
//
//  CLÉ NEUVE, ÉTEINTE : `statistik:fix_nur_bezahlte_monate`.
//   AUS (absente, autre valeur, carte illisible) : l'entrée écrase la borne,
//     exactement comme aujourd'hui — le total affiché ne bouge pas d'un
//     centime.
//   AN : le fixe commence au PLUS TARD des deux — la date où la condition de
//     salaire fixe prend effet, et l'entrée. Avant, rien n'est ajouté : les
//     heures de ces mois-là restent comptées comme elles l'étaient.
//
//  AUCUN MONTANT N'EST CALCULÉ ICI : ce module ne décide que d'une BORNE de
//  mois. Pur : aucun magasin lu, aucune écriture.
//  Fiche : docs/schalter/statistik-fix-nur-bezahlte-monate.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const FIX_NUR_BEZAHLTE_MONATE = "statistik:fix_nur_bezahlte_monate";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function fixNurBezahlteMonateAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(FIX_NUR_BEZAHLTE_MONATE) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function fixNurBezahlteMonateSetzen(an) { forciert = an == null ? null : !!an; }

const mon = (x) => { const s = String(x || "").slice(0, 7); return /^\d{4}-\d{2}$/.test(s) ? s : ""; };

/** Le mois où la condition de salaire fixe prend effet, selon ce qu'elle porte :
 *  `abMonat` (posé par `konditionDatieren`, L04) si elle l'a, sinon `ts`. */
export function konditionAbMonat(k) {
  return mon(k && k.abMonat) || mon(k && k.ts) || "";
}

/**
 *  LA BORNE du fixe pour une personne, en un mois « AAAA-MM » ou "".
 *  @param k         la condition de salaire fixe
 *  @param eintritt  le mois d'entrée de la fiche, ou "" / null
 *  @param voher     la borne déjà trouvée ailleurs (première écriture Büro), ou "" / null
 *
 *  AUS : exactement la règle d'aujourd'hui — l'entrée écrase tout ; sans
 *  entrée, la plus ancienne des bornes connues.
 *  AN  : le PLUS TARD de l'entrée et de la prise d'effet de la condition.
 *  Sans condition datée, rien ne change : l'entrée fait foi comme avant.
 */
export function fixAbMonat(k, eintritt, vorher = "") {
  const e = mon(eintritt), v = mon(vorher), ts = mon(k && k.ts);
  if (!fixNurBezahlteMonateAn()) {
    // la regle d'aujourd'hui, a la ligne pres : l'entree ecrase tout, et seule
    // `k.ts` sert de borne de repli. `k.abMonat` n'est PAS lu sous AUS.
    if (e) return e;
    return ts && (!v || ts < v) ? ts : v;
  }
  const ab = konditionAbMonat(k) || ts;
  if (e && ab) return e > ab ? e : ab;   // le plus tard des deux
  if (e) return e;
  return ab && (!v || ab < v) ? ab : v;
}
