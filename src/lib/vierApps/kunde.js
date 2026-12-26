// VIER APPS · LES BAUSTELLEN D'UN KUNDE (SMART-3, 26.12.2026), lues dans le plan déjà chargé : celles du jour demandé d'abord, puis de la semaine la plus proche. PUR.
import { berlinTag, dayDate } from "../dates.js";
import { blockDays } from "../woche.js";
const klein = (x) => String(x || "").replace(/\s+/gu, " ").trim().toLowerCase();
export function kundeOrte(sache, weeks, heute = berlinTag(new Date())) {
  const name = klein(sache && sache.name); if (!name) return []; const t0 = Date.parse(sache.tag || heute), nah = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) for (const d of blockDays(w)) {
    if (klein(d.kunde) !== name || !d.name || d.name === "—") continue; const am = dayDate(w.monday, d.tag); if (!am) continue;
    const weit = Math.abs(Date.parse(berlinTag(am)) - t0); if (!nah.has(d.name) || weit < nah.get(d.name)) nah.set(d.name, weit);
  }
  return [...nah].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0], "de")).map(([n]) => n);
}
