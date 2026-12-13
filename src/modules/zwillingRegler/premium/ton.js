// Z1 · HOTFIX 4 (13.12.2026) — le statut par FORME et couleur (langage commun du Zwilling, repris par D1).
// ● in Ordnung · ▲ Achtung · ■ Handeln · ○ nicht gemessen.
export const FORM = Object.freeze({ ok: "●", orange: "▲", rot: "■", grau: "○" });

/** Le ton d'un compte : 0 → ok, au-delà → orange (ou `schwer` → rot) ; non mesuré → null. */
export function tonVon(n, { schwer = false, nullIstGut = true } = {}) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return null;
  if (Number(n) === 0) return nullIstGut ? "ok" : null;
  return schwer ? "rot" : "orange";
}


/** Une Lage montre 4 chiffres clés au plus (2 × 2 au téléphone). */
export const ZAHLEN_MAX = 4;
