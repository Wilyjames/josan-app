// ============================================================
//  MA-TELEFON · 23.12.2026 — ordre du Chef, 19:40 : « Les trucs informatifs doivent être en bas. »
//  Clé `ma:platz_1223` (AUS). Fiche : docs/schalter/ma-platz-1223.md. Téléphone seulement ; rien ne se perd, tout garde son bouton.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const MA_PLATZ_SCHALTER = "ma:platz_1223";
export function maPlatzAn() { try { return schalterAn(MA_PLATZ_SCHALTER) === true; } catch { return false; } }

/** Un jour passé où plus rien n'attend : l'Ist est confirmé et le Leistungsnachweis, s'il est à lui, est vérifié. */
export function tagErledigt({ vorbei, heute, zaehlt, st, ist, lnZeile, ln }) {
  return !!vorbei && !heute && !!zaehlt && st === "bestaetigt" && !!ist && ist.st === "ok" && (!lnZeile || (!!ln && ln.st === "geprueft"));
}
/** Les heures faites montrées d'abord ; le reste derrière « Alle zeigen ». */
export const STUNDEN_ZUERST = 7;
/** « Geplant », cinq lignes comme avant : la Schicht d'aujourd'hui (ou la nuit qui court encore) reste visible, seuls les jours suivants se replient. */
export function geplantTeilen(planned) { const l = planned.slice(0, 5); return { heute: l.filter((r) => r.today), danach: l.filter((r) => !r.today) }; }
