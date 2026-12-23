// S5-LAGE · 23.12.2026 — EN HAUT DE LA LAGE, LE GRAND NOMBRE EST CELUI QUI DEMANDE UN GESTE (COORD2, à 360).
//  Hier : « 296 Fälle » en grand, « 23 mit Handlungsbedarf » en petit. Ici : « 23 offen » en grand, « 296 Fälle insgesamt » en petit.
//  Les deux nombres sont ceux de la tuile, échangés de place ; une tuile qui compte des heures, ou qui n'est pas lue, reste telle quelle. PUR.
const FAELLE = /^\d+ F(?:all|älle)$/, OFFEN = /(\d+) (?:offen|mit Handlungsbedarf|mit Handlung)(?: · )?/;
export function kachelGeste(w) {
  const m = FAELLE.test(String(w.wert)) ? OFFEN.exec(String(w.fuss)) : null; if (!m) return w;
  const rest = String(w.fuss).replace(m[0], "").trim();
  return { ...w, wert: `${m[1]} offen`, fuss: [`${w.wert} insgesamt`, rest].filter(Boolean).join(" · ") };
}
