// ============================================================
//  24.12.2026 (COORD4) — « AKZEPTIEREN » D'UNE CARTE ENTIÈRE N'ACCEPTE JAMAIS UN JOUR REFUSÉ.
//
//  Un jour refusé attend un nouveau Leistungsnachweis. Accepter la carte couvrait TOUS ses jours : le refus
//  disparaissait, la croix LN se posait, et le jour devenait facturable sans nouvelle pièce.
//  Ici, la seule lecture « ce jour est-il encore refusé ? », PURE. La porte (`managementRepository.js`) la pose
//  sur l'état FRAIS, pas sur celui de l'écran : le refus d'une autre personne, arrivé entre-temps, compte.
//  La porte note les jours laissés dehors dans le rec de la box (`abgelehnteTage`) ; un rec sans cette note
//  (tous ceux d'avant) se lit comme hier.
// ============================================================
import { dayDate, isoDay, montagVonWeekTag } from "../../lib/dates.js";
import { lnRecMitInhalt, LN_AKZEPTIERT_ST } from "./logic.js";
import { tt } from "../../i18n.js";

const zahl = (x) => { const t = x ? Date.parse(x) : NaN; return Number.isFinite(t) ? t : 0; };
/** L'heure d'un rec : son dépôt ou sa Prüfung, le plus tard des deux (REV-LN 1111 · D8). */
const zeitVon = (r) => Math.max(zahl(r && r.ts), zahl(r && r.pruefTs));
const deckt = (r, iso) => !!(iso && r.zeitraum && r.zeitraum.von && r.zeitraum.bis && String(r.zeitraum.von) <= iso && iso <= String(r.zeitraum.bis));

/** Les jours de `tage` encore refusés dans `lnState`, dans leur ordre. Refusé = la ligne du jour est refusée et aucun
 *  Leistungsnachweis plus neuf ne le couvre ; sans ligne propre : seul un LN refusé le couvre par sa période. */
export function abgelehnteTage(lnState, { tag, bi, tage } = {}) {
  if (!lnState || !tag || bi == null || !Array.isArray(tage)) return [];
  const vor = `${tag}|${bi}|`, montag = montagVonWeekTag(tag);
  const recs = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, rec: lnRecMitInhalt(lnState[vor + d]) })).filter((x) => x.rec);
  return tage.filter((d) => {
    const eigen = (recs.find((x) => x.d === d) || {}).rec || null;
    if (eigen && eigen.st !== "abgelehnt") return false;
    const iso = montag ? isoDay(dayDate(montag, d)) : "";
    const andere = recs.filter((x) => x.d !== d && deckt(x.rec, iso)).map((x) => x.rec);
    const gueltig = andere.filter((r) => r.st && r.st !== "abgelehnt");
    return eigen ? !gueltig.some((r) => zeitVon(r) > zeitVon(eigen)) : !gueltig.length && andere.some((r) => r.st === "abgelehnt");
  });
}

/** Les jours d'une box, sans les refusés : { tage, ab }. `tage` peut être un NOMBRE (reprise du Zwilling) : il ne nomme
 *  aucun jour, donc on compte de `vonD` à `bisD` ; sans refus il reste tel quel. */
export function ohneAbgelehnte(lnState, { tag, bi, tage, vonD, bisD }) {
  const liste = Array.isArray(tage) ? tage : [0, 1, 2, 3, 4, 5, 6].filter((d) => (vonD == null || d >= vonD) && (bisD == null || d <= bisD));
  const ab = abgelehnteTage(lnState, { tag, bi, tage: liste });
  return ab.length ? { tage: liste.filter((d) => !ab.includes(d)), ab } : { tage: tage || [], ab };
}

/** La note `abgelehnteTage` d'un rec de box (jours laissés dehors) ; absente = []. */
export const notierteTage = (boxRec) => (boxRec && Array.isArray(boxRec.abgelehnteTage) ? boxRec.abgelehnteTage : []);
export const gleicheTage = (a, b) => a.length === b.length && a.every((d) => b.includes(d));

/** Ce jour est accepté par la box (rec AVEC note seulement) : elle le nomme, et rien de plus neuf ne dit autre chose. */
export function durchBoxAkzeptiert(boxRec, d, rec) {
  if (!boxRec || !boxRec.bestaetigt || !notierteTage(boxRec).length || !(boxRec.tage || []).includes(d)) return false;
  return !rec || (rec.st === "abgelehnt" ? zeitVon(rec) < zahl(boxRec.ts) : zeitVon(rec) <= zahl(boxRec.ts));
}

/** Les jours laissés dehors qui n'ont toujours pas de LN accepté. `tage` : [{ d, rec, planX }] (rec propre, sinon couvrant). */
export function offeneNotierteTage(boxRec, tage) {
  const note = boxRec && boxRec.bestaetigt ? notierteTage(boxRec) : [];
  return note.length ? tage.filter((t) => note.includes(t.d) && !(t.rec ? LN_AKZEPTIERT_ST.includes(t.rec.st) : t.planX)) : [];
}

/** « 1 Tag bleibt abgelehnt » / « 2 Tage bleiben abgelehnt » ; 0 → "". */
export const bleibtAbgelehntText = (n) => (!n ? "" : n === 1 ? tt("1 Tag bleibt abgelehnt") : `${n} ${tt("Tage bleiben abgelehnt")}`);
