// ============================================================
//  QUELLEN · fix:null_statt_0_1218 (18.12.2026) — règle du Chef « nicht gelesen / nicht gemessen ≠ 0 », écrans du jumeau
//  allumés en prod (audit docs/plan-1217/audit/NULL-STATT-0-JUMEAU-TRIAGE.md). Livrée AUS : chaque fonction rend `alt`
//  (l'élément d'aujourd'hui, le même objet) → app identique à l'octet. Fiche : docs/schalter/fix-null-statt-0-1218.md.
//   · fiche Zwilling d'un Mitarbeiter (vue bureau) : tant que le plan ou un domaine est encore en lecture, les compteurs
//     « beim Mitarbeiter / beim Büro / Kettenbrüche » disent « nicht gelesen » au lieu de 0 ;
//   · Regler, onglet Fristen : la table des Fristen non lue → « nicht gelesen », jamais « Alle Fristen folgen dem Standard. ».
//  PUR : n'importe que la carte des clés.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const NULL_STATT_0_SCHALTER = "fix:null_statt_0_1218";
export const nullStatt0An = () => { try { return schalterAn(NULL_STATT_0_SCHALTER) === true; } catch { return false; } };
export const NICHT_GELESEN = "nicht gelesen";

/** Les domaines de la chaîne encore en lecture (même règle que maLaedt) ou sans plan chargé. Les domaines qu'un bureau ne
 *  lit jamais (Glocken, Dokumente d'un autre compte…) ne comptent pas : ils ne seront jamais lus, ce n'est pas un 0 non lu. */
export function ficheUngelesen(kette) {
  try {
    return (kette && Array.isArray(kette.bereiche) ? kette.bereiche : [])
      .filter((b) => b && !b.lesbar && (b.grund === "nicht gelesen" || b.grund === "Plan nicht geladen")).length;
  } catch { return 0; }
}

/** Un compteur : AN et quelque chose encore non lu → « Label: nicht gelesen » ; sinon `alt`, tel quel. */
export function nullChip(alt, label, ungelesen, { an = nullStatt0An } = {}) {
  return an() && Number(ungelesen) > 0 ? `${label}: ${NICHT_GELESEN}` : alt;
}
/** Un nombre seul (pastille) : AN et non lu → « nicht gelesen » ; sinon `alt`. */
export function nullZahl(alt, ungelesen, { an = nullStatt0An } = {}) {
  return an() && Number(ungelesen) > 0 ? NICHT_GELESEN : alt;
}
/** Fristen : `roh` (daten.fristen) n'est pas une liste → non lu. AN : le texte non lu ; AUS ou lu : `alt`. */
export function fristenNichtGelesen(alt, roh, text = NICHT_GELESEN, { an = nullStatt0An } = {}) {
  return an() && !Array.isArray(roh) ? text : alt;
}
