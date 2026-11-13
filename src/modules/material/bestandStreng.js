// ============================================================
//  P064-07 / P064-08 (parcours 064, 11.11.2026 ; M2.fautes-app, 12.11.2026)
//  — LE GESAMTBESTAND NE MENT PLUS.
//
//  Mesuré à l'écran (Geschäftsführung, Lager & Bestand › ✎) : un article
//  compté à la pièce (Absperrgitter, Stk) prenait 5,5 ; un Gesamtbestand de 2
//  passait alors que 4 pièces sont dehors ; un champ vidé écrivait 0. Le Lager
//  achète sur ce chiffre.
//
//  Règle (la même phrase que P034-02 / `mengeGanzFehler` pour l'unité) :
//   ① unité à la pièce (Stück, Paar, Satz, Set) → un nombre entier ;
//   ② un article qui existe : le Gesamtbestand ne descend pas sous ce qui est
//      dehors (`artikelStand(...).draussen`) — d'abord la Rückgabe ;
//   ③ un article qui existe : un champ vide n'efface rien (« ist Pflicht »).
//
//  C'est un refus NEUF à l'écran : interrupteur AUS (PROTOCOLE §5)
//  `read_from["material:bestand_streng"] = "an"`, fiche
//  docs/schalter/material-bestand-streng.md. AUS : rien ne change.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { mengeGanzFehler, zahlStreng, artikelStand } from "./logic.js";
import { clean } from "../../lib/format.js";

export const BESTAND_STRENG_SCHALTER = "material:bestand_streng";
export const BESTAND_PFLICHT = "Gesamtbestand ist Pflicht";

export function bestandStrengAn() {
  try { return schalterAn(BESTAND_STRENG_SCHALTER); } catch { return false; }
}

/** Le motif du refus, ou null. `alt` = l'article tel qu'il est au magasin
 *  (absent pour une création), `S` = le magasin normalisé. */
export function bestandStrengFehler(wert, { einheit, alt = null, S = null } = {}, an = bestandStrengAn()) {
  if (!an) return null;
  const leer = wert == null || String(wert).trim() === "";
  if (leer) return alt ? BESTAND_PFLICHT : null;
  const n = zahlStreng(wert);
  if (n == null || !Number.isFinite(n)) return null;   // le format, c'est `inventarZahlFehler` qui le nomme
  const ganz = mengeGanzFehler(clean(einheit) || (alt && alt.einheit), n);
  if (ganz) return ganz;
  if (alt && S) {
    const draussen = artikelStand(alt, S.bewegungen || [], { verbrauch: S.verbrauch }).draussen || 0;
    if (n < draussen) return `Gesamtbestand ${String(n).replace(".", ",")} ist kleiner als draußen (${String(draussen).replace(".", ",")}) — zuerst die Rückgabe buchen`;
  }
  return null;
}
