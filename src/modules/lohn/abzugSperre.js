// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN n°10 / n°11 : PAS D'EXPORT NI DE CLÔTURE
//  SANS LES RETENUES.
//
//  Le Lohn-Monat applique les retenues (`mitAbzuegen`) à partir de trois
//  lectures : les Vorschüsse (`vorQ`), les Kraftstoff-Abzüge (`az`) et, sous
//  `fuhrpark:bussgeld_abzug`, les Fuhrpark-Abzüge confirmés (`fpAbzQ`). Tant
//  qu'une lecture court — ou si elle est tombée — `|| []` la remplace par une
//  liste VIDE : le CSV, le DATEV, la Gesamt-Datei, le PDF, l'Excel et la photo
//  de clôture partaient alors sans Lohnart 2000, Auszahlung = Brutto.
//
//  Même modèle que `azkDatevSperre` (azkAuszahlungRegel.js) : `null` = rien à
//  dire ; sinon `{ art: "laedt" | "fehler", text, detail }`. Aucun montant
//  n'est calculé ici : la garde dit seulement si les entrées sont là.
// ============================================================

import { quellenText } from "../../lib/quellenText.js"; import { SATZ_OHNE_RECHT, satzOhneRecht } from "./satzUngelesen.js";

export const ABZUG_SPERRE_FEHLER = "Abzüge nicht geladen — Freigabe, Export und Abschluss gesperrt, sonst fehlten Vorschuss-, Kraftstoff- und Fuhrpark-Abzüge. Seite neu laden.";
export const ABZUG_SPERRE_LAEDT = "Abzüge werden geladen — gleich noch einmal versuchen.";

/** `abfragen` : `[{ isError, error, isLoading }]` — une entrée `null`/`undefined` (lecture éteinte) ne compte pas. */
export function abzugSperreVon(abfragen = []) {
  const qs = (abfragen || []).filter(Boolean);
  const fehler = qs.find((q) => q.isError);
  if (fehler) {
    const m = fehler.error && fehler.error.message ? String(fehler.error.message) : "";
    return { art: "fehler", text: ABZUG_SPERRE_FEHLER, detail: m };
  }
  if (qs.some((q) => q.isLoading)) return { art: "laedt", text: ABZUG_SPERRE_LAEDT };
  return null;
}

// ============================================================
//  P7-LOHN · 23.12.2026 — UNE LECTURE TOMBÉE N'EST PAS « RIEN À RETENIR ».
//  `sGet` ne lève pas : sur un 500, un délai ou un 401, il rend le miroir ou le repli `[]`. `isError` restait donc
//  faux, et l'export comme la clôture partaient sans la retenue. Le registre des lectures tombées
//  (lib/leseFehler.js) le sait : l'écran le lit (`useLeseFehler(LOHN_QUELLEN)`) et le donne ici.
//  Aucun montant n'est calculé : la garde dit seulement si les sources du mois ont été lues.
// ============================================================
/** Les sources dont l'argent du mois dépend : retenues, absences payées, Sonderfälle, compte AZK. */
export const LOHN_QUELLEN = Object.freeze(["state:sonstige_antraege", "state:fuelreq", "state:lohnabzug_fuhrpark", "state:lohnpfaendung",
  "state:antraege", "state:lohnsonderfall", "state:lohneinstellungen", "state:azkeinstellungen", "state:azkkorrektur", "state:nachweis",
  "app:stammdaten", "state:lohnsaetze", "state:conf", "state:conf2"]);   // A5 (23.12) : les taux et les Bestätigungen portent aussi le montant
export const GRUNDLAGE_SPERRE_FEHLER = "Lohn-Grundlagen nicht geladen — Freigabe, Export, Abzug und Abschluss gesperrt, sonst wären Beträge falsch. Seite neu laden.";
/** 24.12 : la phrase dit QUELLE lecture est tombée, avec le nom que le bandeau « Quelle fehlt » lui donne déjà. */
export const grundlageFehlerText = (schluessel = []) => { const l = (schluessel || []).filter(Boolean); return l.length ? `Nicht gelesen: ${quellenText(l)}. ${GRUNDLAGE_SPERRE_FEHLER.replace(" Seite neu laden.", "")}` : GRUNDLAGE_SPERRE_FEHLER; };
export const GRUNDLAGE_SPERRE_LAEDT = "Lohn-Grundlagen werden geladen — gleich noch einmal versuchen.";

/** A5 (23.12, signalé par MA-3) : une semaine du mois non lue manque dans `einsaetze` ; le mois se lisait 0,00 €, « Keine Auffälligkeiten ». */
export const planSperreText = (kw = "") => `Der Wochenplan dieses Monats ist nicht vollständig geladen${kw ? `: ${kw} fehlt` : ""} — Export, Freigabe und Abschluss gesperrt, sonst fehlten Stunden. Seite neu laden; bleibt es so, den Administrator fragen.`;
/** Une semaine d'un mois d'AVANT : elle peut être abîmée pour toujours. Elle ne ferme donc rien ; elle se dit, et chaque geste d'argent pose une question (planTor.js). */
export const planFrueherText = (kw = "") => `Eine frühere Woche im Wochenplan ist nicht geladen${kw ? `: ${kw}` : ""}. AZK-Geld und Ausgleich dieses Monats können falsch sein. Vor Export, Freigabe und Abschluss kommt eine Rückfrage.`;

/** La première raison de ne pas sortir ni fermer le mois, ou `null`. `abzug` : `abzugSperreVon(…)` ;
 *  `leseFehler` : `leseFehlerFuer(LOHN_QUELLEN)` ; `gefallen` : toutes les clés tombées, pour les nommer toutes ; `azk` : `azkDatevSperre(…)` (le Brutto porte l'AZK-Geld partout, pas au seul DATEV). */
export function lohnSperreVon({ abzug = null, leseFehler = null, azk = null, laedt = false, gefallen = null, planFehlt = false, planKw = "" } = {}) {
  if (planFehlt) return { art: "fehler", text: planSperreText(planKw), detail: "" };
  if (abzug && abzug.art === "fehler") return abzug;
  if (leseFehler) return leseFehler.key === "state:lohnsaetze" && satzOhneRecht() && !(gefallen || []).some((k) => k !== "state:lohnsaetze") ? { art: "fehler", text: SATZ_OHNE_RECHT, detail: "", benannt: true } : { art: "fehler", text: grundlageFehlerText(gefallen && gefallen.length ? gefallen : [leseFehler.key]), detail: leseFehler.key || "", benannt: true };
  if (azk && azk.art === "fehler") return { art: "fehler", text: GRUNDLAGE_SPERRE_FEHLER, detail: azk.detail || "" };
  if (abzug) return abzug;
  return azk || laedt ? { art: "laedt", text: GRUNDLAGE_SPERRE_LAEDT } : null;
}

/** Ce qui reste dû sur un Vorschuss (une coupe partielle en a déjà pris une part). */
export const offenerRest = (a) => (a && a.stand && a.stand.rest != null ? +a.stand.rest || 0 : +(a && a.betrag) || 0);
