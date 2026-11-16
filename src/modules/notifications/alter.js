// ============================================================
//  QCM 30.10.2026 · E3 — ALTE GLOCKEN.
//
//  INHABER-ENTSCHEID E3, Wortlaut der gewählten Antwort:
//    « Archiver les infos après 30 jours,
//      faire remonter les alertes critiques après 7 jours »
//
//  WAS ES VORHER GAB, UND WAS NICHT. Die Glocke kannte das ALTER eines
//  Eintrags nur, um es hinzuschreiben (`relZeit`, logic.js:470) und um eine
//  Periode zu filtern (`filterePeriode`, logic.js:426 — die Fensterwahl des
//  Lesers, Tag/Woche/Monat). Ein Hausputz nach Alter gab es NICHT: `kuerzen`
//  (repository.js:1016) ist eine Speichergrenze, kein Archiv — sie rührt erst
//  bei 2000 Einträgen und nur an BEHANDELTEN, und `aufraeumen.js` fragt nach
//  dem SACHVERHALT („ist das Problem gelöst?"), nie nach dem Datum. Eine
//  Info vom Vorsommer stand also bis zur Speichergrenze zwischen den Infos
//  von heute, und eine kritische Glocke, die seit Wochen auf ihre Quittung
//  wartete, rutschte mit jedem neuen Tag weiter nach unten — genau der Fall,
//  den der Entscheid beide Male nennt.
//
//  ZWEI SÄTZE, ZWEI REGELN, UND BEIDE LASSEN DIE SACHE STEHEN:
//
//  ① „Archiver les infos après 30 jours" — nur `info`, und nur in der
//     ANSICHT. Die Glocke bekommt einen dritten Abschnitt „Archiv"; der
//     Eintrag bleibt im Speicher, mit seinem Datum, seiner Lesemarke und
//     seinem Rückweg. Gelöscht wird nichts: eine Info ist nach §5 nie offen
//     (`istOffen` → false), aber sie kann noch gebraucht werden, und der
//     Entscheid sagt „archivieren", nicht „löschen". Was der Zähler der
//     Glocke verspricht, bleibt deshalb auch sichtbar — im Archiv-Abschnitt,
//     benannt und aufklappbar (Regel Q32, logic.js:462: das Fenster darf nicht
//     verstecken, was das Abzeichen zählt).
//
//  ② „faire remonter les alertes critiques après 7 jours" — eine KRITISCHE
//     Glocke, die nach sieben Tagen noch ohne Quittung ist (`bestaetigt_am`
//     fehlt, §5), steht ab sofort GANZ OBEN in „Zu erledigen", vor der
//     Fristsortierung, und sagt am Eintrag, wie lange sie schon wartet. Das
//     ist „remonter" wörtlich: sie kommt wieder hoch. Es wird dafür KEINE
//     zweite Glocke verschickt und kein Empfänger gewechselt — wer eine
//     Eskalation an eine andere Stelle will, entscheidet das als eigene
//     Frage; eine erfundene Weiterleitung wäre eine Adresse, die niemand
//     gewählt hat.
//
//  DIE SCHWELLEN STEHEN EINMAL, hier, und werden nirgends nachgerechnet.
//  Zwei Kopien einer Zahl laufen auseinander, und die Bank liest genau diese.
// ============================================================
import { prioNorm } from "./logic.js";
import { gruppiere } from "./logic.js";

export const TAG_MS = 86400000;
/** E3 ① — Infos wandern nach dreißig Tagen ins Archiv. */
export const INFO_ARCHIV_TAGE = 30;
/** E3 ② — kritische Glocken ohne Quittung kommen nach sieben Tagen hoch. */
export const KRITISCH_HOCH_TAGE = 7;

/** Das Alter in Tagen (Bruchteile inbegriffen), oder `null`:
 *  ohne Datum oder mit unlesbarem Datum wird NICHT geurteilt — dieselbe
 *  Vorsicht wie `filterePeriode` („sans date : jamais masquée"). */
export function glockeAlterTage(n, now = new Date()) {
  const roh = n && n.created_at;
  if (!roh) return null;
  const d = new Date(roh);
  if (isNaN(d)) return null;
  const t = now instanceof Date ? now : new Date(now);
  return (t - d) / TAG_MS;
}

/** E3 ① — eine Info, die dreißig Tage hinter sich hat. */
export function istArchivreif(n, now = new Date()) {
  if (!n || prioNorm(n.prioritaet) !== "info") return false;
  //  AUDIT-2 N1 (07.11) : une Info NON LUE de plus de 30 jours comptait au
  //  badge (`zaehleUngelesen`) et se rangeait sous l'Archiv REPLIÉ : « 1 » sur
  //  la cloche, aucune ligne dans le panneau (défaut Q32 revenu par E3).
  //  N'archive que ce qui a été lu.
  if (!n.gelesen_am) return false;
  const tage = glockeAlterTage(n, now);
  return tage != null && tage >= INFO_ARCHIV_TAGE;
}

/** E3 ② — eine kritische Glocke, die seit sieben Tagen auf ihre Quittung
 *  wartet. Quittiert (`bestaetigt_am`) ist sie nicht mehr offen, und was
 *  nicht offen ist, kommt nicht hoch. */
export function istHochzuholen(n, now = new Date()) {
  if (!n || prioNorm(n.prioritaet) !== "kritisch" || n.bestaetigt_am) return false;
  const tage = glockeAlterTage(n, now);
  return tage != null && tage >= KRITISCH_HOCH_TAGE;
}

/** Der Satz am Eintrag, der sagt, wie lange er schon wartet. */
export function hochHinweis(n, now = new Date()) {
  const tage = glockeAlterTage(n, now);
  if (tage == null) return null;
  return `Seit ${Math.floor(tage)} Tagen ohne Quittung — bitte bestätigen`;
}

// ------------------------------------------------------------
//  KEINE MARKE AM EINTRAG. Der naheliegende Weg wäre, jede Glocke mit
//  `archiviert`/`hochgeholt` zu versehen und die Kopie durchzureichen. Zwei
//  Gründe dagegen, und beide stehen schon im Haus: ein Feld mehr am Eintrag
//  meldet `meldungUnveraendert` (repository.js:769) eine Änderung, die keine
//  ist — und eine Marke, die niemand liest, ist eine Tür, die niemand
//  drücken kann. Der Schirm fragt stattdessen DIREKT (`istHochzuholen`), und
//  `gruppiereMitArchiv` reicht die EINTRÄGE SELBST weiter, nicht Kopien: der
//  Speicher wird nirgends angefasst.
// ------------------------------------------------------------

/**
 * `gruppiere` des Entscheids E3: { zuErledigen, infos, archiv }.
 *  · `archiv` — die Infos von ① (neueste zuerst, wie der Infos-Abschnitt),
 *  · `zuErledigen` — die hochgeholten von ② zuerst, danach die Reihenfolge,
 *    die `gruppiere` schon gibt (Frist, dann Priorität, dann Datum). Die
 *    Sortierung von `vergleicheZuErledigen` wird nicht nachgebaut: sie
 *    bleibt die einzige Autorität, und beide Hälften behalten sie.
 */
export function gruppiereMitArchiv(list, now = new Date()) {
  const archiv = [], rest = [];
  for (const n of list || []) (istArchivreif(n, now) ? archiv : rest).push(n);
  const { zuErledigen, infos } = gruppiere(rest);
  const hoch = [], normal = [];
  for (const n of zuErledigen) (istHochzuholen(n, now) ? hoch : normal).push(n);
  archiv.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return { zuErledigen: hoch.length ? [...hoch, ...normal] : zuErledigen, infos, archiv };
}
