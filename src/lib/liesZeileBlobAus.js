// ============================================================
//  N°682 / N°681 (22.11.2026) — ZEILE-C/D, LA MOITIÉ CLIENT : « BLOB AUS »
//  NE RELIT JAMAIS LE BLOB GELÉ.
//
//  La moitié serveur est en place (migration 20261115100400) : quand la marque
//  « Blob aus » d'un domaine existe et qu'une ligne manque (« form »,
//  « abweichung »), la porte `kv_zeilen_lesen` répond `quelle = 'fehler'` —
//  jamais le blob gelé. Le client, lui, rangeait cette réponse avec les
//  réponses « blob » et repartait lire le blob : la valeur gelée s'affichait
//  comme si elle était fraîche (latent : aucune marque n'est posée aujourd'hui).
//
//  Sous read_from["lies_zeile:zeile_fehlt_1122"] === "an" (AUS par défaut ;
//  fiche docs/schalter/lies-zeile-zeile-fehlt-1122.md) :
//   · une réponse `quelle = 'fehler'` lève ZEILE_FEHLT (la lecture tombe, et
//     se dit comme toute lecture tombée) ;
//   · pour un domaine dont read_from["<d>:blob"] === "aus", une porte qui ne
//     répond pas lève ZEILE_FEHLT au lieu de lire le blob.
//  Source : feat/r3638-zeile-c @e66c82e88d et feat/r3638-zeile-d @ae0d95d5e5
//  (blobAus, blobAusFuer, zeileFehlt). Fichier NEUF : liesZeile.js et
//  backendFlag.js sont cités par numéro de ligne.
// ============================================================
import { schalterAn, readFromKarte } from "../data/backendFlag.js";

export const ZEILE_FEHLT_SCHALTER = "lies_zeile:zeile_fehlt_1122";
export function zeileFehltAn() { try { return schalterAn(ZEILE_FEHLT_SCHALTER) === true; } catch { return false; } }

/** Le domaine est-il déclaré « Blob aus » dans la carte ? (read_from["<d>:blob"] === "aus") */
export function blobAus(domaene) {
  try { const k = readFromKarte(); return !!domaene && !!k && k[domaene + ":blob"] === "aus"; } catch { return false; }
}

/** Sous la clé : cette clé appartient-elle à un domaine « Blob aus » ? `domaeneVon(key)` = liesZeileDomaene. */
export function blobAusFuer(key, domaeneVon) {
  if (!zeileFehltAn()) return false;
  try { const d = typeof domaeneVon === "function" ? domaeneVon(key) : null; return !!d && blobAus(d); } catch { return false; }
}

/** L'erreur de lecture visible sous « Blob aus ». */
export function zeileFehlt(key, grund) {
  return Object.assign(new Error("Zeilen von " + key + " unvollständig (Blob aus" + (grund ? ", " + grund : "") + ") — der eingefrorene Blob wird nicht gelesen"),
    { code: "ZEILE_FEHLT", grund: grund || null });
}
