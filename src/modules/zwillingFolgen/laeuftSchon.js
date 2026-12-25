// ============================================================
//  25.12.2026 · ZWILLING-SMART-2 — « Keine geplante Schicht betroffen » stand um 07:12 bei einem Urlaub ab heute, obwohl die Person seit 07:00 eingeteilt war :
//  der Motor rechnet nur kommende Schichten. Hat ihre Schicht von heute schon begonnen, wird genau das gesagt. Liest nur, rechnet nichts um.
// ============================================================
import { berlinTag, dayDate, isoDay } from "../../lib/dates.js";
import { gleicherName, parseHM } from "../../lib/format.js";
import { effektiveZelle } from "../../lib/schichtKern.js";
import { niemandVorOrt } from "../../lib/woche.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();
/** Die Schichten von heute, die schon laufen und in denen eine Person dieser Geste steht. → [{ bau, uhrzeit }] */
export function laeuftSchon(ereignisse, weeks, leute = [], jetzt = Date.now()) {
  const n = new Date(jetzt), heute = berlinTag(n), min = parseHM(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(n)), aus = [];
  const weg = L(ereignisse).filter((e) => e && (e.art === "ausfall" || e.art === "krank") && e.personId && (!e.von || String(e.von).slice(0, 10) <= heute) && (!(e.bis || e.von) || String(e.bis || e.von).slice(0, 10) >= heute)).map((e) => { const id = txt(e.personId), m = L(leute).find((x) => x && txt(x.id) === id); return { id, name: id.startsWith("name:") ? id.slice(5) : txt(m && m.name) }; });
  if (!weg.length) return aus;
  for (const w of L(weeks)) if (w && w.monday) for (const b of L(w.blocks)) for (let tag = 0; tag < 7; tag += 1) {
    if (isoDay(dayDate(w.monday, tag)) !== heute) continue; const bau = txt(L(b && b.titles)[tag]), D = L(b && b.days)[tag] || {}, ab = parseHM(txt(D.uhrzeit).split(/[-–]/)[0].trim()); if (!bau || ab == null || ab > min || niemandVorOrt(D.status)) continue;
    if (L(b.pers).some((p) => { const z = effektiveZelle(p && p.perDay && p.perDay[tag]); return z.name && weg.some((x) => (x.id && txt(z.maId) === x.id) || (x.name && gleicherName(z.name, x.name))); })) aus.push({ bau, uhrzeit: txt(D.uhrzeit) });
  }
  return aus;
}
/** Der Satz statt « Keine geplante Schicht betroffen », oder "" : nichts läuft. */
export const laeuftSatz = (l) => (!l.length ? "" : `${l.length === 1 ? `Die Schicht von heute hat schon begonnen: ${l[0].bau}, ${l[0].uhrzeit}.` : `${l.length} Schichten von heute haben schon begonnen: ${l.map((x) => x.bau).join(", ")}.`} Ein Ersatz dafür ist hier nicht gerechnet. Sonst ist keine geplante Schicht betroffen.`);
