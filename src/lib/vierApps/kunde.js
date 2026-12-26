// VIER APPS · LES BAUSTELLEN D'UN KUNDE, ET CE QUE L'APP CONNAÎT VRAIMENT (SMART-3, 26.12.2026), lues dans le plan déjà chargé : celles du jour demandé d'abord, puis de la semaine la plus proche. PUR.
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

/** Eine Zeile zeigt oft mehr als einen Namen (« … und 5 weitere Baustellen », « Ein Schichttausch wartet … »). Eine Sache ist nur, was Plan und Stammdaten unter genau diesem Namen führen ;
 *  ein Ort, den die Zeile als Kunden nennt, wird seine Baustelle. Liest das Profil die Liste nicht (leer), gilt der Name der Zeile. → Sache | null */
export function sacheEcht(s, { weeks = [], stammdaten = null } = {}) {
  if (!s) return null; const n = klein(s.name), W = Array.isArray(weeks) ? weeks : [], leute = (stammdaten && stammdaten.mitarbeiter) || [];
  const orte = () => { const o = new Set(); for (const w of W) for (const b of (w && w.blocks) || []) for (const t of (b && b.titles) || []) if (t) o.add(klein(t)); return o; };
  if (s.art === "person" || (s.art === "nachweis" && !/^ln/u.test(s.id) && s.ursache !== "ln")) return !leute.length || leute.some((m) => m && klein(m.name) === n) ? s : null;
  if (s.art === "schicht" || s.art === "baustelle") { const o = orte(); return !o.size || o.has(n) ? s : null; }
  if (s.art === "kunde") { if (W.some((w) => blockDays(w).some((d) => klein(d.kunde) === n))) return s; return orte().has(n) ? { ...s, art: "baustelle" } : null; }
  return s;
}
