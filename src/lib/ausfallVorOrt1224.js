// ============================================================
//  24.12.2026 · clé AUS `lohn:ausfall_vor_ort_1224` (fiche docs/schalter/lohn-ausfall-vor-ort-1224.md)
//  Décision du Chef (24.12., 20:12) : un Ausfall payé ne donne pas de VMA à qui n'est pas allé sur la Baustelle ; qui était
//  déjà sur place reçoit le VMA selon ses heures d'absence réelles, comme un jour normal. Le plan pose la question à la
//  saisie de l'Ausfall ; la réponse est une marque du jour (`marken.ausfallOrt`), par personne, liée au `sid` de la Schicht
//  (une copie de semaine ne l'emporte pas). SANS réponse, rien ne change : un mois clos, où l'on ne peut plus répondre,
//  garde donc son montant. AUS : la liste telle quelle.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { clean, namensSchluessel } from "./format.js";
import { netMinutes } from "./lohn.js";
import { markenVon } from "./tagMarken.js";

export const AUSFALL_ORT_SCHALTER = "lohn:ausfall_vor_ort_1224";
export const ausfallOrtAn = () => { try { return schalterAn(AUSFALL_ORT_SCHALTER) === true; } catch { return false; } };

const SPANNE = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;
/** La personne dans la réponse : sa fiche, sinon son nom. */
export const ortPerson = ({ maId, name } = {}) => clean(maId) || (clean(name) ? "n:" + namensSchluessel(name) : "");
export const istAusfallBezahltStatus = (s) => clean(s).toLowerCase().replace(/\s+/g, " ") === "ausfallschicht bezahlt";

/** La réponse gardée pour ce jour, `{}` si aucune ou si elle appartient à une autre Schicht. */
export function ortAntworten(D) {
  const o = markenVon(D).ausfallOrt;
  return o && o.sid === clean(D && D.sid) ? o.je : {};
}
/** Les minutes qui comptent pour le VMA : 0 (nicht vor Ort) ou l'absence moins la pause, comme un jour normal. */
export function ortMinuten(antwort, datum) {
  if (!SPANNE.test(antwort || "")) return 0;
  const [von, bis] = antwort.split("-"); return +netMinutes(von, bis, datum) || 0;
}
/** Chaque Einsatz d'un Ausfall payé porte la réponse : `{ st: "offen" | "nein" | "ja", von, bis, min }`. */
export function mitAusfallOrt(liste, week, datumVon) {
  if (!ausfallOrtAn() || !week || !Array.isArray(liste)) return liste;
  const gezaehlt = new Set();
  for (const e of liste) {
    if (!e || !e.wirk || !e.wirk.lohn || !istAusfallBezahltStatus(e.status)) continue;
    const D = ((week.blocks || [])[e.block] || { days: [] }).days[e.tag], k = ortPerson(e), a = ortAntworten(D)[k];
    if (!a) { e.ausfallOrt = { st: "offen" }; continue; }
    const ort = `${e.block}|${e.tag}|${k}`, [von = "", bis = ""] = a === "nein" ? [] : a.split("-");
    e.ausfallOrt = { st: a === "nein" ? "nein" : "ja", von, bis, min: gezaehlt.has(ort) ? 0 : ortMinuten(a, datumVon(e)) };   // deux lignes de la même personne : une seule absence
    gezaehlt.add(ort);
  }
  return liste;
}
/** Les minutes du jour pour le VMA : la réponse si elle existe, sinon les heures payées comme jusqu'ici. */
export const vmaMinVon = (e, netMin) => (e && e.ausfallOrt && e.ausfallOrt.st !== "offen" ? e.ausfallOrt.min : +netMin || 0);
