// ============================================================
//  V2 · ZEIT · lesen/ketteWoche.js (R-A, vague 2) — LECTEUR PUR des lignes `zwilling_kette_woche` (montag, glied, stunden).
//  Il ne lit pas la base : l'appelant lui passe les lignes déjà lues (lecture seule). Aucun nom, seulement des agrégats.
//  → les séries datées par lundi pour wochenPaare (l0), et l'état de la source pour quelleBewerten (13.3).
//  PUR : importe seulement le kern.
// ============================================================
import { istIsoTag } from "../../kern/zeit.js";

/** { [glied]: [{ montag, wert }] } — part du maillon 1 de la même semaine ; une semaine sans maillon 1 > 0 n'entre pas. */
export function reihenAusKetteWoche(zeilen = []) {
  const jeWoche = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !istIsoTag(z.montag)) continue;
    const w = jeWoche.get(z.montag) || {};
    const v = z.stunden == null ? null : Number(z.stunden);
    w[Number(z.glied)] = Number.isFinite(v) ? v : null;
    jeWoche.set(z.montag, w);
  }
  const out = {};
  for (const [montag, w] of [...jeWoche].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (!(w[1] > 0)) continue;
    for (const g of [2, 3, 4, 5, 6, 7]) (out[g] ||= []).push({ montag, wert: w[g] == null ? null : Math.min(1, w[g] / w[1]) });
  }
  return out;
}

/** L'état d'une lecture : { name, gelesen, vollstaendig, zeilen } pour quelleBewerten. */
export function lesung(name, antwort) {
  if (!antwort || antwort.fehler) return { name, gelesen: false };
  return { name, gelesen: true, vollstaendig: antwort.vollstaendig !== false, zeilen: Array.isArray(antwort.zeilen) ? antwort.zeilen.length : 0 };
}
