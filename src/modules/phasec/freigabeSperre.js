// ============================================================
//  M8.planung · nuit 21.11.2026 · n°241 — LA LIBÉRATION QM NE PART QU'UNE FOIS PAR CLIC EN COURS.
//  Clé `ui:qm_freigabe_sperre` (AUS ; seule "an" allume). Fiche : docs/schalter/ui-qm-freigabe-sperre-1121.md
//  Sous "an" : `ref.current` tient la promesse en cours ; un appel pendant ce temps rend CETTE promesse (même résultat,
//  même refus) sans rappeler la porte ; le verrou tombe à la fin, quoi qu'il arrive. Aucune minuterie.
//  AUS : `tat()`, exactement l'appel d'avant.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const QM_FREIGABE_SPERRE = "ui:qm_freigabe_sperre";
export function qmFreigabeSperreAn() {
  try { return schalterAn(QM_FREIGABE_SPERRE) === true; } catch { return false; }
}

export function gesperrteGeste(ref, tat) {
  if (!qmFreigabeSperreAn() || !ref) return tat();
  if (ref.current) return ref.current;
  let los; try { los = Promise.resolve(tat()); } catch (e) { los = Promise.reject(e); }   // la porte part tout de suite, comme avant
  const laeuft = los.finally(() => { if (ref.current === laeuft) ref.current = null; });
  ref.current = laeuft;
  return laeuft;
}
