// ============================================================
//  PROJEKTIERUNG · LES PHRASES DU RACCORD AVEC LE RESTE DE L'APP
//  (verbindung.js, meldungen.js, ablage.js). Une phrase par code, en
//  allemand, sans valeur variable : le numéro, le jour ou le compte
//  s'affichent à côté. À étaler dans `HINWEIS_TEXT` (hinweisText.js) par
//  l'intégrateur ; d'ici là la puce lit cette table directement.
// ============================================================

export const VERBINDUNG_TEXT = Object.freeze({
  // verbindung.js — la puce d'une Schicht
  geltung_unbekannt: "Die Gültigkeit des Sicherungsplans wurde nicht gelesen, ob er abgelaufen ist, lässt sich hier nicht sagen.",
  bezugstag_fehlt: "Ohne Datum lässt sich die Gültigkeit des Sicherungsplans nicht prüfen.",
  schichttag_unbekannt: "Das Datum dieser Schicht ist hier nicht bekannt, die Gültigkeit ist auf den heutigen Tag bezogen.",
  schicht_nach_geltung: "Diese Schicht liegt nach dem Außerkrafttreten des Sicherungsplans.",
  schicht_vor_geltung: "Diese Schicht liegt vor dem Inkrafttreten des Sicherungsplans.",
  plan_abgelaufen: "Der Sicherungsplan ist außer Kraft.",
  mehrere_dossiers: "Zu diesem Sicherungsplan gibt es mehrere Dossiers, angezeigt wird das am weitesten bearbeitete.",
  verbindung_nicht_gelesen: "Die Projektierungen konnten gerade nicht gelesen werden.",
  verbindung_nicht_frisch: "Der Stand stammt aus dem Zwischenspeicher dieses Geräts und ist möglicherweise nicht aktuell.",
  // meldungen.js — ce que le calcul des Erinnerungen n'a pas pu décider
  meldung_geltung_unbekannt: "Für dieses Dossier ist die Gültigkeit des Sicherungsplans nicht gelesen, Ablauf und Schichten außerhalb der Gültigkeit werden nicht gemeldet.",
  meldung_ohne_empfaenger: "Kein Profil schreibt den Wochenplan, die Erinnerungen der Projektierung haben keinen Empfänger.",
  meldung_heute_fehlt: "Ohne das heutige Datum werden keine Erinnerungen berechnet.",
  // ablage.js — ce que le dépôt de la feuille refuse ou signale
  ablage_nummer_ungueltig: "Ohne die Nummer des Sicherungsplans wird das Blatt nicht abgelegt.",
  ablage_art_ungueltig: "Diese Art von Blatt ist nicht bekannt.",
  ablage_dossier_fehlt: "Ohne Dossier wird das Blatt nicht abgelegt.",
  ablage_nicht_geprueft: "Nur das Blatt eines geprüften Dossiers wird abgelegt.",
  ablage_pdf_leer: "Die PDF-Datei ist leer.",
  ablage_kein_pdf: "Die Datei ist keine PDF-Datei.",
  ablage_zu_gross: "Die PDF-Datei ist zu groß für die Ablage.",
  ablage_ohne_pruefsumme: "Die Prüfsumme der Datei lässt sich auf diesem Gerät nicht berechnen, das Blatt wird nicht abgelegt.",
  ablage_akteur_fehlt: "Ohne den Namen des Bearbeiters wird nichts abgelegt.",
  ablage_keine_berechtigung: "Dieses Profil darf im Bereich „Dateien & Postfach“ nicht schreiben.",
  ablage_speicher_fehler: "Die Ablage ist gerade nicht erreichbar, das Blatt wurde nicht abgelegt.",
  ablage_register_refus: "Das Dokumentenregister hat den Eintrag abgelehnt.",
  ablage_inhalt_abweichend: "Für diese geprüfte Version ist bereits ein Blatt abgelegt, die neu erzeugte Datei weicht davon ab und wurde nicht abgelegt.",
  ablage_zeiger_unvollstaendig: "Das Blatt ist abgelegt, aber nicht jede Zuordnung zu Baustelle und Schicht wurde geschrieben.",
  ablage_ohne_schicht: "Keine Schicht des Wochenplans nennt diesen Sicherungsplan, das Blatt ist nur unter seiner Nummer abgelegt.",
  ablage_nicht_gefunden: "Für diesen Sicherungsplan ist kein Blatt abgelegt.",
  ablage_datei_fehlt: "Der Eintrag ist vorhanden, die Datei dazu ist in der Ablage nicht mehr lesbar.",
});

const UNBEKANNT = "Hinweis ohne Beschreibung";

export const verbindungText = (code) => VERBINDUNG_TEXT[code] || UNBEKANNT;
