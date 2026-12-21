// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los D7 — AZK-JOURNAL : DER TAG EINER KORREKTUR VON HAND.
//  Das Journal nahm als Datum die ersten zehn Zeichen des Zeitstempels — den Tag in UTC. Eine Korrektur, die kurz
//  nach Mitternacht (Berlin) erfasst wird, stand so am VORTAG : eine Zeile des Monats November mit Datum 31.10.
//  Unter dem Schalter : der Tag in Berlin, wie überall sonst im Lohn (lib/dates.js#berlinTag).
//  Nur das angezeigte Datum der Zeile — Stunden, Saldo und Reihenfolge bleiben.
//  Schalter lohn:azk_journal_berlintag_1117 (app_config.read_from = "an") ; AUS = das Datum von heute.
// ============================================================
import { berlinTag } from "../../lib/dates.js";
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const AZK_JOURNAL_BERLINTAG_SCHALTER = "lohn:azk_journal_berlintag_1117";

/** Der Kalendertag einer AZK-Korrektur aus ihrem Zeitstempel ; "" wenn keiner lesbar ist. */
export function azkKorrekturTag(ts) {
  const roh = String(ts || "").slice(0, 10);
  if (!lohnEntscheidAn(AZK_JOURNAL_BERLINTAG_SCHALTER)) return roh;
  return berlinTag(ts) || roh;
}
