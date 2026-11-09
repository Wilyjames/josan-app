// 09.11 · APRÈS-A (parité 3) — les fichiers du Beleg envoyé, comme l'ancien écran Kraftstoff du MA les lisait. Pur.
/** Les ids de fichiers du Beleg (liste, ou l'ancien champ unique), dans l'ordre. */
export function belegDateien(beleg) {
  if (!beleg) return [];
  return beleg.dateien && beleg.dateien.length ? beleg.dateien.filter(Boolean) : [beleg.dateiId].filter(Boolean);
}

