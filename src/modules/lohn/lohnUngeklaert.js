// ============================================================
//  22.11.2026 · M3.w11d, LOT PAIE — lohn:gruppe_maid_1122 : CE QUE LA CLÉ NE RANGE À PERSONNE.
//  Sous AN, un élément sans maId au nom porté par plusieurs fiches n'est attribué à AUCUNE (jamais deviné) :
//  il n'est ni payé ni retenu. Trois sources, déjà posées par les portes :
//   · les Anträge du mois (`kategorienOffeneAntraege`, lohnGruppeKategorien.js) ;
//   · les retenues (`res.abzuegeOffen`, lohnGruppeAbzuege.js — `mitAbzuegen`) : sans maId → `abzuege` (nom partagé) ;
//     AVEC maId (w12e, grund « keine Lohnzeile im Monat » : la fiche n'a pas de ligne ce mois) → `abzuegeOhneZeile` ;
//   · les Schichten (`doppelzeilenUngeklaert`, doppelzeile.js), avec le filtre de `berechneLohnMonat`.
//  AUS : `null` — l'écran n'affiche rien.
// ============================================================
import { lohnGruppeMaIdAn } from "./lohnGruppeMaId.js";
import { kategorienOffeneAntraege } from "./lohnGruppeKategorien.js";
import { doppelzeilenUngeklaert } from "./doppelzeile.js";
import { zaehltMit } from "./logic.js";
import { monthKey } from "../../lib/dates.js";

/** `{ antraege, abzuege, abzuegeOhneZeile, schichten }` du mois, ou `null` sous AUS. */
export function lohnUngeklaert({ sd, monat, antraege = [], einsaetze = [], res = null, konfig = null, statusMap = null } = {}) {
  if (!lohnGruppeMaIdAn()) return null;
  const S = sd || {};
  const fichen = [...(S.mitarbeiter || []),
    ...Object.entries(S.austritte && typeof S.austritte === "object" ? S.austritte : {}).map(([id, e]) => ({ id, name: e && e.name }))];
  const gesehen = new Set(), offeneAntraege = [];
  for (const ma of fichen) {
    if (!ma || !ma.id || !ma.name) continue;
    for (const a of kategorienOffeneAntraege({ monat, ma, antraege: Array.isArray(antraege) ? antraege : [], sd: S })) {
      const k = a.id || JSON.stringify(a);
      if (gesehen.has(k)) continue;
      gesehen.add(k); offeneAntraege.push(a);
    }
  }
  const offen = (res && Array.isArray(res.abzuegeOffen)) ? res.abzuegeOffen.filter(Boolean) : [];
  const abzuege = offen.filter((x) => !x.maId);           // sans fiche : nom partagé, ohne Mitarbeiter-ID
  const abzuegeOhneZeile = offen.filter((x) => x.maId);   // a SA fiche, mais pas de ligne de paie ce mois (w12e)
  const zaehlt = (e) => !!(e && e.date && (!monat || monthKey(e.date) === monat) && zaehltMit(e, konfig, statusMap));
  const ids = new Set(doppelzeilenUngeklaert(einsaetze || [], zaehlt, S));
  const schichten = (einsaetze || []).filter((e) => e && ids.has(e.id));
  return { antraege: offeneAntraege, abzuege, abzuegeOhneZeile, schichten };
}
