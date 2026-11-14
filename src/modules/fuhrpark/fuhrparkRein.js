// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026, OUI M4 …zv0x) — LE NORMALISEUR PUR DE state:fuhrpark.
//  Déplacé de fuhrpark/repository.js (LEER l.203, norm l.206) SANS changement : le repository l'importe,
//  l'edge ks-schaetz-waechter aussi. Aucun import.
// ============================================================
export const LEER = { fahrzeuge: [], zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [] }; // Wortlaut 23.07
/** Compat : les seeds P3 antérieurs stockaient un tableau nu de véhicules. */
export const norm = (s) => Array.isArray(s) ? { ...LEER, fahrzeuge: s } : { ...LEER, ...(s || {}) };
