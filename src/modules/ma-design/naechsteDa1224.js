// MA-1 (24.12.2026, vu par JUMEAU-1) : « Nächste Schicht: Fr. » alors que la personne est malade jusqu'à dimanche. La prochaine Schicht est
// celle d'un jour où elle est là : la même table d'absences que « Heute ». Pas d'absence, ou rien de lu : ce que l'écran montrait hier.
import { isAbsent } from "../../lib/woche.js"; import { naechsteSchichtenVon } from "../../lib/homonymRestMaId.js"; import { splitUhrzeit } from "../../lib/format.js";
const tag0 = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
export function naechsteDa(naechste, { daten = null, name = "", meId = "", abs = null, jetzt = new Date() } = {}) {
  if (!daten || !abs || !abs.size) return naechste;
  const l = naechsteSchichtenVon(daten, name, meId, jetzt).filter((e) => tag0(e.start) > tag0(jetzt)), da = l.find((e) => !isAbsent(abs, name, e.start)); if (!l.length || da === l[0]) return naechste;
  return da ? { wochentag: da.start.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.?$/, "."), von: splitUhrzeit(da.uhrzeit)[0] || "", baustelle: String(da.baustelle || "").split(" · ")[0] } : null;
}
