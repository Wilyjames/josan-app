// ZWILLING NEU — wann zuletzt etwas gelöst wurde (A6, 26.12.2026). Die Liste der geprüften Sachen (lib/zwilling/loesen/geprueft.js) sagt es mit ihrer Uhrzeit ;
// verschwindet eine Sache daraus (zurückgenommen, wieder offen), zählt der Augenblick, in dem wir es sehen.
import { geprueftAbonnieren, geprueftListe } from "../../../lib/zwilling/loesen/geprueft-speicher.js";

const alsMap = (l) => new Map((Array.isArray(l) ? l : []).filter((e) => e && e.id).map((e) => [e.id, Date.parse(e.am) || 0]));
/** PUR. @param anfang die Liste beim Öffnen ; @returns (liste) => ms : ab wann eine ältere Rechnung nicht mehr stimmt ; 0 : nichts Neues */
export function geloestSeit(anfang) {
  let alt = alsMap(anfang);
  return (liste, jetzt = Date.now()) => { const neu = alsMap(liste), weg = [...alt.keys()].some((id) => !neu.has(id)), ms = [...neu].filter(([id, am]) => alt.get(id) !== am).map(([, am]) => Math.min(am, jetzt)); alt = neu; return weg ? jetzt : Math.max(0, ...ms); };
}
/** Ruft, sobald seit jetzt etwas gelöst (oder zurückgenommen) wurde ; was der Server von früher nachreicht, weckt niemanden. → Ende */
export function geloestHoeren(f, { abonnieren = geprueftAbonnieren, liste = geprueftListe, jetzt = Date.now } = {}) {
  const von = jetzt(), seit = geloestSeit(liste()); return abonnieren(() => { if (seit(liste(), jetzt()) >= von) f(); });
}
