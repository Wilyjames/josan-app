// 25.12.2026 · ZWILLING-SMART-2 — die Zeilen der Bestätigungen als Sachen des Zwillings (lib/zwilling/loesen/vertrag.js). PUR, liest nur, was der Schirm schon hält.
import { dayDate, isoDay } from "../../lib/dates.js";

/** Die abgelehnten Schichten, die noch kommen : [{ e, st }] → « schicht:<Montag>:<Kasten>-<Tag> ». Vorbei oder ohne Platz im Plan : nicht dabei. */
export function absageSachen(week, abgelehnte, vergangen = () => false) {
  if (!week || !week.monday) return []; const m = new Map();
  for (const x of Array.isArray(abgelehnte) ? abgelehnte : []) { const e = x && x.e; if (!e || !Number.isInteger(e.block) || !Number.isInteger(e.tag) || vergangen(e)) continue; const id = `schicht:${isoDay(dayDate(week.monday, 0))}:${e.block}-${e.tag}`; if (!m.has(id)) m.set(id, { id, ...(e.baustelle ? { name: String(e.baustelle) } : {}), tag: isoDay(dayDate(week.monday, e.tag)) }); }
  return [...m.values()];
}
/** Eine Person ohne Zusage. Ohne Nummer im Stammblatt : nichts, ein Name allein kann zwei Personen meinen. */
export const zusageSachen = (z) => (z && z.maId ? [{ id: `bestaetigung:${z.maId}`, name: String(z.name || ""), leute: [String(z.maId)], namen: [String(z.name || "")] }] : []);
/** Die offenen Planungsfälle aus einer Abwesenheit : jemand mit Zusage ist nicht mehr da. Andere Fälle haben ihren eigenen Satz und bleiben, wie sie sind. */
export const fallSachen = (faelle) => (Array.isArray(faelle) ? faelle : []).filter((f) => f && f.id && f.quelle === "abwesenheit").map((f) => ({ id: `planungsfall:${f.id}`, name: String(f.name || "") }));
/** In der Stadt ist ein Planungsfall die Schicht dahinter : dort fehlt die Person. Ohne Schicht im Plan : null, dann zeigt sich kein Weg dorthin. */
export function fallStadt(week, faelle, einsaetze) {
  const l = (Array.isArray(faelle) ? faelle : []).filter((f) => f && f.quelle === "abwesenheit").flatMap((f) => { const m = /^b(\d+):t([0-6])(?::|$)/.exec(String(f.schichtKey || "")); return m ? [{ e: { block: Number(m[1]), tag: Number(m[2]), baustelle: ((einsaetze || []).find((e) => e.block === Number(m[1]) && e.tag === Number(m[2])) || {}).baustelle || "" } }] : []; });
  const dinge = absageSachen(week, l); return dinge.length ? { ursache: "person", dinge } : null;
}
