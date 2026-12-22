// PLAN 1222 · HAND — l'objet derrière le point choisi. `k.wahlObjekt` (donné par la scène) d'abord ; sinon l'id « art:id » ou « prof.<key> ».
//  Un objet dont l'app a besoin de plus (Schicht : semaine, Kasten, jour, ligne) n'a de gestes que si ces champs sont là.
import { handFenster } from "./fenster.js";
import { txt } from "./form.js";

const DIREKT = new Set(["fahrzeug", "unterkunft", "material", "projekt", "antrag", "nachtrag"]);
export function objektVon(k, fenster = handFenster) {
  const x = k && k.wahlObjekt;
  if (x && typeof x === "object" && (x.typ || x.art)) return x;
  const w = txt(k && k.wahl);
  if (/^prof\./.test(w)) return { typ: "profil", id: w.slice(5) };
  const m = /^([a-z]+):(.+)$/.exec(w);
  if (!m) return null;
  if (m[1] === "person") { const ma = (((fenster() || {}).stammdaten || {}).mitarbeiter || []).find((y) => y && y.id === m[2]); return ma ? { typ: "person", id: ma.id, name: ma.name } : null; }
  return DIREKT.has(m[1]) ? { typ: m[1], id: m[2] } : null;
}
