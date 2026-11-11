// ============================================================
//  LOT K 1 (11.11.2026) · D-c — CE QUE LE MOIS PEUT ENCORE PORTER, EN UN LIEU.
//
//  Le plafond d'une retenue (Vorschuss, Kraftstoff) est le Brutto du mois de
//  paie visé, MOINS ce qui y est déjà retenu (règle du 11.08, n°321). L'écran
//  Lohnabzüge le calculait dans un gestionnaire d'événement, sur un mois
//  calculé SANS l'Ausgleich d'un mois rouvert : son « verfügbar » n'était pas
//  le Brutto que le Lohn-Monat paie. Avec un Ausgleich négatif, la coupe
//  pouvait dépasser le Brutto réel (Auszahlung négative) ; avec un Ausgleich
//  positif, elle était refusée à tort.
//
//  `zeilen` = les lignes du Lohn-Monat de CE mois, calculées par la recette
//  commune (`lohnMonatArgumente`, Ausgleich compris). Rien n'est calculé ici
//  que la soustraction.
// ============================================================
import { gleicherName } from "../../lib/format.js";

const monatVon = (x) => String(x || "").slice(0, 7);

/** Le Brutto du mois encore disponible pour une retenue, au centime ; `null` si la ligne
 *  de paie de cet homme n'existe pas ce mois-là (« une ignorance n'est pas une limite »).
 *  `vorschuesse` : les Anträge (typ « vorschuss », `abzuege: [{ monat, betrag }]`) ;
 *  `kraftstoff` : les Lohnabzüge carburant (`status`, `maName`, `monat`, `betrag`). */
export function abzugVerfuegbar({ name, monat, zeilen = [], vorschuesse = [], kraftstoff = [] } = {}) {
  const m = monatVon(monat);
  if (!m) return null;
  // n°321 : la ligne de paie porte le nom de la CELLULE, `name` vient des Stammdaten.
  const r = (zeilen || []).find((x) => x && gleicherName(x.name, name));
  if (!r) return null;
  const brutto = r.bruttoGerundet != null ? r.bruttoGerundet : r.brutto;
  let schon = 0;
  for (const v of vorschuesse || []) {
    if (!v || v.typ !== "vorschuss" || !gleicherName(v.name, name)) continue;
    for (const z of (Array.isArray(v.abzuege) ? v.abzuege : []))
      if (monatVon(z.monat) === m) schon += (+z.betrag || 0);
  }
  for (const l of kraftstoff || [])
    if (l && l.status === "bestaetigt" && gleicherName(l.maName, name) && monatVon(l.monat) === m) schon += (+l.betrag || 0);
  return Math.max(0, Math.round((brutto - schon) * 100) / 100);
}
