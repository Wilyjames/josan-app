// ============================================================
//  V2 · ANSCHLUSS · maxAlter.js (C2-BESOINS, compte 2 → compte 1 ; concept 13.3) — la durée de validité de chaque source,
//  passée à `quellenZeit` par QuellenBand.jsx. Clé concept:v2_maxalter_1219, livrée AUS : `maxAlterFuer()` rend `{}`,
//  exactement ce que QuellenBand passait (aucun « veraltet », texte « Gültigkeitsdauer … nicht festgelegt » inchangé).
//  La table est GÉNÉRÉE (node scripts/c2-maxalter/maxalter.mjs → docs/v2-1216/quellen/maxalter.gen.json, F6) : lue, jamais
//  recopiée. Fiche : docs/schalter/concept-v2-maxalter-1219.md. Rien n'est écrit ni envoyé ; aucune paie.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import TABELLE from "../../../../docs/v2-1216/quellen/maxalter.gen.json";

export const V2_MAXALTER_SCHALTER = "concept:v2_maxalter_1219";
export const v2MaxAlterAn = () => { try { return schalterAn(V2_MAXALTER_SCHALTER) === true; } catch { return false; } };

const LEER = Object.freeze({});
/** Les minutes par source (noms du registre anschluss/quellen.js), entiers seulement. */
export const MAX_ALTER = Object.freeze(Object.fromEntries(Object.entries((TABELLE && TABELLE.maxAlter) || {}).filter(([, m]) => Number.isInteger(m) && m > 0)));

/** Clé AN → la table ; AUS, absente, illisible → `{}` (= aujourd'hui). */
export function maxAlterFuer({ an = v2MaxAlterAn } = {}) {
  try { return an() ? MAX_ALTER : LEER; } catch { return LEER; }
}
