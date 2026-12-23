// 23.12.2026 · C4 — les sources du Vorausblick, serveur coupé. L'app garde une liste vide quand la lecture tombe ; les calculs
// savent dire « nicht gemessen », à condition de recevoir `null`. Une source lue, même vide, passe telle quelle.
import { nichtAllesGeladen, wochenGelesen } from "../../../lib/planUngelesen.js";

const liste = (v, key) => (Array.isArray(v) && !v.length && nichtAllesGeladen(key) ? null : v);
export function quellenEhrlich(q) {
  if (!q || !nichtAllesGeladen()) return q;
  const ohneLeute = !(q.sd && Array.isArray(q.sd.mitarbeiter) && q.sd.mitarbeiter.length);
  return { ...q, weeks: wochenGelesen(q.weeks), antraege: liste(q.antraege, "state:antraege"), qualis: liste(q.qualis, "state:qualis"),
    sd: ohneLeute && nichtAllesGeladen("app:stammdaten") ? null : q.sd };
}
/** Les projets du LV : vides parce que la lecture est tombée → rien n'est mesuré. */
export const lvEhrlich = (d) => (d && Array.isArray(d.projekte) && liste(d.projekte, "state:projekte") === null ? null : d);
