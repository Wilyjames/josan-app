// Audit métier 10.11.2026 · baustelle-ln M4 — la lecture des Nachträge à facturer (écran : components/NachtraegeAbrechenbar.jsx).
import { clean } from "../../lib/format.js";

// La racine s'écrit EN CLAIR (garde interaktion.invalidation-clefs) : `invalidiere()` du repository projekte
// invalide ["projekte"], donc cette lecture après chaque pas du circuit.
export const NACHTRAEGE_ABRECHENBAR_QK = ["projekte", "nachtraege-abrechenbar"];

/** Les Nachträge à facturer : genehmigt, avec le nom de leur projet. Pure. */
export function abrechenbareNachtraege(nachtraege = [], projekte = []) {
  const titel = new Map((projekte || []).filter(Boolean).map((p) => [p.id, clean(p.titel || p.nr || p.id)]));
  return (nachtraege || []).filter((n) => n && n.status === "genehmigt")
    .map((n) => ({ ...n, projektTitel: titel.get(n.projektId) || n.projektId || "—" }))
    .sort((a, b) => String(a.genehmigtTs || a.ts || "").localeCompare(String(b.genehmigtTs || b.ts || "")));
}
