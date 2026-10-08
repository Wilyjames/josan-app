// ============================================================
//  LOT 523 (08.10.2026, audit LAUF 3, classe C) : LA CARTE D'UN BELEG
//  PORTE SA SCHICHT.
//
//  MESURE. Dans « Belege & Konten », la carte ne portait que le chantier et
//  l'heure de l'envoi de l'argent. Le LAUF 3 donne jusqu'a trois Anfragen au
//  meme homme sur le meme chantier, souvent au meme montant : le Kraftstoff
//  qui controle un Beleg ne pouvait pas dire a quelle journee il appartient.
//
//  LA SOURCE. La demande garde l'instantane de sa Schicht (`schichtInfo`,
//  fige au depot : chantier, jour, date, heure) et son identifiant
//  (`schichtId`). On lit l'instantane, celui que l'onglet Anfragen montre
//  deja : la carte du Beleg et celle de la demande disent la meme journee.
//  Une demande hors planning (clauses 416 et 419) n'a pas de Schicht : la
//  carte le dit, avec son motif de la liste fermee.
//
//  Pur : rend des donnees, le rendu passe les mots a `tt`.
// ============================================================
import { motivDerAnfrage, motivInfo } from "./verbrauchSchaetzung.js";

const txt = (v) => (v == null ? "" : String(v).trim());

/** Ce que la carte du Beleg dit de la Schicht de sa demande.
 *  · `{ art: "schicht", baustelle, tagLabel, datum, uhrzeit }`
 *  · `{ art: "ohne_schicht", motivWort, grund }` (hors planning, ou rien)
 *  · `{ art: "schicht_ohne_angaben", schichtId }` (liee, instantane absent) */
export function belegSchichtAngabe(a) {
  if (!a || typeof a !== "object") return { art: "ohne_schicht", motivWort: null, grund: null };
  if (a.besonderheit) {
    const m = motivInfo(motivDerAnfrage(a));
    return { art: "ohne_schicht", motivWort: m ? m.wort : null, grund: txt(a.besonderheitGrund) || null };
  }
  const si = a.schichtInfo && typeof a.schichtInfo === "object" ? a.schichtInfo : null;
  if (si && (txt(si.baustelle) || txt(si.datum))) {
    return { art: "schicht", baustelle: txt(si.baustelle) || null, tagLabel: txt(si.tagLabel) || null,
      datum: txt(si.datum) || null, uhrzeit: txt(si.uhrzeit) || null };
  }
  if (txt(a.schichtId)) return { art: "schicht_ohne_angaben", schichtId: txt(a.schichtId) };
  return { art: "ohne_schicht", motivWort: null, grund: null };
}
