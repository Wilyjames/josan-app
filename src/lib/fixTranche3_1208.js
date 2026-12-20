// ============================================================
//  M3 · 08.12.2026 — correctifs de la lecture complète de src/legacy/App.jsx,
//  lignes 11250 à 16950 (bus/travail/M3/AUDIT-COMPLET-1208/app-11250-16950.md).
//  Clé CLIENT read_from["app:fix_tranche3_1208"] (AUS = absente ou toute valeur
//  sauf "an") : AUS rend l'app d'avant. Fiche docs/schalter/app-fix-tranche3-1208.md.
//
//  Ce module est PUR : il ne lit pas la carte lui-même (le lecteur est passé
//  par App.jsx, `schalterAn`), et il ne calcule aucune paie — il dit seulement
//  QUELLE fiche et QUELLES lignes appartiennent à un homme.
// ============================================================
import { gleicherName } from "./format.js";
import { heuteIso, heuteMonat, isoDay, monthKey } from "./dates.js";

export const FT3_KEY = "app:fix_tranche3_1208";

/** La clé lue par le lecteur donné ; toute erreur = AUS. */
export function ft3Lesen(schalterAn) {
  try { return typeof schalterAn === "function" && schalterAn(FT3_KEY) === true; } catch { return false; }
}

const liste = (sd) => ((sd && Array.isArray(sd.mitarbeiter)) ? sd.mitarbeiter : []).filter(Boolean);

/** Les fiches qui portent ce nom (même règle que `maByName` : `gleicherName`). */
export function namensTreffer(sd, name) {
  return liste(sd).filter((m) => gleicherName(m.name, name));
}

/** Le nom est porté par deux fiches ou plus. */
export function istHomonym(sd, name) {
  return namensTreffer(sd, name).length > 1;
}

/** La fiche d'un identifiant, ou null. */
export function maVonId(sd, id) {
  if (id == null || id === "") return null;
  return liste(sd).find((m) => m.id === id) || null;
}

/** La fiche d'un nom SEULEMENT s'il est unique ; deux homonymes → null (on ne devine pas). */
export function maEindeutig(sd, name) {
  const t = namensTreffer(sd, name);
  return t.length === 1 ? t[0] : null;
}

/** BLOQUANT 2 — le bulletin et le Verlauf : la ligne `e` appartient-elle à la fiche choisie ?
 *  Nom sans homonyme : la règle d'hier, à l'identique (`gleicherName`), pour que la liste et
 *  les montants ne bougent pas. Nom porté par deux fiches : l'identifiant de la cellule seul
 *  (`e.maId === id`) ; une cellule sans identifiant ne se range chez aucun des deux. */
export function einsatzGehoert(e, { sd, name, maId }) {
  if (!e) return false;
  if (!maId || !istHomonym(sd, name)) return gleicherName(e.name, name);
  return !!e.maId && e.maId === maId;
}

/** La fiche choisie au menu : par identifiant d'abord, sinon par le nom (comme hier). */
export function gewaehlteFiche(sd, { maId, name }) {
  const m = maVonId(sd, maId);
  if (m && gleicherName(m.name, name)) return m;
  return liste(sd).find((x) => gleicherName(x.name, name)) || null;
}

/** n°5 — l'écriture de la case « abgerechnet » se pose sur la carte FRAÎCHE, avec l'intention
 *  vue à l'écran (cocher → horodatage, décocher → null). Les autres hommes du mois restent. */
export function lohnAbZusammen(frisch, { mk, id, ziel }) {
  const alle = (frisch && typeof frisch === "object") ? frisch : {};
  return { ...alle, [mk]: { ...(alle[mk] || {}), [id]: ziel } };
}

/** n°29 — « aujourd'hui » et « le mois courant » : AN = le jour de Berlin (`heuteIso`/`heuteMonat`),
 *  AUS = le jour de l'appareil, comme hier. */
export function ft3Heute(an) { return an ? heuteIso() : isoDay(new Date()); }
export function ft3Monat(an) { return an ? heuteMonat() : monthKey(new Date()); }
/** « dans n jours » (Zwilling `gueltigBis`) : AN = compté depuis le jour de Berlin ; AUS = l'expression d'hier. */
export function ft3InTagen(an, n) {
  if (!an) return isoDay(new Date(Date.now() + n * 86400000));
  const d = new Date(heuteIso() + "T12:00:00"); d.setDate(d.getDate() + n); return isoDay(d);
}
