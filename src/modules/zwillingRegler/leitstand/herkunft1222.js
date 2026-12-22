// V2 · §4.2 [T11] (clé concept:v2_parcours_1222) — la trace des maillons regardés. PUR.

/** La trace (deux derniers maillons, le plus récent d'abord) après l'ouverture de `nr` dans `zeitraum`. Le même objet si rien ne change. */
export function spurMit(spur, nr, zeitraum) {
  if (!nr || (spur[0] && spur[0].nr === nr && spur[0].zeitraum === zeitraum)) return spur;
  return [{ nr, zeitraum }, ...spur.filter((x) => x.nr !== nr || x.zeitraum !== zeitraum)].slice(0, 2);
}
/** Où revenir : maillon ouvert → celui d'avant ; refermé → celui qu'on vient de quitter. */
export const herkunftZiel = (spur, offen) => (offen ? spur[1] : spur[0]) || null;
