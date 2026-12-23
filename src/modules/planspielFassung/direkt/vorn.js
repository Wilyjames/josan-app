// PLANSPIEL-FASSUNG, DIRECT : ce que la carte montre d'abord se calcule d'abord (C2-VITESSE-SERVEUR, 23.12.2026).
//  `ordnen` (lauf.js) suit l'ordre de la liste qu'on lui donne, besoins d'abord : il suffit de mettre en tête les Teile utiles.
//  Usage : laufen(K, vorn(teile), { melde }) ; `ersterStand(teile)` = les noms à attendre avant de montrer la carte.
import { ordnen } from "./lauf.js"
/** Ce que la carte montre sans ouvrir une maison : les noms LIVRÉS, pas les noms des fichiers (chaque fenêtre nomme son Teil). */
export const VORN = Object.freeze(["Q", "AS", "GRAPH", "STUNDE", "kurz", "EIN"])
/** Ce que la page montre en deuxième (les noms LIVRÉS) : réglages essayés, scènes, moteurs, coûts, bilans des semaines passées. La ville, les cas, les Schichten et les
 *  confirmations n'y sont pas. Leur dernière valeur reste à l'écran avec son heure, nommée « wird noch gelesen ». */
export const SPAET = Object.freeze(["SZERG", "RKAT", "PULT", "EWIRK", "WIRT", "KOSTENWELT", "ZIELERG", "MOTL", "MOTLES", "WERTE", "PM", "AUTO", "NETZV", "VERGANGEN", "FAKTDATEN", "ZAHLEN", "MACH", "ZIEL", "ROH", "ABLAEUFE", "SIGNALE", "Z_betr", "Z_kom"])
/** Celles-ci désignent les choses par leur rang dans D1 : elles vont avec la ville, même faites d'une valeur d'avant ; sinon elles montreraient la mauvaise chose. */
const MIT_RANG = new Set(["D1", "KENN"])
/** Les noms des Teile du deuxième temps : ceux de la liste, et ceux qui ne peuvent rien faire sans eux. */
export function spaeteTeile(teile, spaet = SPAET) {
  const { folge, von } = ordnen(teile), namen = new Set(folge.filter((t) => (t.liefert || []).some((w) => spaet.includes(w))).map((t) => t.name))
  for (const t of folge) if (!(t.braucht || []).some((b) => MIT_RANG.has(b)) && (t.braucht || []).some((b) => von.get(b) && namen.has(von.get(b).name))) namen.add(t.name)
  return namen
}
export function vorn(teile, zuerst = VORN) {
  const rang = (t) => { const r = zuerst.findIndex((w) => (t.liefert || []).includes(w)); return r < 0 ? zuerst.length : r }
  return teile.map((t, i) => [rang(t), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2])
}
/** Les noms des Teile du premier état, leurs besoins compris. Un nom que personne ne livre encore est ignoré. */
export function ersterStand(teile, zuerst = VORN) {
  const { von } = ordnen(teile), namen = new Set()
  const geh = (w) => { const t = von.get(w); if (!t || namen.has(t.name)) return; namen.add(t.name); for (const b of t.braucht || []) geh(b) }
  for (const w of zuerst) geh(w)
  return namen
}
