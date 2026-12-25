// Z1 · 25.12.2026 — DIE FAHRTEN EINES TAGES, UND WER KEINE HAT. Eine Regel für Schirm, Smart und Wily ; die Stadt rechnet gleich (lesen/innen/modell1222/fahrtRegel1223.js).
//  Vorher zählte Smart nur die bestätigten Fahrgemeinschaften (ohne die von Hand eingetragenen, mit den gemeldeten Problemen), der Schirm zählte dasselbe Auto aus beiden Registern doppelt,
//  und wer im Wochenplan « Auto » hat, galt bei Smart und Wily trotzdem als « ohne Fahrt ». PUR.
import { clean, namensSchluessel } from "../../lib/format.js";
import { berlinTag, dayDate } from "../../lib/dates.js";
import { weekEinsaetze, niemandVorOrt } from "../../lib/woche.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { fgAlsFahrten } from "./logic.js";

const L = (x) => (Array.isArray(x) ? x : []), klein = (s) => clean(s).toLowerCase();
const wer = (f) => clean(f.fahrerId) || klein(f.fahrerName), ort = (f) => klein(f.baustelle || f.zielOrt);
/** Derselbe Fahrer, derselbe Tag, dieselbe Baustelle, dieselbe Abfahrt : ein Auto, auch wenn es in beiden Registern steht. Eine leere Uhrzeit auf einer Seite : dasselbe. */
const dieselbe = (a, b) => !!wer(a) && (wer(a) === wer(b) || (!!clean(a.fahrerName) && klein(a.fahrerName) === klein(b.fahrerName))) && ort(a) === ort(b) && (!clean(a.abfahrtZeit) || !clean(b.abfahrtZeit) || clean(a.abfahrtZeit) === clean(b.abfahrtZeit));

/** Eine beendete Fahrgemeinschaft ist gefahren, wenn ihr Tag vorbei ist oder sie als durchgeführt eingetragen ist. Sonst wurde sie aufgelöst (Fahrer abwesend) : sie fährt nicht mehr. */
export const fgFaehrt = (g, heute) => !!g && (g.status === "Bestätigt" || (g.status === "Beendet" && (g.durchgefuehrt === true || clean(g.datum).slice(0, 10) < heute)));
/** Alle Fahrten des Tages : die bestätigten Fahrgemeinschaften und die von Hand eingetragenen, jedes Auto einmal. */
export function fahrtenAm(gemeinschaften, hand, tag, heute = berlinTag(new Date())) {
  const fg = fgAlsFahrten(L(gemeinschaften).filter((g) => fgFaehrt(g, heute)), tag);
  return [...L(hand).filter((f) => f && !f.geloescht && !f.deletedAt && f.datum === tag && !fg.some((g) => dieselbe(f, g))), ...fg];
}
/** Sitzt diese Person in einer der Fahrten? Beide mit Kennung : die Kennung entscheidet, sonst der Name. */
export const sitztIn = (fahrten, p) => fahrten.some((f) => [{ maId: f.fahrerId, name: f.fahrerName }, ...L(f.mitfahrer)].some((m) => m && (clean(m.maId) && clean(p.maId) ? clean(m.maId) === clean(p.maId) : !!clean(m.name) && namensSchluessel(m.name) === namensSchluessel(p.name))));
/** Wer an dem Tag eingeplant ist, einmal je Baustelle, mit `fahrt` : "fahrt" (sitzt in einer), "auto" (im Wochenplan steht « Auto »), null (nichts eingetragen). null : kein Plan gelesen. */
export function anreiseAm(weeks, fahrten, tag) {
  if (!Array.isArray(weeks)) return null;
  const aus = [], gesehen = new Set();
  for (const w of weeks) { if (!w || !w.monday) continue;
    for (const e of weekEinsaetze(w)) {
      const d = dayDate(w.monday, e.tag); if (!d || berlinTag(d) !== tag || !clean(e.name) || istKeinName(e.name) || niemandVorOrt(e.status)) continue;
      const k = `${clean(e.maId) || namensSchluessel(e.name)}|${klein(e.baustelle)}`; if (gesehen.has(k)) continue; gesehen.add(k); aus.push(e);
    } }
  const auto = new Set(aus.filter((e) => e.auto).map((e) => namensSchluessel(e.name)));   // ein Tag, ein Auto : es gilt für alle Baustellen dieses Tages
  return aus.map((e) => ({ name: clean(e.name), maId: clean(e.maId), baustelle: clean(e.baustelle), fahrt: sitztIn(fahrten, e) ? "fahrt" : auto.has(namensSchluessel(e.name)) ? "auto" : null }));
}
