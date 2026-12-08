// AUDIT 08.12.2026 (G15) — la lecture pure des avis « Lohnabzug » d'un MA (affichés par components/SchadenMelden.jsx (MeineAbzuege)).
export const ABZUG_GLOCKE_TYP = "fuhrpark_lohnabzug";

/** Les avis de retenue d'UN MA, un par retenue (le plus récent), du plus récent au plus ancien. */
export function meineAbzugMeldungen(liste) {
  const je = new Map();
  for (const n of liste || []) {
    if (!n || n.typ !== ABZUG_GLOCKE_TYP) continue;
    const k = String(n.id || "").replace(/^fp-lohnabzug-ma:/, "") || n.id;
    const zeit = String(n.created_at || n.createdAt || n.erstellt_am || "");
    const alt = je.get(k);
    if (!alt || zeit > alt.zeit) je.set(k, { id: k, titel: n.titel || "", text: n.text || "", zeit });
  }
  return [...je.values()].sort((a, b) => b.zeit.localeCompare(a.zeit));
}

