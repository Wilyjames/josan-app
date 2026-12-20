// ============================================================
//  N°606 · d3-20 (23.11.2026) — DEUX CLICS NE SONT PAS DEUX LITS, NI DEUX LOYERS.
//
//  `belegen` et `zahlungErfassen` ne se gardaient que par `clientRequestId`.
//  Sans clef (appel sans écran, réseau lent, double clic), un second envoi
//  STRICTEMENT identique empilait une seconde occupation / un second paiement.
//
//  Sous read_from["unterkunft:zwei_klicks_ein_eintrag_1123"] === "an" (AUS par
//  défaut ; fiche docs/schalter/unterkunft-zwei-klicks-ein-eintrag-1123.md) :
//  l'entrée identique déjà au magasin est rendue, comme `anlegen` rend la
//  maison existante. Les portes appellent ici dans leur fonction sérialisée :
//  cela vaut aussi pour deux clics en vol. AUS = rien ne change.
//  Fichier NEUF : repository.js garde son nombre de lignes (remplacements).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { selbeKopf } from "./logic.js";

export const ZWEI_KLICKS_SCHALTER = "unterkunft:zwei_klicks_ein_eintrag_1123";
export function zweiKlicksAn() { try { return schalterAn(ZWEI_KLICKS_SCHALTER) === true; } catch { return false; } }
const t = (v) => String(v == null ? "" : v).trim();

/** L'occupation identique (même tête, même arrivée, même départ, même lit), ou null. */
export function belegungZwilling(u, { maId, name, von, bis, bett }) {
  if (!zweiKlicksAn() || !u) return null;
  const b = { maId: maId || null, name: name || "" };
  return (u.belegungen || []).find((x) => x && selbeKopf(x, b) && t(x.maId) === t(b.maId)
    && t(x.von) === t(von) && t(x.bis) === t(bis) && t(x.bett) === t(bett)) || null;
}

/** Le paiement identique (même mois, même montant, même jour, même note), ou null. */
export function zahlungZwilling(u, { monat, betrag, bezahltAm, notiz }) {
  if (!zweiKlicksAn() || !u) return null;
  return (u.zahlungen || []).find((x) => x && t(x.monat) === t(monat) && +x.betrag === +betrag
    && t(x.bezahltAm) === t(bezahltAm) && t(x.notiz) === t(notiz)) || null;
}
