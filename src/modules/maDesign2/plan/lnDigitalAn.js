// ============================================================
//  M3 08.12.2026 — LE BOUTON LN « DIGITAL » N'EXISTE PLUS CÔTÉ MITARBEITER (ordre de la propriétaire : « digital
//  n'existe plus »). Ni le Plan maDesign2 ni MaPlan ne l'offrent, quelle que soit la réponse de la porte serveur
//  (ln/maDigital.js) ; ce module ne garde que la forme de ses deux exports pour les appelants et les bancs d'hier.
//  Historique : du 11.11 au 08.12, le bouton était offert quand la porte serveur l'admettait (décision n° 5, REV-LN 1111).
//  Banc : src/__tests__/m3-ln-digital-weg-1208/ln-digital-ohne-dokument.test.jsx.
// ============================================================
import { lnMaDigitalErlaubt } from "../../ln/maDigital.js";


/** Le bouton LN « digital » est-il offert ? JAMAIS (M3 08.12, ordre de la propriétaire : « digital n'existe plus »).
 *  Aucun écran ne l'appelle plus ; le hook garde sa forme et ne demande plus rien au serveur. */
// eslint-disable-next-line no-unused-vars
export function useLnDigitalAn(frage = lnMaDigitalErlaubt) {
  return false;
}

/** Pour les bancs d'hier : sans effet (M3 08.12) — même « oui » forcé, le bouton n'existe plus. */
// eslint-disable-next-line no-unused-vars
export function lnDigitalAnSetzen(wert) {}
