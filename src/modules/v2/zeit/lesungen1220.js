// ============================================================
//  V2 · ZEIT · lesungen1220.js (compte 3, 20.12.2026) — concept §13.1 l. 930 et §13.2 l. 941 : le passé en DEUX lectures.
//  Voisin de zeitachse.js (R-A) qu'il n'altère pas : n'est PAS exporté par zeit/index.js (la liste d'exports d'hier reste exacte).
//  PUR : importe seulement zeitachse.js. Aucune horloge de l'appareil, rien n'est écrit.
// ============================================================
import { wissenAm, korrekturenNach } from "./zeitachse.js";

/**
 * Ce que Josan savait à `zeitpunkt` (damals) ET ce qui est connu aujourd'hui (heute), côte à côte ; les corrections reçues
 * après `zeitpunkt` à part. « Une correction tardive change le résultat du lundi sans changer ce que l'on savait lundi
 * matin » : `damalsUnveraendert` le PROUVE sur les faits donnés (ce que l'on savait ne dépend d'aucun fait reçu après).
 * Un fait reçu après `zeitpunkt` n'apparaît JAMAIS dans « damals ».
 * @returns { damals, heute, spaeter, nurHeute, geaendert, damalsUnveraendert }
 */
export function zweiLesungen(fakten = [], zeitpunkt) {
  if (!Number.isInteger(zeitpunkt)) throw new TypeError("zweiLesungen: Zeitpunkt (Minute) nötig");
  const liste = Array.isArray(fakten) ? fakten : [];
  const damals = wissenAm(liste, zeitpunkt);
  const heute = wissenAm(liste, Infinity);
  const nurDamals = wissenAm(liste.filter((f) => f.eingang <= zeitpunkt), zeitpunkt);
  const ids = new Set(damals.map((f) => f.id));
  const nurHeute = heute.filter((f) => !ids.has(f.id));
  const sig = (l) => JSON.stringify(l.map((f) => [f.id, f.wert, f.wirkung, f.eingang]));
  return { damals, heute, spaeter: korrekturenNach(liste, zeitpunkt), nurHeute,
    geaendert: sig(damals) !== sig(heute), damalsUnveraendert: sig(damals) === sig(nurDamals) };
}
