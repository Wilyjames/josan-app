// ============================================================
//  07.10.2026 · Wortlaut 410 ① — LA DATE DU DERNIER CHANGEMENT D'UNE SCHICHT.
//
//  CE QUE LE PROPRIÉTAIRE A DIT : « le leistungsnachweisvorbereitung doit prendre le
//  dernier etat modifier...(que ca soit modifier par le leistungsnachweis
//  manager ou par un changement dans le wochenplannung)..c est le dernier etat
//  modifier qui prime ».
//
//  « Le dernier » ne se devine pas : il se MESURE, et il ne se mesure que si
//  chaque côté porte sa date. Ce fichier ne tient que la FORME de cette date
//  côté plan : `{ am, von }`, une heure ISO et la personne qui a écrit. Il
//  n'importe rien, pour que `woche.js` (packWeek, unpackWeek) et le chemin des
//  tables le lisent sans cycle.
//
//  RIEN N'EST INVENTÉ. Une Schicht écrite avant cette clause n'a pas de date :
//  `standNormalisieren` rend alors `null`, et le lecteur dit « inconnu », il
//  ne dit jamais « le 1er janvier 1970 » ni « aujourd'hui ».
// ============================================================

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:?\d{2})?$/;

/** Une heure ISO lisible, ou `null`. */
export function amNormalisieren(x) {
  const s = typeof x === "string" ? x.trim() : "";
  if (!s || !ISO.test(s)) return null;
  const [y, m, d] = s.slice(0, 10).split("-").map(Number); const tag = new Date(Date.UTC(y, m - 1, d));   // D-3 (11.11.2026) : « 2026-02-30 » ne se reporte pas au 2 mars
  return Number.isNaN(Date.parse(s)) || tag.getUTCMonth() !== m - 1 || tag.getUTCDate() !== d ? null : s;
}

/** La date du dernier changement d'une Schicht : `{ am, von }` ou `null`.
 *  `von` vaut `null` quand personne n'est nommé, et c'est dit tel quel. */
export function standNormalisieren(roh) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  const am = amNormalisieren(roh.am);
  if (!am) return null;
  const v = typeof roh.von === "string" ? roh.von.trim() : "";
  // 06.11.2026 · hotfix Schicht a) — « une écriture du MA ne doit jamais
  // cacher sa propre Schicht ». Le tampon posé par un Mitarbeiter le dit
  // (`ma: true`) et garde la date du dernier changement du planificateur
  // (`plan`, ou null s'il n'y en a pas) : c'est elle seule que lisent la
  // visibilité et « veraltet » (`planAm`). `am` reste le dernier état (410 ①).
  if (roh.ma === true) return { am, von: v || null, ma: true, plan: amNormalisieren(roh.plan) };
  return { am, von: v || null };
}

/** La date du dernier changement fait par le PLANIFICATEUR : `am`, sauf
 *  quand le tampon vient d'un Mitarbeiter (alors `plan`, ou null). */
export function planAm(roh) {
  const st = standNormalisieren(roh);
  if (!st) return null;
  return st.ma ? st.plan : st.am;
}

/** Deux heures ISO comparées sur le temps, pas sur le texte (un « Z » et un
 *  « +02:00 » ne se trient pas comme des mots). `null` si l'une manque. */
export function amVergleich(a, b) {
  const x = amNormalisieren(a);
  const y = amNormalisieren(b);
  if (!x || !y) return null;
  return Date.parse(x) - Date.parse(y);
}
