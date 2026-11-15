// HOTFIX 15.11.2026 (lenteur du Wochenplan, A3) — la règle du délai de la recherche, PURE (banc sans DOM).
// Le champ qui s'en sert : components/SuchFeldSpaet.jsx.
export const SUCHE_SPAET_MS = 150;

/** `fn(v)` part `ms` après le DERNIER appel. `.sofort(v)` : tout de suite ; `.ab()` : annule l'envoi en attente. */
export function spaeter(fn, ms = SUCHE_SPAET_MS, uhr = globalThis) {
  let t = null, wert;
  const ab = () => { if (t != null) { uhr.clearTimeout(t); t = null; } };
  const los = (v) => { ab(); wert = v; t = uhr.setTimeout(() => { t = null; fn(v); }, ms); };
  los.jetzt = () => { if (t == null) return false; ab(); fn(wert); return true; };   // l’envoi en attente part tout de suite (sortie du champ, démontage)
  los.sofort = (v) => { ab(); fn(v); };
  los.ab = ab;
  los.wartet = () => t != null;
  return los;
}
