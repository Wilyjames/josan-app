// 25.12.2026 · ZWILLING-SMART-2 — « Zu tun » im Planungsassistenten : die offenen Schichten eines aufgeklappten Tages als Sachen des Zwillings (lib/zwilling/loesen/vertrag.js). PUR.
import { dayDate, isoDay } from "../../lib/dates.js";

/** Die Tage der Liste, dazu die von Hand aufgeklappten : ist der letzte Punkt gelöst, bleibt dort das Ergebnis mit « Rückgängig ». → [{ d, t | null }], nach Tag. */
export function zuTunTage(tage, zu) {
  const m = new Map((Array.isArray(tage) ? tage : []).map((t) => [t.d, t]));
  for (const [d, x] of Object.entries(zu || {})) if (x === false && !m.has(Number(d))) m.set(Number(d), null);
  return [...m].sort((a, b) => a[0] - b[0]).map(([d, t]) => ({ d, t }));
}
/** Jede Schicht einmal ; ohne Funktion oder ohne Platz im Plan : nicht dabei, dort weiß niemand, wer passt. */
export function zuTunSachen(week, punkte, d) {
  if (!week || !week.monday) return []; const montag = isoDay(dayDate(week.monday, 0)), m = new Map();
  for (const p of Array.isArray(punkte) ? punkte : []) { if (!p || p.d !== d || !Number.isInteger(p.bi) || p.ohneFunktion) continue; const id = `schicht:${montag}:${p.bi}-${d}`; if (!m.has(id)) m.set(id, { id, ...(p.baustelle ? { name: String(p.baustelle) } : {}), tag: isoDay(dayDate(week.monday, d)) }); }
  return [...m.values()];
}
