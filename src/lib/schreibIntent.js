// ============================================================
//  28.10.2026 · EXT-33 · S03 — le relais de l'intention d'écriture entre la
//  file (lib/storage.js, qui la fait naître au dépôt) et l'adaptateur
//  (supabase.js, qui la pose en en-tête `x-schreib-intent`). Module feuille,
//  sans import : ni cycle, ni effet de bord. Personne n'a posé de source
//  (Schalter éteint, démo, tests) : `intentFuer` rend null.
// ============================================================
let quelle = null;
export function intentQuelleSetzen(f) { quelle = typeof f === "function" ? f : null; }
export function intentFuer(key, wert) {
  try { return quelle ? quelle(key, wert) || null : null; } catch { return null; }
}
