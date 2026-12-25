// JUMEAU-3 (24.12.2026) · zwilling:buero_vertretung_ja_1224 — « Wer fehlt im Büro? » sur la vraie lecture du banc : 155 points ouverts, le même
// titre écrit cent fois, avec le code interne derrière (« … ab (nachweis_laeuft_ab) »). Même lecture que reel.js : le code sort, les pareils font UNE ligne.
const CODE = /\s*\([a-z0-9]+(?:_[a-z0-9]+)+\)\s*$/;
export const titelKlar = (t) => String(t == null ? "" : t).replace(CODE, "");
/** Les points pareils (titre, profils, qui reprend, motif) en une ligne : `anzahl`, et la première échéance. L'ordre reste. */
export function buendeln(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const titel = titelKlar(z.titel), k = JSON.stringify([titel, z.profile, z.anProfil || "", z.grund || ""]), da = m.get(k);
    if (!da) m.set(k, { ...z, titel, anzahl: 1, dinge: [z] }); else { da.anzahl++; da.dinge.push(z); if (z.frist && (!da.frist || z.frist < da.frist)) da.frist = z.frist; }
  }
  return [...m.values()];
}
/** Une suite de titres → « 98 × Nachweis läuft … ab ». */
export function titelZaehlen(titel) { const m = new Map(); for (const t of titel) { const k = titelKlar(t); m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]).map(([t, n]) => (n > 1 ? `${n} × ${t}` : t)); }
