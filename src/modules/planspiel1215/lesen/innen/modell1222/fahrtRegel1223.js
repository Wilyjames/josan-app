// C2-PS-INNEN-W2 · 23.12.2026 — WER HAT EINE FAHRT ? Une seule règle, par personne et par jour, pour la maison Fahrgemeinschaft et l'Einsatzleitung
// (C4-ABNAHME-3 / K9 : 13 contre 3 ; l'Einsatzleitung se contentait d'UNE Fahrgemeinschaft par Schicht). PUR.
//  « fahrt » : dans une Fahrgemeinschaft confirmée ou terminée, ou dans une Fahrt écrite à la main ; « auto » : la case « Auto » du Wochenplan ; null : rien
//  d'écrit. Terminée (« Beendet »), elle ne compte que pour un jour PASSÉ : dans l'app, « Beenden » prévient l'équipage que plus personne ne roule (K9).
//  Une Schicht est « ohne Fahrt » dès qu'une personne présente n'a ni l'un ni l'autre.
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

/** @param heute 'YYYY-MM-DD' ; sans lui, une Fahrgemeinschaft terminée compte toujours */
export function fahrtRegel({ fahrgemeinschaften = null, fahrten = null, autos = null } = {}, heute = null) {
  const zaehlt = (x) => FG_ZAEHLT.includes(txt(x.status)) && (txt(x.status) !== "Beendet" || !heute || isoTag(x.datum) < heute);
  const da = new Set();
  for (const f of [...liste(fahrgemeinschaften).filter((x) => istObj(x) && zaehlt(x)), ...ohneDoppel(fahrten, fahrgemeinschaften).filter(istObj)]) for (const m of leuteDerFahrt(f)) da.add(`${m}|${isoTag(f.datum)}`);
  const auto = new Set(liste(autos).filter(istObj).map((a) => `${txt(a.ma)}|${isoTag(a.datum)}`));
  return (ma, tag) => (da.has(`${ma}|${tag}`) ? "fahrt" : auto.has(`${ma}|${tag}`) ? "auto" : null);
}
