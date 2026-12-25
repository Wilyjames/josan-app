// ============================================================
//  STIMMT DIE LEHRE NOCH? (JUMEAU-3, 25.12.2026 ; concept V2 15.2 : jede Lektion hat ein Revisionsdatum).
//  Eine Lehre galt für immer. Jetzt fragt « Das habe ich gelernt » nach zwölf Wochen, ob sie noch stimmt ; zwei Knöpfe, « Stimmt noch » und « Stimmt nicht mehr ».
//  Das Datum und das Wort des Signals kommen aus v2/gedaechtnis (voreinstellung.js, lektionSchalter.js), nicht von hier.
//  Eine Bestätigung ist ein Eintrag mehr in den Ereignissen der Lehre ; zurücknehmen fügt auch einen an. Nichts wird gelöscht.
// ============================================================
import { lektionenFaellig, lektionSignalName, revisionVon } from "../../modules/v2/gedaechtnis/voreinstellung.js";
import { v2LektionRevisionAn } from "../../modules/v2/gedaechtnis/lektionSchalter.js";
import { tagVon } from "../../modules/v2/kern/zeit.js";
import { bestaetigtAm, lehreStand } from "./lehren.js";

const minute = (iso) => { const t = Date.parse(String(iso || "")); return Number.isFinite(t) ? Math.floor(t / 60000) : null; };
/** Der letzte Tag, an dem jemand für diese Lehre stand : festgehalten, wieder geöffnet oder bestätigt. */
const zuletzt = (l) => [l.am, bestaetigtAm(l), ...(l.ereignisse || []).filter((e) => e && e.art === "wiedergeoeffnet").map((e) => e.am)].map(minute).filter((x) => x != null).sort((a, b) => b - a)[0] ?? null;
/** Der Tag der nächsten Prüfung (JJJJ-MM-TT) ; null : geschlossen, oder ohne lesbares Datum. */
export function revisionTag(l) { const z = l && lehreStand(l) !== "geschlossen" ? zuletzt(l) : null, r = z == null ? null : revisionVon(z); return r == null ? null : tagVon(r); }
/** Die Lehren, die heute zu prüfen sind, die älteste zuerst. */
export function lehrenZuPruefen(lehren, jetzt = Date.now()) {
  const l = (Array.isArray(lehren) ? lehren : []).filter((x) => x && lehreStand(x) !== "geschlossen").map((x) => { const z = zuletzt(x); return { lehre: x, revisionAm: z == null ? null : revisionVon(z) }; });
  return lektionenFaellig(l, Math.floor(jetzt / 60000)).faellig.sort((a, b) => a.revisionAm - b.revisionAm).map((x) => x.lehre);
}
/** Wer antworten darf (roles.js, « erfahrung »), im Standard ; lesen.js gibt die Rechte von heute mit. Wer den Knopf nicht hat, wird nicht gefragt ; die Geschäftsführung nur, wenn es sonst niemand darf (Signalplan : bei ihr zuerst nur ihre eigenen Entscheidungen). */
export const REVISION_AN = Object.freeze(["teamleiter"]);
const glockeId = (drole, tag) => `lehre-revision:${drole}:${tag}`;
/** Die Glocke des Signalplans (`lektion_revision`) : eine für alle fälligen, neu erst, wenn eine weitere fällig wird. */
export function revisionGlocken(faellig, an = REVISION_AN) {
  const tage = faellig.map(revisionTag).filter(Boolean).sort(); if (!tage.length) return [];
  const n = faellig.length, tag = tage[tage.length - 1];
  return an.map((d) => ({ id: glockeId(d, tag), an: `dispo:${d}`, typ: "lektion_revision", prioritaet: "info", titel: n === 1 ? lektionSignalName(v2LektionRevisionAn) : `${n} Lektionen prüfen`,
    text: `${n === 1 ? "Eine Lehre ist" : `${n} Lehren sind`} zwölf Wochen alt. Bitte in der Lage unter „Das habe ich gelernt“ sagen, ob ${n === 1 ? "sie" : "sie alle"} noch ${n === 1 ? "stimmt" : "stimmen"}.`, ziel: { view: "lage" } }));
}
