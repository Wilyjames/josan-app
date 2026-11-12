// ============================================================
//  WEG-TOLERANZ — ORDRE DE LE PROPRIÉTAIRE (24.10.2026, Wortlaut) :
//  « Pour le carburant, tu n'as pas mis la tolérance. La tolérance : quand on
//    calcule le Verbrauch par rapport au kilomètre et au prix de l'essence,
//    on peut par exemple ajouter 5% sur le trajet. Et ce n'est pas encore
//    paramétrable alors que je t'ai demandé de le faire. »
//
//  UNE règle, UN fabricant. La tolérance est un POURCENTAGE AJOUTÉ AU
//  TRAJET (km) dans la formule du Vorschlag — logic.js#betragVorschlag :
//  km × (1 + Toleranz/100) × Verbrauch/100 × Preis. Elle vit comme les
//  seuils du module Unterkunft (« Die Schwellen des Moduls — einstellbar
//  hier, nirgends im Code fest verdrahtet ») : une règle STOCKÉE dans
//  `verbrauchRegeln` (repository.js, champ `wegToleranzProzent`, porte
//  `wegToleranzSpeichern`), réglée à l'écran Kraftstoff-Einstellungen,
//  jamais un chiffre en dur dans un écran.
//
//  QUI NE BOUGE PAS : `betragVorschlag` SANS quatrième argument reste la
//  formule d'hier (0 %). Les lecteurs qui ne fabriquent pas un
//  Tankgeld-Vorschlag (le comparatif Unterkunft, le repli litres de la
//  Wochenschätzung) ne reçoivent donc aucune tolérance tant que personne
//  ne la leur donne explicitement.
// ============================================================

/** Le défaut de la maison (le « par exemple 5% » de le propriétaire), tant que le
 *  Kraftstoff-Manager n'a rien réglé. 0 réglé est une VALEUR, pas une
 *  absence : il rend la formule d'hier (leçon S151-7 — le lecteur juge
 *  `== null`, jamais `> 0`, pour qu'un 0 voulu ne redevienne pas le défaut). */
export const WEG_TOLERANZ_STANDARD = 5;

/** La tolérance d'une lecture de règles (`verbrauchRegeln()`).
 *  Absente/jamais réglée → le défaut ; 0 réglé → 0. */
export function wegToleranzWert(regeln) {
  const r = regeln ? regeln.wegToleranzProzent : null;
  if (r == null || r === "") return WEG_TOLERANZ_STANDARD;
  const p = +r;
  return Number.isFinite(p) && p >= 0 ? p : WEG_TOLERANZ_STANDARD;
}

/** Le mot discret de l'écran qui montre un Vorschlag toléré :
 *  « inkl. Weg-Toleranz +5 % ». Vide quand la tolérance est 0 —
 *  un écran ne dit pas une tolérance qui n'est pas dans son chiffre. */
export function wegToleranzHinweis(prozent, tt = (x) => x) {
  const p = +prozent;
  if (!(p > 0)) return "";
  return `${tt("inkl. Weg-Toleranz")} +${String(p).replace(".", ",")} %`;
}
