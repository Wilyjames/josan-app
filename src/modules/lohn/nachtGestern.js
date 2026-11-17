// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los C5 — DIE NACHTSCHICHT VON GESTERN, DIE NOCH LÄUFT, ZÄHLT NOCH NICHT.
//  `zaehltMit` (logic.js, Audit 10.11 Lohn m6) : « gezählt wird erst, wenn die Schicht vorbei ist » — aber die Garde
//  prüfte nur die Schichten mit dem Datum `bisTag`. Eine gestern 22:00 begonnene Schicht, die um 02:00 noch läuft,
//  zählte die Paie schon ; die MA-Sicht (maStundenZeitraum.js#istGeleistet) hält sie für « geplant ».
//  Schalter lohn:nachtschicht_gestern_1117 (app_config.read_from = "an") ; AUS = nur der Tag `bisTag`, wie heute.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const NACHT_GESTERN_SCHALTER = "lohn:nachtschicht_gestern_1117";

/** Ist `tag` (ISO) der Tag `bisTag` — oder, unter dem Schalter, sein Vortag ? */
export function tagImEndeFenster(tag, bisTag) {
  if (!tag || !bisTag) return false;
  if (tag === bisTag) return true;
  if (!lohnEntscheidAn(NACHT_GESTERN_SCHALTER)) return false;
  const d = new Date(String(bisTag).slice(0, 10) + "T12:00:00");
  if (isNaN(d)) return false;
  d.setDate(d.getDate() - 1);
  return tag === `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
