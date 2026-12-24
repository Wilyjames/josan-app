// ============================================================
//  24.12.2026 · T5, lot 6c — LE DÉLAI D'EINSPRUCH SUIT LE DÉBUT DE LA SCHICHT (décision de COORD, 20:15). PUR.
//   · 24 h si la Schicht commence assez tard ;
//   · sinon il finit au plus tard 2 h avant le début, en heures entières, 1 h au minimum ;
//   · moins d'une heure avant ces 2 h : pas d'exécution automatique (null) → une personne dit Ja, l'Einsatzleitung reçoit une cloche.
//  L'heure de début est celle du Wochenplan, lue à Berlin. Sans heure dans la case : le début du jour (jamais trop tard).
// ============================================================
import { splitUhrzeit } from "../../lib/format.js";
import { tagIso } from "../planspiel1215/host/plan1222/hand/form.js";

export { einspruchStundenFuer, VOR_BEGINN_STUNDEN } from "../../lib/einspruchFrist.js";

const TEILE = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
const versatz = (ms) => { const p = Object.fromEntries(TEILE.formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(ms / 60000) * 60000; };
/** « AAAA-MM-JJ » + « HH:MM » lus à Berlin (heure d'été comprise) → ms. */
export function berlinMs(iso, uhr) {
  const [j, m, t] = String(iso).split("-").map(Number), [h, mi] = String(uhr).split(":").map(Number), wand = Date.UTC(j, m - 1, t, h, mi);
  return Number.isFinite(wand) ? wand - versatz(wand - versatz(wand)) : NaN;
}

/** Le début de la case { block, tag } dans la semaine → { ms, mitUhr } | null (case ou date absente). */
export function schichtBeginn(week, { block, tag } = {}) {
  const D = (((((week || {}).blocks || [])[Number(block)] || {}).days || [])[Number(tag)]) || null, iso = week ? tagIso(week.monday, tag) : "";
  if (!D || !iso) return null;
  const von = splitUhrzeit(D.uhrzeit || "")[0], ms = berlinMs(iso, von || "00:00");
  return Number.isFinite(ms) ? { ms, mitUhr: !!von } : null;
}
/** Le lieu et l'heure de la case, comme la feuille les écrit : { ort: « Musterstadt Gbf », zeit: « 07–15 Uhr », tag: « 25.12. » } ; ce qui manque est "". */
export function schichtWoUndWann(week, { block, tag } = {}) {
  const b = ((week || {}).blocks || [])[Number(block)] || {}, D = (b.days || [])[Number(tag)] || {}, t = b.titles || [], iso = week ? tagIso(week.monday, tag) : "", u = splitUhrzeit(D.uhrzeit || "").map((x) => String(x || "").replace(/:00$/, ""));
  return { ort: String(t[Number(tag)] || t.find(Boolean) || "").trim(), zeit: u[0] && u[1] ? `${u[0]}–${u[1]} Uhr` : u[0] ? `ab ${u[0]} Uhr` : "", tag: iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "" };
}
const f = (ms, o) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", ...o }).format(new Date(ms)), T = { day: "2-digit", month: "2-digit" }, U = { hour: "2-digit", minute: "2-digit" };
/** « heute um 22:30 Uhr », « am 25.12. um 08:00 Uhr » ; sans heure : « heute », « am 25.12. ». */
export function wannWort(ms, jetzt = Date.now(), { mitUhr = true } = {}) {
  const tag = f(ms, T) === f(jetzt, T) ? "heute" : `am ${f(ms, T)}`;
  return mitUhr ? `${tag} um ${f(ms, U)} Uhr` : tag;
}
