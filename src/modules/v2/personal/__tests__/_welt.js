// Monde fictif des bancs R-B : sites A, B, C ; personnes à lettres (aucun nom réel). Temps en heure de Berlin.
import { schichtSegment } from "../../kern/index.js";

export const IMMER = [{ von: -1e9, bis: 1e9 }];
export const seg = (iso, von, bis) => { const s = schichtSegment(iso, von, bis); return { von: s.von, bis: s.bis }; };
export const NACHT = seg("2026-12-14", "22:00", "06:00");   // lundi 14 22 h → mardi 15 6 h (ch. 09)
export const GELESEN = { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen" };

export function person(id, funktionen, extra = {}) {
  const f = {};
  for (const c of funktionen) f[c] = { gueltig: IMMER };
  return { typ: "person", id, verfuegbar: [], eigenschaften: { funktionen: f, sperren: [], nein: [], unsicher: [], anzeige: id, ...extra } };
}
export const bedarf = (engagementId, posten, segment = NACHT, extra = {}) => ({
  engagementId, baustelle: engagementId, segment, posten: posten.map(([funktion, anzahl = 1, team]) => ({ funktion, anzahl, pflicht: true, ...(team ? { team } : {}) })), ...extra,
});
