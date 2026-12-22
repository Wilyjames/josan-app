// La Schicht « Probeheim » de la semaine d'ABNAHME (22.12.2026), réduite : SAS a, SI b (malade) et c, SI d et e libres. Aucun titre saisi.
import { MO, DI, MI, TAG } from "./_tage.js";
const zeile = (fn, id) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i <= 2 ? { funktion: fn, gemeldet: `Person MA-${id.toUpperCase()}`, maId: id } : {})) });
export function probeheim({ krankAb = null, mehr = {} } = {}) {
  const ids = ["a", "b", "c", "d", "e"];
  return { week: null, weeks: [{ tag: TAG, monday: `${MO}T11:00:00.000Z`, blocks: [{ titles: ["Probeheim", "Probeheim", "Probeheim", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => (i <= 2 ? { uhrzeit: "22:00-06:00" } : {})), pers: [zeile("300 SAS", "a"), zeile("100 SI", "b"), zeile("100 SI", "c")] }] }],
    sd: { mitarbeiter: ids.map((id) => ({ id, name: `Person MA-${id.toUpperCase()}`, kuerzel: `MA-${id.toUpperCase()}` })) }, verf: {}, qualis: [], antraege: krankAb ? [{ id: "k", typ: "krank", status: "genehmigt", mitarbeiterId: "b", maId: "b", von: krankAb, bis: MI }] : [], ...mehr };
}
export { MO, DI, MI, TAG };
