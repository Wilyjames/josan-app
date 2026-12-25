// 25.12.2026 · ZWILLING-SMART-2 — « + Mitarbeiter » im Kasten : die Stellen einer Schicht, die eine Funktion haben und noch keine Person, als Sache des Zwillings (lib/zwilling/loesen/vertrag.js). PUR.
import { berlinTag, dayDate, isoDay } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (v) => (v == null ? "" : String(v).trim()), und = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`);
/** → null (nichts offen, Tag vorbei, Baustelle ohne Namen, niemand vor Ort) | { ding, satz }. Ohne Funktion zählt eine Stelle nicht : dort weiß niemand, wer passt. Ob die Schicht schon läuft, sagt die Rechnung. */
export function kastenOffen(week, bi, d, jetzt = new Date()) {
  const b = L(week && week.blocks)[bi], bau = txt(L(b && b.titles)[d]), D = L(b && b.days)[d] || {}; if (!bau || !week.monday || niemandVorOrt(D.status)) return null;
  const tag = isoDay(dayDate(week.monday, d)); if (!tag || tag < berlinTag(jetzt)) return null;
  const F = L(b.pers).map((p) => L(p && p.perDay)[d] || {}).filter((c) => txt(c.funktion) && !txt(c.gemeldet) && !txt(c.abgerechnet)).map((c) => txt(c.funktion)); if (!F.length) return null;
  const satz = `${F.length === 1 ? "1 Stelle" : `${F.length} Stellen`} ohne Person: ${und([...new Set(F)])}.`;
  return { ding: { id: `schicht:${isoDay(dayDate(week.monday, 0))}:${bi}-${d}`, name: bau, tag, grund: satz }, satz };
}
