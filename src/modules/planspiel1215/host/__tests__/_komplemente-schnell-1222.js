// C2-VITESSE 1222 (perf:planspiel_schnell_1222) — LISTE FERMÉE des fragments posés dans host/appDaten.jsx : [aujourd'hui, avant].
// Chacun est trouvé EXACTEMENT 1 fois ; ramenés, le fichier est celui d'avant, à l'octet. Les gardes qui figent appDaten.jsx la prennent ici.
export const SCHNELL_1222 = Object.freeze([
  ["import { tor, torDirekt, quellenHaltenAnlegen", "import { tor, quellenHaltenAnlegen"],
  [' import { schnellAn, vorabStarten, vorabNehmen } from "./schnell1222.js"; import { readFromKarte } from "../../../lib/schalterKarte.js";', ""],
  [' const vorab = schnellAn() && !(laden && (laden.voll || laden.filPorten)) ? vorabStarten(vorabLesungen(app, profil)) : null;', ""],
  ['tor("autopilot_stufen_lesen", {}, (n, a) => vorabNehmen(vorab, "autopilot", () => torDirekt(n, a)))', 'tor("autopilot_stufen_lesen", {})'],
  ['() => vorabNehmen(vorab, "einstellenStamm", lesbarStammLesen)', "lesbarStammLesen"],   // C2-PLAN-QUELLEN P3 : la lecture est tenue (stammHalten), le lecteur est passé
  ['await vorabNehmen(vorab, "fil", () => seitLesen(app, profil))', "await seitLesen(app, profil)"],
  ['() => vorabNehmen(vorab, "baustellenNamen", baustellenNamenLesen)', "baustellenNamenLesen"],
  ['() => vorabNehmen(vorab, "innenStamm", innenStammdatenLesen)', "innenStammdatenLesen"],
]);
/** La fonction neuve vorabLesungen, entière (sa note comprise). */
const NEU = /\/\*\* C2-VITESSE 1222 \(perf:planspiel_schnell_1222\)[^\n]*\nfunction vorabLesungen\(app, profil\) \{\n[\s\S]*?\n\}\n\n/;
/** appDaten.jsx d'avant ce lot. Un fragment absent ou double : une erreur, jamais un silence. */
export function ohneSchnell1222(quelle) {
  if (quelle.split("function vorabLesungen(").length !== 2 || !NEU.test(quelle)) throw new Error("vorabLesungen : pas trouvée une fois");
  return SCHNELL_1222.reduce((x, [a, b]) => { const t = x.split(a); if (t.length !== 2) throw new Error(`fragment trouvé ${t.length - 1} fois : ${a}`); return t.join(b); }, quelle.replace(NEU, ""));
}
