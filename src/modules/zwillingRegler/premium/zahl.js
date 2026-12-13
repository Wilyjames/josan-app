import { sortieren } from "../etape6/kontrolle.js";
// Z1 · D1 (13.12.2026) — les petites aides sans composant des pièces premium (fast refresh : Teile.jsx n'exporte que des composants).
/** Les six statuts, dans l'ordre de ZpStatus (Teile.jsx). */
export const ZP_STAENDE = Object.freeze(["ok", "warn", "gefahr", "info", "offen", "ungemessen"]);
/** Heures lisibles « 12,5 » ; null → null (jamais 0). */
export const zpStunden = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 }));

/** Les constats d'un même Schritt (kette_id + nr) réunis, dans l'ordre de gravité. */
export function nachSchritt(befunde) {
  const m = new Map();
  for (const b of sortieren(befunde)) {
    const k = `${b.kette_id}:${b.nr}`;
    if (!m.has(k)) m.set(k, { ...b, arten: [], ursachen: [] });
    const s = m.get(k);
    s.arten.push(b);
    for (const u of Array.isArray(b.ursachen) ? b.ursachen : []) if (!s.ursachen.some((x) => x.art === u.art && x.am === u.am && x.text === u.text)) s.ursachen.push(u);
  }
  return [...m.values()];
}

