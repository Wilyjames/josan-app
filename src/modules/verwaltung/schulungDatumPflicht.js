// ============================================================
//  T44 · VW-06 — LA DATE D'UNE SCHULUNG, EXIGÉE DÈS QU'ON TOUCHE AUTRE CHOSE
//  QUE « payé ». Durcissement, donc SOUS CLÉ, AUS par défaut.
//
//  LA RÈGLE D'HIER (`logic.js:696`, posée le 23.10, lot C ⑤) : la date n'est
//  exigée que du NEUF, ou quand `von`/`bis`/`datum` CHANGENT. Elle a été
//  écrite pour une bonne raison, et cette raison tient toujours : « Als bezahlt
//  markieren » renvoie l'enregistrement entier (`{ ...s, bezahlt: "bezahlt" }`)
//  à la porte, et une garde trop stricte REFUSAIT de marquer payée une
//  Schulung ancienne qui n'avait pas de date. Le durcissement ne doit pas
//  rouvrir ce trou-là : c'est exactement pour cela que « payé » est l'exception
//  nommée, et le seul champ qui l'est.
//
//  CE QUE LA CLÉ AJOUTE : une Schulung sans date ne sperre aucun jour et
//  n'avertit personne. Tant qu'on n'y touche pas, on la laisse telle quelle —
//  mais dès qu'on MODIFIE autre chose que « payé » (le thème, le lieu, le coût,
//  la personne…), on ne repart pas d'un enregistrement muet : la date est
//  exigée.
//
//  ÉTEINT : `schulungFehler` rend exactement ce qu'elle rendait hier, à
//  l'octet, cas par cas. C'est le banc ① qui le tient.
//
//  Fiche : docs/schalter/verwaltung-schulung-datum-pflicht.md
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const SCHULUNG_DATUM_PFLICHT_SCHALTER = "verwaltung:schulung_datum_pflicht";

/** Le texte d'hier, mot pour mot : il dit déjà POURQUOI la date est exigée. */
export const SCHULUNG_DATUM_TEXT = "Datum ist Pflicht — ohne Datum sperrt die Schulung keinen Tag und niemand wird benachrichtigt";

/** Le seul champ qui n'exige rien. Nommé une fois, lu partout. */
export const BEZAHLT_FELD = "bezahlt";

let DATUM_PFLICHT = null;   // forçage de banc seulement ; `null` = on lit la carte
export function schulungDatumPflichtSetzen(an) { DATUM_PFLICHT = an == null ? null : !!an; }

export function schulungDatumPflichtAn() {
  if (DATUM_PFLICHT !== null) return DATUM_PFLICHT;
  try { return schalterAn(SCHULUNG_DATUM_PFLICHT_SCHALTER) === true; } catch { return false; }
}

/** Les champs qui comptent : ceux des DEUX enregistrements, sauf « payé ».
 *  On part de l'union, pas de l'un des deux : un champ AJOUTÉ est un
 *  changement, et un champ EFFACÉ aussi. */
export function geaenderteFelder(x, alt) {
  const a = x || {}, b = alt || {};
  const felder = new Set([...Object.keys(a), ...Object.keys(b)]);
  felder.delete(BEZAHLT_FELD);
  const out = [];
  for (const f of felder) {
    const va = a[f], vb = b[f];
    //  Les objets et les listes se comparent par leur texte : ni l'un ni
    //  l'autre n'est jamais `===` à sa copie, et on écrirait sans arrêt.
    const gleich = va && typeof va === "object" ? JSON.stringify(va) === JSON.stringify(vb)
      : clean(va == null ? "" : String(va)) === clean(vb == null ? "" : String(vb));
    if (!gleich) out.push(f);
  }
  return out.sort();
}

/** Rien n'a changé, ou seulement « payé ». */
export const nurBezahltGeaendert = (x, alt) => geaenderteFelder(x, alt).length === 0;

/** LA PORTE. `true` = la date est exigée et elle manque.
 *
 *  ÉTEINTE, elle rend exactement ce que rendait la ligne d'hier :
 *  pas de date ET (du neuf OU une date qui change).
 *  ALLUMÉE, elle ajoute : pas de date ET autre chose que « payé » qui change. */
export function datumFehlt(x, alt = null) {
  const k = x || {};
  if (clean(k.von) || clean(k.datum)) return false;   // il y a une date : rien à exiger
  if (!alt) return true;                              // du neuf : comme hier
  const gleich = (f) => clean(k[f]) === clean((alt || {})[f]);
  if (!(gleich("von") && gleich("bis") && gleich("datum"))) return true;   // la règle d'hier : effacer une date EST un changement
  if (!schulungDatumPflichtAn()) return false;        // ÉTEINT : la ligne d'hier s'arrête ici
  return !nurBezahltGeaendert(k, alt);                // le durcissement
}
