// C2-PS-INNEN-W2 · 23.12.2026 — WER HAT EINE FAHRT ? Une seule règle, par personne et par jour, pour la maison Fahrgemeinschaft et l'Einsatzleitung
// (C4-ABNAHME-3 / K9 : 13 contre 3 ; l'Einsatzleitung se contentait d'UNE Fahrgemeinschaft par Schicht). PUR.
//  « fahrt » : dans une Fahrgemeinschaft confirmée ou terminée, ou dans une Fahrt écrite à la main ; « auto » : la case « Auto » du Wochenplan ; null : rien
//  d'écrit. « Beendet » (K9) ne vaut que pour une Schicht PASSÉE de la même Baustelle : le trajet reste dans l'histoire ; avant, plus personne ne roule. Une Schicht est « ohne Fahrt » dès qu'une personne présente n'a ni l'un ni l'autre.
import { txt, liste, istObj, isoTag } from "../_innen.js";

export const FG_ZAEHLT = Object.freeze(["Bestätigt", "Beendet"]);
export const leuteDerFahrt = (f) => [...new Set([txt(istObj(f.fahrer) ? f.fahrer.maId : "") || txt(f.fahrerId), ...liste(f.mitfahrer).filter(istObj).map((m) => txt(m.maId))].filter(Boolean))];

const fahrerIn = (f) => txt(istObj(f.fahrer) ? f.fahrer.maId || f.fahrer.name : "") || txt(f.fahrerId) || txt(f.fahrerName);
/** Une Fahrt écrite à la main qui est DÉJÀ une Fahrgemeinschaft (même jour, même Baustelle, même conducteur) est le même trajet : elle suit l'état de
 *  la Fahrgemeinschaft et ne compte qu'une fois, sinon chaque voiture paraîtrait prise deux fois. */
export function ohneDoppel(fahrten, fg) {
  const k = (f) => `${isoTag(f.datum)}|${txt(f.baustelle).toLowerCase()}|${fahrerIn(f).toLowerCase()}`;
  const da = new Set(liste(fg).filter((f) => istObj(f) && fahrerIn(f) && txt(f.status) !== "Abgelehnt").map(k));
  return liste(fahrten).filter((f) => !(istObj(f) && fahrerIn(f) && da.has(k(f))));
}

const ort = (x) => txt(x).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
/** → (ma, tag, schicht) ; schicht = { vorbei, baustelle } (le nom de la Baustelle). Sans schicht, « Beendet » compte pour un jour avant `heute`. */
export function fahrtRegel({ fahrgemeinschaften = null, fahrten = null, autos = null } = {}, heute = null) {
  const da = new Set(), fertig = new Set(), fg = liste(fahrgemeinschaften).filter((x) => istObj(x) && FG_ZAEHLT.includes(txt(x.status)));
  for (const f of fg.filter((x) => txt(x.status) === "Beendet")) for (const m of leuteDerFahrt(f)) fertig.add(`${m}|${isoTag(f.datum)}`).add(`${m}|${isoTag(f.datum)}|${ort(f.baustelle)}`);
  for (const f of [...fg.filter((x) => txt(x.status) !== "Beendet"), ...ohneDoppel(fahrten, fahrgemeinschaften).filter(istObj)]) for (const m of leuteDerFahrt(f)) da.add(`${m}|${isoTag(f.datum)}`);
  const auto = new Set(liste(autos).filter(istObj).map((a) => `${txt(a.ma)}|${isoTag(a.datum)}`));
  const war = (ma, tag, s) => (s ? !!s.vorbei && fertig.has(`${ma}|${tag}|${ort(s.baustelle)}`) : (!heute || tag < heute) && fertig.has(`${ma}|${tag}`));
  return (ma, tag, schicht = null) => (da.has(`${ma}|${tag}`) || war(ma, tag, schicht) ? "fahrt" : auto.has(`${ma}|${tag}`) ? "auto" : null);
}
