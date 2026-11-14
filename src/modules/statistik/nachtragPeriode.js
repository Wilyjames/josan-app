// ============================================================
//  PN-18 (train 42) · PJ-03 — le bandeau « Nachträge (genehmigt) » de la
//  Statistik SUIT la période choisie. Derrière `statistik.nachtrag_periode`
//  (AUS par défaut : le bandeau compte tous les Zeiträume, comme hier).
//  Le jour d'un Nachtrag = son passage à « genehmigt » dans le Verlauf
//  (à défaut, à « abgerechnet »). Sans ce jour, il n'est dans AUCUNE
//  période : il n'entre pas dans la somme, il est COMPTÉ à part.
//  Pur : la lecture de l'interrupteur passe par lib/schalterKarte.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { verlaufTs } from "../projekte/trackerStatus.js";
import { inPeriode } from "./logic.js";

export const NACHTRAG_PERIODE_SCHALTER = "statistik.nachtrag_periode";
export function nachtragPeriodeAn() { try { return schalterAn(NACHTRAG_PERIODE_SCHALTER); } catch { return false; } }

export function nachtragTag(n) {
  return verlaufTs(n, "genehmigt") || verlaufTs(n, "abgerechnet") || null;
}

/** Sépare les Nachträge (déjà filtrés genehmigt/abgerechnet) : dans la période, et sans jour. */
export function nachtraegeDerPeriode(liste, periode, anker) {
  const drin = [], ohneTag = [];
  for (const n of liste || []) {
    const t = nachtragTag(n);
    if (!t) { ohneTag.push(n); continue; }
    if (inPeriode(t, periode, anker)) drin.push(n);
  }
  return { drin, ohneTag };
}
