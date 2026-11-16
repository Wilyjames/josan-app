// ============================================================
//  PROJEKTIERUNG · LES PHRASES DE L'ÉCHANGE (austausch.js)
//
//  Deux familles : les refus d'un import (clé = code de `fehler`) et les
//  alertes d'un import accepté (clé = code de Hinweis). Une phrase par code,
//  ou une fonction (h) => phrase quand elle nomme un champ ou une valeur.
// ============================================================

export const AUSTAUSCH_TEXT = Object.freeze({
  // Refus : le fichier n'entre pas.
  datei_unlesbar: "Die Datei ist keine lesbare JSON-Datei, sie ist beschädigt oder unvollständig.",
  format_unbekannt: "Die Datei ist kein Projektierungs-Dossier dieser Anwendung.",
  schema_unbekannt: "Die Datei nennt keine gültige Version ihres Aufbaus.",
  schema_zu_neu: (h) => `Die Datei stammt aus einer neueren Version${h.schema == null ? "" : ` (Aufbau ${h.schema})`}, diese Anwendung liest sie noch nicht.`,
  pruefsumme_falsch: "Die Prüfsumme stimmt nicht: Die Datei wurde nach dem Export verändert oder beschädigt.",
  feld_unbekannt: (h) => `Die Datei enthält ein unbekanntes Feld${h.feld ? ` (${h.feld})` : ""}, sie wird nicht übernommen.`,
  dossier_ungueltig: (h) => `Das Dossier in der Datei ist unvollständig oder fehlerhaft${h.feld ? ` (${h.feld})` : ""}.`,
  wert_ausserhalb_regel: (h) => `Ein Wert liegt außerhalb der Grenzen der Regel${h.feld ? ` (${h.feld})` : ""}, die Datei wird nicht übernommen.`,
  zu_gross: "Die Datei ist zu groß für ein Dossier.",
  id_fehlt: "Für das importierte Dossier wurde keine neue Kennung vergeben.",
  id_vergeben: "Die Kennung ist bereits vergeben, ein vorhandenes Dossier wird nie überschrieben.",
  akteur_fehlt: "Ohne angemeldete Person kann kein Dossier importiert werden.",
  // Alertes d'un import accepté.
  austausch_quittung_verworfen: "Eine Quittung aus der Datei passt zu keinem Hinweis des neu berechneten Plans, sie wurde nicht übernommen.",
  austausch_quittung_anonym: "Die Quittungen stammen aus einer Datei ohne Namen, bitte vor der Prüfung erneut bestätigen.",
  austausch_pruefung_gilt_nicht: "Das Dossier war am Ursprung bereits in Prüfung oder geprüft, diese Prüfung gilt hier nicht: Es beginnt als Entwurf.",
  austausch_schema_migriert: "Die Datei hatte einen älteren Aufbau, sie wurde in den aktuellen Aufbau überführt.",
});

const UNBEKANNT = "Die Datei wurde abgelehnt.";

/** La phrase d'un refus ou d'une alerte de l'échange. */
export function austauschText(h) {
  const t = h && AUSTAUSCH_TEXT[h.code || h.fehler];
  return typeof t === "function" ? t(h) : t || UNBEKANNT;
}
