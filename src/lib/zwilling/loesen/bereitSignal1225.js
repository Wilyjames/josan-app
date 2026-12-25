// ============================================================
//  « ALS BEREIT GEMELDET, WAR ES NICHT » · « MACHBARKEITSNACHWEIS NEU PRÜFEN » (JUMEAU-3, 25.12.2026) — zwei Signale des Plans (signale1216/signalPlan.js), die nie jemand auslöste.
//  1. Der Zwilling hat « Gelöst · geprüft » gesagt (geprueft.js), und die Quelle zeigt die Schicht wieder offen : die Einsatzleitung erfährt es. « Öffnen » führt zur Schicht im Wochenplan.
//  2. Die Machbarkeit einer Schicht war « Bereit » oder « Mit Bedingung » und ist es nicht mehr (zwillingFolgen/machbarVorher1225.js).
//  Eine Glocke je Schicht ; sie geht weg, sobald es wieder stimmt. Kein Name, kein Grund einer Abwesenheit : nur Ort und Tag.
// ============================================================
import { anzeigeTag, berlinTag, berlinTagPlus, dayDate, isoDay } from "../../dates.js";
import { uhr } from "./vertrag.js";

const txt = (v) => String(v ?? "").trim(), AN = "dispo:einsatzleiter";
/** « Schicht » in den Ursachen, die sagen, ob eine Schicht laufen kann. */
const URSACHE = new Set(["person", "absage", "niemand", "zusage", "doppelt", "nachweis", "fahrzeug"]);
const hash = (t) => { let h = 5381; for (const c of t) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
/** « schicht:2026-12-21:4-2 » (ohne Montag : die Woche von heute) → { schluessel, tag, montag, bi } ; null : keine Schicht. */
export function schichtVon(id, jetzt = new Date()) {
  const m = /(?:^|:)schicht:(?:(\d{4}-\d\d-\d\d):)?(\d+)-([0-6])(?:-\d+)?$/u.exec(txt(id)); if (!m) return null; const h = berlinTag(jetzt), montag = m[1] || berlinTagPlus(h, -((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7));
  return { schluessel: `${montag}:${m[2]}-${m[3]}`, montag, bi: Number(m[2]), tag: berlinTagPlus(montag, Number(m[3])) };
}
export const falschId = (s) => `zw-falsch-bereit:${hash(s.schluessel)}`, nachweisId = (s) => `zw-nachweis-neu:${hash(s.schluessel)}`;
const wann = (am, jetzt) => { const d = new Date(am), t = berlinTag(d); return `${t === berlinTag(jetzt) ? "heute" : `am ${anzeigeTag(t)}`} um ${uhr(d)}`; };
const ziel = (s, weekTag) => ({ view: "plan", ...(weekTag ? { weekTag, bi: s.bi } : {}) });

/** PUR. `sachen` : [{ ursache, id, am }], am = wann es als gelöst galt ; `wochen` für Ort und Woche. */
export function falschGlocken(sachen, wochen = [], jetzt = new Date()) {
  const je = new Map(); for (const x of sachen) { const s = URSACHE.has(x.ursache) ? schichtVon(x.id, jetzt) : null; if (!s || !x.am || s.tag < berlinTag(jetzt) || je.has(s.schluessel)) continue; je.set(s.schluessel, { s, am: x.am }); }
  return [...je.values()].map(({ s, am }) => { const o = ort(s, wochen); return { id: falschId(s), an: AN, typ: "v2_falsch_bereit", prioritaet: "wichtig", titel: "Als bereit gemeldet, war es nicht", text: `${o.name ? `${o.name}, ` : ""}${anzeigeTag(s.tag)}: war ${wann(am, jetzt)} gelöst und ist wieder offen. Bitte die Schicht neu lösen.`, ziel: ziel(s, o.weekTag) }; });
}
/** PUR. `x` : { id oder montag/bi/tag, ort, weekTag, vor: { wort, am }, wort }. */
export function nachweisGlocke({ s, ort: name = "", weekTag = "", vor, wort }, jetzt = new Date()) {
  return { id: nachweisId(s), an: AN, typ: "v2_nachweis_neu_pruefen", prioritaet: "info", titel: "Machbarkeitsnachweis neu prüfen", text: `${name ? `${name}, ` : ""}${anzeigeTag(s.tag)}: war ${wann(vor.am, jetzt)} „${vor.wort}“, jetzt „${wort}“. Bitte die Schicht neu ansehen.`, ziel: ziel(s, weekTag) };
}
function ort(s, wochen) {
  const w = (Array.isArray(wochen) ? wochen : []).find((x) => x && x.monday && isoDay(dayDate(x.monday, 0)) === s.montag), b = w && Array.isArray(w.blocks) ? w.blocks[s.bi] : null, d = Math.round((Date.parse(`${s.tag}T12:00:00Z`) - Date.parse(`${s.montag}T12:00:00Z`)) / 864e5);
  return b ? { name: txt((b.titles || [])[d]) || txt((b.titles || []).find((t) => txt(t))), weekTag: txt(w.tag) } : { name: "", weekTag: "" };
}

const HAUS = {
  repo: async () => (await import("../../../modules/notifications/repository.js")).notificationsRepository,
  /** Der Stand der App, mit den Baustellen (listWeeks gibt nur die Namen der Wochen). */
  wochen: async () => ((await (await import("./beweis-leser.js")).QUELLE.stand()) || {}).weeks || [],
};
let haus = HAUS; const GESENDET = new Set();
/** Nur für Bänke. */
export const signalHausSetzen = (h) => { haus = h || HAUS; GESENDET.clear(); };
/** Wieder offen, was als gelöst galt. Eine Glocke, die nicht hinausgeht, hält nichts auf. */
export async function falschMelden(sachen, jetzt = new Date()) {
  try { if (!falschGlocken(sachen, [], jetzt).length) return []; const g = falschGlocken(sachen, await haus.wochen().catch(() => []), jetzt).filter((x) => !GESENDET.has(x.id)); if (g.length) { await (await haus.repo()).sendeAlle(g); for (const x of g) GESENDET.add(x.id); } return g; } catch (e) { console.warn("[bereit-signal]", e && e.message); return []; }
}
export async function nachweisMelden(l, jetzt = new Date()) { try { const g = l.map((x) => nachweisGlocke(x, jetzt)); if (g.length) await (await haus.repo()).sendeAlle(g); return g; } catch (e) { console.warn("[bereit-signal]", e && e.message); return []; } }
/** Es stimmt wieder : ihre Glocken gehen weg. */
export async function signalWeg(ids) { try { const l = [...new Set(ids)]; for (const i of l) GESENDET.delete(i); if (l.length) await (await haus.repo()).zurueckziehenAlle(l); } catch (e) { console.warn("[bereit-signal]", e && e.message); } }
