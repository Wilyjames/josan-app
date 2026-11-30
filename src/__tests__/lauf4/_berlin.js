// ============================================================
//  M9 (01.12) — LE BANC DU DREHBUCH SE JOUE À L'HEURE DE BERLIN.
//  Le joueur (scripts/v10/lauf4/banc/spieler.mjs:92, zeitzonePruefen) refuse tout autre fuseau : les gestes
//  portent des heures locales de Berlin (« 2026-11-26T12:30 »). Lancés sous TZ=UTC, les bancs qui jouent un
//  jour tombaient sur ce refus avant toute mesure. Importé EN PREMIER (les imports ESM s'évaluent dans
//  l'ordre), ce module pose Europe/Berlin avant que le joueur et le monde ne lisent une date ; berlinZurueck()
//  rend le fuseau d'avant (afterAll). Même geste que d1-gestern-zeitumstellung (process.env.TZ, Node le relit).
// ============================================================
const VORHER = process.env.TZ;
process.env.TZ = "Europe/Berlin";

/** Rend le fuseau d'avant le banc. */
export function berlinZurueck() { if (VORHER === undefined) delete process.env.TZ; else process.env.TZ = VORHER; }
