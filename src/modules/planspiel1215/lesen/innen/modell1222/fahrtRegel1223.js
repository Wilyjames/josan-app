// C2-PS-INNEN-W2 · 23.12.2026 — WER HAT EINE FAHRT ? Une seule règle, par personne et par jour, pour la maison Fahrgemeinschaft et l'Einsatzleitung
// (C4-ABNAHME-3 / K9 : 13 contre 3 ; l'Einsatzleitung se contentait d'UNE Fahrgemeinschaft par Schicht). PUR.
//  « fahrt » : dans une Fahrgemeinschaft confirmée ou terminée, ou dans une Fahrt écrite à la main ; « auto » : la case « Auto » du Wochenplan ; null : rien
//  d'écrit. « Beendet » (K9) ne vaut que pour une Schicht PASSÉE de la même Baustelle : le trajet reste dans l'histoire ; avant, plus personne ne roule.
//  « pruefen » (K3) : un trajet est écrit ce jour-là, mais pour une autre Baustelle, sans Baustelle ou avec un nom écrit autrement. Personne ne peut savoir
//  lequel des trois : ni « Fahrt », ni « ohne Fahrt », les deux maisons disent « Fahrt da, Baustelle prüfen ». La case « Auto » passe avant : elle n'attend aucune Fahrt.
//  Une Schicht est « ohne Fahrt » dès qu'une personne présente n'a rien de tout cela.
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
/** → (ma, tag, schicht) ; schicht = { vorbei, baustelle } (le nom de la Baustelle). Sans Baustelle à comparer, un trajet confirmé compte.
 *  `plan` = [{ ma, datum, baustelle }], les Schichten du Wochenplan (nom de la Baustelle) : l'app n'écrit qu'UNE Baustelle par trajet, même quand il en sert plusieurs.
 *   1 · `zielOrt`, le Ziel écrit à part dans « Neue Fahrt », compte comme la Baustelle ;
 *   2 · une personne prévue le même jour sur deux Baustellen n'a droit qu'à un trajet (« fährt an diesem Tag schon mit ») : il vaut pour les deux ;
 *   3 · « Nicht optimiert » réunit des Baustellen proches et n'écrit que la première (fahrtAusVorschlag) : une Fahrt écrite à la main vaut pour tous à bord dès
 *       qu'une autre personne à bord travaille à la Baustelle écrite. Une Fahrgemeinschaft est toujours calculée pour UNE Baustelle : là, le doute reste.
 *  `.zuPruefen(ma, tag, schicht)` : les trajets écrits ce jour-là pour cette personne dont la Baustelle n'est pas celle de la Schicht. */
export function fahrtRegel({ fahrgemeinschaften = null, fahrten = null, autos = null, plan = null } = {}) {
  const imPlan = new Set(liste(plan).filter(istObj).map((s) => `${txt(s.ma)}|${isoTag(s.datum)}|${ort(s.baustelle)}`));
  const je = new Map(), fg = liste(fahrgemeinschaften).filter((x) => istObj(x) && FG_ZAEHLT.includes(txt(x.status)));
  for (const f of [...fg, ...ohneDoppel(fahrten, fahrgemeinschaften).filter(istObj)]) for (const m of leuteDerFahrt(f)) { const k = `${m}|${isoTag(f.datum)}`; if (!je.has(k)) je.set(k, []); je.get(k).push(f); }
  // 25.12.2026 (ZWILLING-SMART-2, vu au banc) : « Mitfahren » écrit le passager sur la fiche à la main seulement. Elle est le même trajet que la Fahrgemeinschaft, mais celui qui n'est monté que là roule aussi : sinon « Fahrt fehlt noch » à côté de « Fahrt eingetragen ».
  const kFahrt = (f) => `${isoTag(f.datum)}|${ort(f.baustelle)}|${fahrerIn(f).toLowerCase()}`, zwilling = new Map(fg.filter((f) => fahrerIn(f)).map((f) => [kFahrt(f), f]));
  for (const h of liste(fahrten).filter((x) => istObj(x) && fahrerIn(x))) { const f = zwilling.get(kFahrt(h)); if (!f) continue; const schon = leuteDerFahrt(f); for (const m of leuteDerFahrt(h)) if (!schon.includes(m)) { const k = `${m}|${isoTag(f.datum)}`; if (!(je.get(k) || []).includes(f)) je.set(k, [...(je.get(k) || []), f]); } }
  const auto = new Set(liste(autos).filter(istObj).map((a) => `${txt(a.ma)}|${isoTag(a.datum)}`));
  const gilt = (ma, tag, vorbei) => (je.get(`${ma}|${tag}`) || []).filter((f) => vorbei || txt(f.status) !== "Beendet");
  const passt = (f, wo, ma, tag) => {
    if (!wo) return txt(f.status) !== "Beendet";
    const orte = [ort(f.baustelle), ort(f.zielOrt)].filter(Boolean), dort = (m) => orte.some((o) => imPlan.has(`${m}|${tag}|${o}`));
    return orte.includes(wo) || dort(ma) || (!fg.includes(f) && leuteDerFahrt(f).some(dort));
  };
  const regel = (ma, tag, { vorbei = false, baustelle = null } = {}) => {
    const da = gilt(ma, tag, vorbei), wo = ort(baustelle);
    return da.some((f) => passt(f, wo, ma, tag)) ? "fahrt" : auto.has(`${ma}|${tag}`) ? "auto" : da.length ? "pruefen" : null;
  };
  regel.zuPruefen = (ma, tag, { vorbei = false, baustelle = null } = {}) => gilt(ma, tag, vorbei).filter((f) => !passt(f, ort(baustelle), ma, tag));
  return regel;
}
