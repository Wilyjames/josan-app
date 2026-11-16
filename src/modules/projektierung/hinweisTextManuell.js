// ============================================================
//  PROJEKTIERUNG · LES PHRASES DE LA SAISIE À LA MAIN (siplaManuell.js)
//
//  Une phrase par code : le refus d'un champ (formularPruefen → fehler) ou la
//  remarque qui ne bloque pas (→ hinweise). Textes d'écran, en allemand.
//  Une valeur est une phrase, ou une fonction (h) => phrase quand le refus
//  porte ses bornes.
// ============================================================

export const MANUELL_TEXT = Object.freeze({
  nummer_fehlt: "Die Nummer des Sicherungsplans fehlt, ohne sie entsteht kein Dossier.",
  nummer_format: "Die Nummer des Sicherungsplans enthält kein Leerzeichen.",
  ausgabe_unbekannt_wert: "Diese Ausgabe des Vordrucks 132.0118V10 ist nicht bekannt.",
  datum_format: "Das Datum bitte als TT.MM.JJJJ schreiben, zum Beispiel 09.03.2026.",
  datum_fehlt: "Zur Uhrzeit fehlt das Datum.",
  uhrzeit_format: "Die Uhrzeit bitte als HH:MM schreiben, zum Beispiel 08:00.",
  uhrzeit_fehlt: "Zum Datum fehlt die Uhrzeit.",
  gueltigkeit_von_nach_bis: "„In Kraft ab“ liegt nach „Außer Kraft ab“.",
  km_format: "Den Kilometer bitte mit Komma schreiben, zum Beispiel 12,400.",
  km_nur_eine_seite: "Zum Kilometer fehlt die andere Grenze (von und bis gehören zusammen).",
  km_von_groesser_bis: "Von km ist größer als bis km: Bitte prüfen, ob die Kilometrierung fällt oder die Werte vertauscht sind.",
  zahl_format: "Hier wird eine Zahl erwartet, Dezimalstellen mit Komma.",
  zahl_negativ: "Der Wert darf nicht negativ sein.",
  geschwindigkeit_format: "Die Geschwindigkeit bitte als Zahl in km/h schreiben.",
  geschwindigkeit_ausserhalb: (h) => (h.minKmh != null && h.maxKmh != null ? `Die Geschwindigkeit liegt außerhalb von ${h.minKmh} bis ${h.maxKmh} km/h${h.quelle ? ` (${h.quelle})` : ""}.` : "Die Geschwindigkeit liegt außerhalb des zulässigen Bereichs."),
  geschwindigkeit_ueber_vzul: "Die Geschwindigkeit für die Dauer der Arbeiten (2.9) liegt über der zulässigen Geschwindigkeit (2.8).",
  raeumzeit_einheit: "Die Räumzeit bitte mit Einheit schreiben, zum Beispiel „15 s“, oder „gesperrt“.",
  gleis_name_fehlt: "Die Bezeichnung des Gleises fehlt.",
  gleis_doppelt: "Dieses Gleis ist doppelt erfasst.",
  gleise_fehlen: "Es ist kein Gleis erfasst. Bitte mindestens ein Gleis anlegen oder „kein Arbeitsgleis“ und „kein Nachbargleis“ ankreuzen.",
  kein_agl_aber_zeile: "„Es ist kein Arbeitsgleis vorhanden“ ist angekreuzt, die Tabelle enthält aber ein Arbeitsgleis.",
  kein_ngl_aber_zeile: "„Es ist kein Nachbargleis vorhanden“ ist angekreuzt, die Tabelle enthält aber ein Nachbargleis.",
  massnahme_unbekannt: "Diese Sicherungsmaßnahme gibt es für diese Gleisart im Vordruck nicht.",
  auswahl_unbekannt: "Dieser Wert steht nicht zur Auswahl.",
  seite_format: "Die Seite der Anlage ist eine ganze Zahl ab 1.",
});

/** La phrase d'un refus ou d'une remarque ; un code inconnu rend le code. */
export function manuellSatz(h) {
  const t = h && MANUELL_TEXT[h.code];
  return typeof t === "function" ? t(h) : t || (h && h.code) || "";
}
