// ============================================================
//  EXT-12 · Wochenplan — LES HINWEISE DU KASTEN (non bloquants).
//
//  « Fahrzeug fehlt », « Unterkunft fehlt » se lisent déjà dans le Kasten ;
//  l'adresse du chantier, elle, ne disait rien quand on n'y posait qu'un Ort
//  (« Speyer ») ou une gare (« Bahnhof Speyer », « Mannheim Hbf »). Or la
//  Kraftstoff-Anfrage refuse plus tard une telle adresse (n°76 : Straße ET
//  Ort) — l'Einsatzleiter l'apprenait au mauvais endroit, chez un autre.
//
//  Un Hinweis est une PURE LECTURE : même forme que les manques de la Schicht
//  (`{ code, text }`, `text` est une clé `tt()`), mais il ne compte pas dans
//  « UNVOLLSTÄNDIG » et ne bloque rien. Le Kasten l'affiche à l'ouverture
//  sans rien écrire — cette fonction ne touche pas au bloc qu'elle lit.
//
//  La règle « Straße + Ort » n'est pas redite ici : c'est celle de la
//  Kraftstoff-Anfrage (`adresseGenau`), pour que le Hinweis annonce
//  exactement le refus qu'il prévient.
// ============================================================
import { clean } from "./format.js";
import { adresseGenau } from "../modules/kraftstoff/logic.js";

export const KASTEN_HINWEIS = Object.freeze({
  ADRESSE_OHNE_STRASSE: Object.freeze({ code: "adresse_strasse", text: "Adresse unvollständig (Straße fehlt)" }),
});

/** Les Hinweise du Kasten (bloc `b`) : `[{ code, text }]`, vide quand rien
 *  n'est à signaler. Une adresse VIDE n'est pas une adresse incomplète : le
 *  Kasten la demande déjà ailleurs (« Baustellen-Adresse setzen »). */
export function kastenHinweise(b) {
  const out = [];
  if (!b) return out;
  const addr = clean(b.addr);
  if (addr && !adresseGenau(addr)) out.push({ ...KASTEN_HINWEIS.ADRESSE_OHNE_STRASSE });
  return out;
}
