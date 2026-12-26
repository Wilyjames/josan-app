// ============================================================
//  SMART v2 · LOT J, PARTIE 1 · 07.10.2026 — LA VORSCHAU DU LOHN.
//  (Concept V2 §3, ligne Vorschau : « mois à clore » ; §13 J ; clause 385.)
//
//  Une SOURCE de la file unique : à partir du 25, le mois en cours qui ne
//  pourra pas être clos si rien ne bouge. La porte de la clôture
//  (`abschlussPruefung`, modules/abschluss) est seule juge de ce qui bloque :
//  ce fichier ne recompte rien, il lit ses points ouverts.
//
//  UN FAIT PAR MOIS, et pas un par point : les points eux-mêmes ont déjà
//  leurs règles dans la file (Schichten non confirmées, Belege, LN…). Celle-ci
//  pose une autre question, celle de l'ÉCHÉANCE : « le mois se fermera-t-il ? ».
//  Les points qui bloquent voyagent dans `betroffen`, nommés et comptés.
//
//  TROIS ÉTATS : avant le 25, ou un mois déjà clos → liste vide (mesuré, rien
//  à dire) ; pas de Prüfung lue → `null` ; sinon le fait.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

/** Le jour du mois à partir duquel la clôture se regarde. */
import { LOHN_ABSCHLUSS_AB_TAG } from "./abschlussTag.js"; export { LOHN_ABSCHLUSS_AB_TAG };

/**
 *  @param monat       « JJJJ-MM », le mois en cours
 *  @param pruefung    la sortie d'`abschlussPruefung` pour ce mois, ou `null`
 *  @param geschlossen le mois est-il déjà clos (registre de la clôture)
 *  @param jetzt       l'instant
 *  @returns {Array|null}
 */
export function monatAbschlussQuelle({ monat = "", pruefung = null, geschlossen = false, jetzt = null } = {}) {
  const now = jetzt instanceof Date && !isNaN(jetzt) ? jetzt : new Date();
  const m = txt(monat);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) return null;
  const imMonat = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}` === m;
  if (geschlossen === true) return [];
  if (!imMonat || now.getDate() < LOHN_ABSCHLUSS_AB_TAG) return [];
  if (!pruefung || !Array.isArray(pruefung.punkte)) return null;
  const offen = pruefung.punkte.filter((p) => p && (+p.offen || 0) > 0);
  if (!offen.length) return [];
  return [{
    id: `monat|${m}`, name: m, stand: "offen",
    betroffen: offen.map((p) => ({ id: txt(p.id), label: txt(p.label), anzahl: +p.offen || 0 })),
  }];
}
