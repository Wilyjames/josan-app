// ============================================================
//  QCM DES INHABERS, 30.10.2026 · K09.8b — DIE PFLICHTUNTERSUCHUNGEN
//  GEHÖREN NICHT ALLEN.
//
//  Wortlaut des Inhabers: « Certificats "obligatoires pour tous" sur le
//  serveur de test » → a) Les remettre « PAR FONCTION » (obligatoire
//  décoché), avec sauvegarde, en test puis en production si pareil.
//
//  WAS GEMESSEN WAR. Zwei Typen des Grundsemis trugen `pflicht: true`
//  (`repository.js#DOKUMENT_TYPEN_BASIS`): „Psychologische Untersuchung" und
//  „Bahnarzt-Untersuchung". `pflicht` heißt in diesem Haus „von JEDEM
//  verlangt, auf JEDER seiner Funktionen" — die Regel, die `maPlanbar` liest
//  (`logic.js#istVoraussetzung`). Damit stand jeder Mensch im Betrieb auf
//  jeder seiner Funktionen offen, solange keine betriebsärztliche
//  Untersuchung in seinem Dossier lag: die Buchhaltung, die
//  Lohnbuchhaltung, die Verwaltung — Menschen, die kein Gleis betreten.
//  Eine Sperrregel, die alle trifft, trifft niemanden gezielt: sie wird
//  weggeklickt, und dann schützt sie auch den nicht mehr, für den sie
//  gedacht war.
//
//  WAS DIESER NACHZUG TUT, UND WAS NICHT.
//   · Er nimmt den HAKEN `pflicht` ab — nichts weiter. Genau das steht im
//     Entscheid: « obligatoire décoché ».
//   · Er FÜLLT KEINE Funktionsliste. Welche Funktionen eine
//     betriebsärztliche Untersuchung verlangen, ist eine Entscheidung mit
//     Folgen für die Sicherheit auf dem Gleis, und der Entscheid des
//     Inhabers nennt keine Liste. Sie zu erraten wäre schlimmer als sie
//     offen zu lassen: ein geratener Satz Funktionen sperrt Menschen, die
//     niemand sperren wollte, und lässt andere durch. Der Typ bleibt also im
//     Register, bearbeitbar, und die Verwaltung trägt die Funktionen am
//     Schirm ein (Reiter „Dokumente & Befähigungen", Typ-Editor).
//   · Er RÜHRT KEINEN Typ AN, der nicht mehr der des Semis ist. Nur der
//     unveränderte Standardtyp wird entpflichtet: genauer Name, Kategorie
//     `medizinisch`, Haken noch gesetzt. Umbenannt, umkategorisiert oder
//     schon in den Papierkorb gelegt, gehört er der Verwaltung — dann ist
//     sein Zustand eine Wahl und keine Altlast. Dieselbe Vorsicht, die der
//     Nachzug v3→v4 für die zusammengeführten Scheine schon trägt.
//   · Er ist IDEMPOTENT: ein zweiter Lauf findet den Haken ab und tut
//     nichts.
//
//  « AVEC SAUVEGARDE » — DER RÜCKWEG. Nichts wird gelöscht und nichts
//  überschrieben, was nicht zurückzuholen wäre: der Aufrufer schreibt eine
//  Zeile in den Verlauf (`dokumenttypen_pflicht_je_funktion`) mit dem
//  Zustand VORHER und NACHHER je Typ. Wer den Haken zurücksetzen will,
//  liest diese Zeile und setzt ihn am Schirm — eine Bewegung, die derselbe
//  Typ-Editor erlaubt, der ihn auch abgenommen hat.
//
//  « EN TEST PUIS EN PRODUCTION SI PAREIL »: dieser Nachzug läuft im
//  Register der App, nicht als Datenlauf in der Produktion. Das Einspielen
//  auf dem Testserver und danach — falls gleich — in der Produktion
//  entscheidet und führt die Deploy-Sitzung, mit Vorschau, Sicherung und
//  Rückweg, wie der Kopf der QCM-Datei es für Datenläufe verlangt.
// ============================================================
import { clean } from "../../lib/format.js";

/** Die Typen des Grundsemis, die „je Funktion" gehören und nicht allen.
 *  Ihr Name ist der des Semis, Zeichen für Zeichen — ein anderer Name heißt:
 *  die Verwaltung hat den Typ zu ihrem gemacht. */
export const MEDIZIN_JE_FUNKTION = Object.freeze([
  { name: "Psychologische Untersuchung", kategorie: "medizinisch" },
  { name: "Bahnarzt-Untersuchung", kategorie: "medizinisch" },
]);

const istDerSemisTyp = (t) => !!t && !t.deletedAt
  && MEDIZIN_JE_FUNKTION.some((m) => clean(t.name) === m.name && t.kategorie === m.kategorie);

/** Nimmt den Pflichthaken von den unveränderten Pflichtuntersuchungen ab.
 *  @returns {{dokumentTypen, entpflichtet: [{id, name}]}} — `dokumentTypen`
 *  ist DASSELBE Array, wenn nichts zu tun war (der Aufrufer schreibt dann
 *  nicht und der Verlauf bleibt still: ein stummes Semis schreibt nicht). */
export function medizinJeFunktionNachziehen(dokumentTypen) {
  const liste = Array.isArray(dokumentTypen) ? dokumentTypen : [];
  const entpflichtet = liste.filter((t) => istDerSemisTyp(t) && t.pflicht)
    .map((t) => ({ id: t.id, name: clean(t.name) }));
  if (!entpflichtet.length) return { dokumentTypen: liste, entpflichtet };
  const ids = new Set(entpflichtet.map((x) => x.id));
  return { dokumentTypen: liste.map((t) => (t && ids.has(t.id) ? { ...t, pflicht: false } : t)),
    entpflichtet };
}
