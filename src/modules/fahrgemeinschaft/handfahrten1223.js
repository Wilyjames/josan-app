// Z5 · 23.12.2026 — les deux registres de covoiturage lus ensemble, sans rien écrire. Pur. Lecteurs : handfahrtenHeute1223.js, fahrerAbwesend1223.js.
import { clean, gleicherName } from "../../lib/format.js";

/** Une Fahrt saisie à la main, dans la forme d'une Fahrgemeinschaft. `hand` : elle ne se confirme pas, le bureau l'a posée. */
export const handAlsFg = (f) => ({ id: `hand:${f.id}`, hand: true, status: "Bestätigt", datum: clean(f.datum).slice(0, 10), baustelle: clean(f.baustelle || f.zielOrt),
  treffpunkt: clean(f.abfahrtOrt), abfahrtZeit: clean(f.abfahrtZeit), fahrzeugId: f.fahrzeugId || null, plaetze: f.plaetze,
  fahrer: { maId: f.fahrerId || null, name: clean(f.fahrerName) }, mitfahrer: (f.mitfahrer || []).filter(Boolean).map((m) => ({ maId: m.maId || null, name: clean(m.name) })) });

const gleicher = (a, b) => (a && b && a.maId && b.maId ? clean(a.maId) === clean(b.maId) : !!(a && b && a.name && gleicherName(a.name, b.name)));
/** Les confirmées d'abord ; une Fahrt du même conducteur le même jour est la même voiture (règle de `fahrtenKollisionPruefen`). */
export function mitHandfahrten(fgListe, fahrten) {
  const fgs = Array.isArray(fgListe) ? fgListe : [], lebt = (g) => g && ["Bestätigt", "Problem"].includes(g.status);
  return [...fgs, ...(Array.isArray(fahrten) ? fahrten : []).filter((f) => f && f.id && !f.geloescht && !f.durchgefuehrt).map(handAlsFg)
    .filter((h) => !fgs.some((g) => lebt(g) && clean(g.datum).slice(0, 10) === h.datum && (`hand:${g.id}` === h.id || gleicher(g.fahrer, h.fahrer))))];
}
