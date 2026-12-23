// C2-ANSCHLUSS-MITTEL · 23.12.2026 — une distance connue de l'app, en mots, avec son origine (source `wege`, host/innenWege1223.js). Module PUR.
// Une estimation est dite comme telle ; inconnue, la phrase nomme ce qui manque. Jamais une adresse.
const ART = Object.freeze({ anfrage: "aus der Tankanfrage", matrix: "in der App gemessen", karte: "auf der Karte gemessen", geschaetzt: "nur geschätzt, noch nicht gemessen" });
const FEHLT = Object.freeze({ start: "Adresse der Person nicht eingetragen", ziel: "Adresse der Baustelle nicht eingetragen", messung: "Entfernung noch nicht berechnet" });
const klein = (x) => String(x ?? "").trim().toLowerCase();
export const kmText = (km) => String(Math.round(km * 10) / 10).replace(".", ",");
/** « 40,3 km einfach, auf der Karte gemessen » pour ce lieu, sinon ce qui manque. `wege` : les lieux d'une personne [{ ort, km, art, fehlt }]. */
export function wegWort(wege, ort) {
  const w = (Array.isArray(wege) ? wege : []).find((y) => y && klein(y.ort) === klein(ort));
  return w && w.km != null ? `${kmText(w.km)} km einfach, ${ART[w.art]}` : (w && FEHLT[w.fehlt]) || FEHLT.messung;
}
