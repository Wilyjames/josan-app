// ============================================================
//  A6-LEITUNG · 23.12.2026 — LES POINTS OUVERTS D'UN MOIS, NOMMÉS. PUR.
//  La clôture compte (`abschlussPruefung`) ; ici, les MÊMES Schichten avec leur nom et leur jour. Le nombre de l'écran est la
//  longueur de ces listes : le Prüfassistent, Josan et le Monatsabschluss ne peuvent plus dire deux choses du même mois.
//  Une source absente rend `null` (« nicht gelesen »), jamais une liste vide. Aucun montant n'entre ici.
// ============================================================
import { clean } from "../../lib/format.js";
import { monthKey, isoDay, berlinTag } from "../../lib/dates.js";
import { niemandVorOrt } from "../../lib/woche.js";
import { istUnentschieden, istStand } from "../zeitbefund/logic.js";
import { nichtBestaetigt } from "./logic.js";
import { schichtVorbei } from "../planenSmart/gemeinsam/bitte.js";

/** Une Schicht ouverte : qui, quand, où, et de quoi ouvrir sa case du plan. */
const schichtVon = (e, extra = {}) => ({ id: e.id, maId: clean(e.maId), name: clean(e.name), datum: e.date ? isoDay(e.date) : "", baustelle: clean(e.baustelle) || clean(e.kunde), kunde: clean(e.kunde), weekTag: e.weekTag || null, block: e.block ?? null, tag: e.tag ?? null, ...extra });
const nachTag = (a, b) => a.datum.localeCompare(b.datum) || a.name.localeCompare(b.name);
const imMonat = (einsaetze, monat) => (einsaetze || []).filter((e) => e && e.date && monthKey(e.date) === monat);

/** « Alle Stunden bestätigt » : le point de la clôture. `abgelehnt` : la personne a déjà répondu non, on ne lui redemande pas. */
export function unbestaetigteImMonat({ einsaetze = [], statusMap = null, monat }) {
  if (!statusMap) return null;
  return nichtBestaetigt(imMonat(einsaetze, monat).filter((e) => e.wirk && (e.wirk.zaehlt || e.unbestaetigt)), statusMap)
    .map((e) => { const st = statusMap.get(e.id); return schichtVon(e, { abgelehnt: (st && (st.st || st)) === "abgelehnt" }); }).sort(nachTag);
}
/** « Ist-Zeiten entschieden » : gemeldet, aber nicht entschieden. */
export function istOffenImMonat({ einsaetze = [], ist = null, monat }) {
  if (!ist || typeof ist !== "object") return null;
  return imMonat(einsaetze, monat).filter((e) => ist[e.id] && istUnentschieden({ ist: ist[e.id], plan: { von: e.von, bis: e.bis } }))
    .map((e) => schichtVon(e, { von: clean(ist[e.id].von), bis: clean(ist[e.id].bis) })).sort(nachTag);
}
/** Beendet, à l'heure de Berlin ; sans heure lisible, dès le lendemain. Une nuit qui court encore ne doit rien. */
export const schichtBeendet = (datum, von, bis, jetztMs) => { const v = schichtVorbei(datum, von, bis, jetztMs); return v === null ? datum < berlinTag(new Date(jetztMs)) : v; };
/** Fehlende Ist-Zeiten des beendeten Schichten : la règle de Josan (`istStand`). Qui était absent ne doit pas d'heures. */
export function istFehltImMonat({ einsaetze = [], befund = null, monat, jetztMs }) {
  if (!befund || !befund.magazine || !befund.magazine.ist) return null;
  return imMonat(einsaetze, monat).filter((e) => schichtBeendet(isoDay(e.date), e.von, e.bis, jetztMs) && !niemandVorOrt(e.status) && istStand(befund.fuerEinsatz(e)) === "fehlt").map((e) => schichtVon(e)).sort(nachTag);
}

const MIT_ZAHL = {
  bestaetigt: ["Schicht ist nicht bestätigt", "Schichten sind nicht bestätigt"], ist: ["Ist-Zeit ist nicht entschieden", "Ist-Zeiten sind nicht entschieden"], ln: ["Leistungsnachweis fehlt oder ist nicht angenommen", "Leistungsnachweise fehlen oder sind nicht angenommen"],
  belege: ["Tankbeleg fehlt", "Tankbelege fehlen"], klaerung: ["Lohn-Klärung ist offen", "Lohn-Klärungen sind offen"], konstat: ["Schicht ist ohne Feststellung der Durchführung", "Schichten sind ohne Feststellung der Durchführung"],
};
/** Le mot d'un point ouvert, avec son nombre : « 24 Schichten sind nicht bestätigt ». Une phrase, la même chez Josan et au Lohn-Monat. */
export const punktText = (p) => (MIT_ZAHL[p.id] ? `${p.offen} ${MIT_ZAHL[p.id][p.offen === 1 ? 0 : 1]}` : `${clean(p.label)}: ${p.offen} offen`);
/** Où un point se règle. Sans `view` : sur l'écran Lohn-Monat même. */
export const PUNKT_ZIEL = Object.freeze({ bestaetigt: { view: "unbest" }, ist: { view: "cockpit" }, belege: { view: "fuel" }, ln: { view: "ln" }, kosten: { view: "statzuord" }, konstat: { view: "durchfuehrung" }, klaerung: { lohnSeg: "klaerung" } });

/** Les trois listes d'un mois, d'un coup : { bestaetigung, istOffen, istFehlt }, chacune `null` quand sa source n'est pas lue. */
export const offenImMonat = ({ einsaetze, monat, statusMap = null, ist = null, befund = null, jetztMs }) => ({
  bestaetigung: unbestaetigteImMonat({ einsaetze, statusMap, monat }), istOffen: istOffenImMonat({ einsaetze, ist, monat }), istFehlt: istFehltImMonat({ einsaetze, befund, monat, jetztMs }) });
