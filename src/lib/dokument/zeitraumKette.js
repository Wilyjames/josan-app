// ============================================================
//  R35 · 27.10.2026 — INHABER-ENTSCHEID : « la checklist, c'est par
//  Baustelle. Et on doit pouvoir mettre le temps, le Zeitraum de cette
//  checklist-là. »
//
//  Une Baustelle (son Akte, son A-Nummer) peut donc porter PLUSIEURS
//  Checklisten, une par Zeitraum. Ce module dit, pour la porte `nachfuehren`
//  (ablage.js) et pour l'écran, À QUELLE CHAÎNE un document appartient :
//    · un Zeitraum CHOISI ({ von, bis, art: "gewaehlt" }, jours AAAA-MM-JJ)
//      fait sa propre chaîne, nommée par ses deux jours ;
//    · tout autre Zeitraum — les jours réellement travaillés que la Checkliste
//      pose d'elle-même, celui des LNW, des Kontrollen, ou aucun — est la
//      chaîne STANDARD, exactement celle d'avant : une Checkliste ancienne
//      se lit telle qu'elle était, sans rien réécrire.
//  Deux Zeiträume qui se recouvrent ne se bloquent pas : l'écran avertit.
//
//  PUR : ni lecture, ni écriture.
// ============================================================
import { berlinTag } from "../dates.js";

export const ZEITRAUM_GEWAEHLT = "gewaehlt";
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const tagVon = (x) => {
  const s = String(x == null ? "" : x).trim();
  if (TAG.test(s)) return s;
  return s ? berlinTag(s) : null;
};

/** `{ von, bis }` (AAAA-MM-JJ) d'un Zeitraum choisi et cohérent, sinon `null`. */
export function gewaehlterZeitraum(z) {
  if (!z || typeof z !== "object" || z.art !== ZEITRAUM_GEWAEHLT) return null;
  const von = tagVon(z.von), bis = tagVon(z.bis);
  return von && bis && von <= bis ? { von, bis } : null;
}

/** Le Zeitraum choisi, sous la forme que le document range. */
export function zeitraumWaehlen(von, bis) {
  return gewaehlterZeitraum({ von, bis, art: ZEITRAUM_GEWAEHLT }) ? { von: tagVon(von), bis: tagVon(bis), art: ZEITRAUM_GEWAEHLT } : null;
}

/** Le nom de la chaîne : "" pour la chaîne standard, « von|bis » sinon. */
export function zeitraumKennung(z) {
  const g = gewaehlterZeitraum(z);
  return g ? `${g.von}|${g.bis}` : "";
}

export const zeitraumKetteGleich = (a, b) => zeitraumKennung(a) === zeitraumKennung(b);

/** Ce que la trace de la porte (Verlauf) retient d'un Zeitraum choisi. */
export function zeitraumSpur(z) {
  const g = gewaehlterZeitraum(z);
  return g ? { zeitraum: `${g.von} – ${g.bis}`, zeitraumArt: ZEITRAUM_GEWAEHLT } : {};
}

/** Les jours qu'un document couvre (choisis, ou lus de son Zeitraum), sinon `null`. */
export function zeitraumTage(z) {
  const g = gewaehlterZeitraum(z);
  if (g) return g;
  if (!z || typeof z !== "object") return null;
  const von = tagVon(z.von), bis = tagVon(z.bis) || von;
  return von && bis && von <= bis ? { von, bis } : null;
}

export const zeitraeumeUeberlappen = (a, b) => !!(a && b && a.von <= b.bis && b.von <= a.bis);
