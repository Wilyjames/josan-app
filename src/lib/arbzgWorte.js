// 23.12.2026 · A1 — UN REFUS ArbZG EN MOTS SIMPLES. L'écran montrait les noms des règles (« Tag 4: tag_plafond, ruhe »).
// Feuille sans import : la porte (arbzgSchreiben.js), la cellule (arbzgZelle.js) et le dépôt du plan (planung.js) disent la même phrase.
const WORT = Object.freeze({ tag_plafond: "mehr als 10 Stunden am Tag", tag_regel: "mehr als 8 Stunden am Tag ohne Ausgleich", ruhe: "weniger als 11 Stunden Ruhe", nacht: "zu viel Nachtarbeit" });
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const worte = (regeln) => regeln.map((r) => WORT[r] || r).join(", ");

/** Une personne, une fois ; ses jours derrière : « Vorname Name: Do mehr als 10 Stunden am Tag; Fr weniger als 11 Stunden Ruhe ». */
export function arbzgVerstossText(verstoesse) {
  const je = new Map(); for (const v of verstoesse) je.set(v.name, [...(je.get(v.name) || []), `${TAGE[v.tag] || `Tag ${v.tag + 1}`} ${worte(v.regeln)}`]);
  return [...je].map(([name, tage]) => `${name}: ${tage.join("; ")}`).join(" · ");
}

/** La phrase du serveur « ArbZG: Speichern verweigert (2026-12-24, tag_plafond, ruhe) » en mots simples ; null si ce n'est pas elle. */
export function arbzgServerText(meldung) {
  const m = /ArbZG: Speichern verweigert \((\d{4})-(\d\d)-(\d\d), ([a-z_, ]+)\)/.exec(String(meldung || ""));
  return m ? `ArbZG: Speichern verweigert — ${m[3]}.${m[2]}.${m[1]}: ${worte(m[4].split(", "))}` : null;
}
