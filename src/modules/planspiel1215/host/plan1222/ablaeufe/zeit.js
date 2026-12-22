// PLANSPIEL · PLAN 1222 · ABLÄUFE — LES JOURS OUVRÉS (lundi–vendredi, hors fériés RP : la règle des Abläufe, tagesbericht/ablauf.js). PUR, sans horloge.
import { istWerktag } from "../../../../tagesbericht/ablauf.js";
import { berlinTag, berlinTagPlus } from "../../../../../lib/dates.js";

export const TAG = /^\d{4}-\d{2}-\d{2}$/;
/** Le jour de Berlin d'une date ou d'un instant ISO ; null si illisible. */
export function tagVon(v) {
  const s = v == null ? "" : String(v).trim();
  if (TAG.test(s)) return s;
  if (!/^\d{4}-\d{2}-\d{2}T/.test(s)) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : berlinTag(d);
}
/** Jours ouvrés dans ]von ; bis] — la même règle que netz_messung_werktage. Négatif si bis < von ; null au-delà de 400 jours. */
export function werktageZwischen(von, bis) {
  if (!TAG.test(String(von)) || !TAG.test(String(bis))) return null;
  if (bis < von) { const n = werktageZwischen(bis, von); return n == null ? null : 0 - n; }
  let n = 0, d = von;
  for (let i = 0; d < bis; i += 1) { if (i >= 400) return null; d = berlinTagPlus(d, 1); if (istWerktag(d)) n += 1; }
  return n;
}
