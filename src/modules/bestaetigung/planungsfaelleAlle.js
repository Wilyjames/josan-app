// ============================================================
//  VAGUE 3 · F3 · 30.11.2026 (C03-ERSATZ) — LES PLANUNGS-FÄLLE DE TOUTES LES SEMAINES.
//
//  Un Planungs-Fall (state:planungsfaelle, posé par `abwesenheitAbgleichen` : une absence accordée tombe sur une
//  Schicht confirmée) ne se voyait et ne se clôturait que dans le board de SA semaine (`uebersicht(tag)` filtre
//  f.tag === tag). La semaine passée, il disparaissait de l'écran en restant « offen » pour toujours ; le badge de
//  l'en-tête ne le comptait plus. Mesuré en prod le 30.11 : 2 Fälle « offen », d'une semaine d'octobre, créés le
//  24.10 et le 13.11 — invisibles. (La table P1 planungs_faelle : 0 ligne ; le KV est la vérité de l'écran.)
//
//  LE GESTE (clé NEUVE `bestaetigung:planungsfaelle_alle_1130`, "an" seul allume) : le board des Bestätigungen
//  montre, sous les Fälle de la semaine, ceux des AUTRES semaines encore ouverts, avec leur semaine, et le même
//  bouton « Als entschieden markieren » (rueckRepository.fallErledigt, même droit, même trace). Clé éteinte : rien
//  n'est lu, l'écran est celui d'avant. Aucun Fall n'est créé, déplacé ni supprimé.
//  Fiche : docs/schalter/bestaetigung-planungsfaelle-alle-1130.md. Banc : src/__tests__/v3-f3/c03-planungsfaelle-alle.test.jsx.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const PLANUNGSFAELLE_ALLE_SCHALTER = "bestaetigung:planungsfaelle_alle_1130";

/** La clé ; toute erreur de lecture = AUS. */
export function planungsfaelleAlleAn() { try { return schalterAn(PLANUNGSFAELLE_ALLE_SCHALTER) === true; } catch { return false; } }

/** Les Fälle encore ouverts (même règle que useUnbestaetigt : status === "offen"), le plus ancien d'abord. */
export function offeneFaelleAlleWochen(faelle) {
  return (Array.isArray(faelle) ? faelle : [])
    .filter((f) => f && typeof f === "object" && f.id && f.status === "offen")
    .sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")) || String(a.id).localeCompare(String(b.id)));
}

/** Ceux d'une AUTRE semaine que `tag` (ceux de la semaine ouverte sont déjà listés au-dessus). */
export function faelleAndererWochen(offene, tag) {
  return (Array.isArray(offene) ? offene : []).filter((f) => f.tag !== tag);
}
