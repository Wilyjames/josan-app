// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DE LA FESTE ABSPERRUNG
//  (faPlanung.js et les ajouts de festeAbsperrung.js)
//
//  Une phrase par code. Textes d'écran, en allemand, sans valeur variable.
// ============================================================

export const FA_TEXT = Object.freeze({
  fa_durchgang_ausserhalb: "Ein Durchgang liegt außerhalb der Festen Absperrung.",
  fa_durchgang_breite_fehlt: "Für einen Durchgang fehlt die Breite, die Länge der Festen Absperrung ist dort nicht gekürzt.",
  fa_durchgang_km_fehlt: "Für einen Durchgang der Festen Absperrung fehlt die Kilometerangabe.",
  faplan_abstand_ausserhalb_system: "Der eingetragene Abstand zur Gleisachse liegt außerhalb des Bereichs, in dem das System einstellbar ist.",
  faplan_abstand_fehlt: "Der Abstand der Festen Absperrung zur Gleisachse des Nachbargleises fehlt.",
  faplan_abstand_nicht_einstellbar: "Der für diese Geschwindigkeit nötige Abstand zur Gleisachse lässt sich mit dem System nicht einstellen.",
  faplan_abstand_unter_soll: "Die Feste Absperrung steht dichter am Nachbargleis als die Grenze des Gefahrenbereichs, das ist nur in Kombination mit ATWS und Räumung zulässig.",
  faplan_betriebsanleitung_nennen: "Es sind Werte aus der Betriebsanleitung eingetragen, bitte Titel und Stand der Betriebsanleitung nennen.",
  faplan_durchgang_sichern: "Durchgänge der Festen Absperrung brauchen eine zusätzliche Sicherungsmaßnahme nach Festlegung der BzS.",
  faplan_element_fehlt: "Die Länge eines Feldes fehlt, die Mengen bleiben offen (aus der Betriebsanleitung eintragen).",
  faplan_erdung_abstand_fehlt: "Der Abstand der Bahnerdungen fehlt, die Anzahl der Erdungen bleibt offen (aus der Betriebsanleitung eintragen).",
  faplan_erdung_klaeren: "Es fehlt die Angabe, ob die Feste Absperrung bahngeerdet werden muss (metallische Holme, Oberleitung).",
  faplan_freigabe_pruefen: "Die bahntechnische Freigabe des Systems ist nicht belegt, bitte anhand der Liste der DB InfraGO prüfen.",
  faplan_gbm_gleisabstand_unter_5: "Beim Einsatz von Gleisbaumaschinen ist die Feste Absperrung bei einem Gleisabstand unter 5,00 m ausgeschlossen.",
  faplan_geschwindigkeit_fehlt: "Die Geschwindigkeit im Nachbargleis fehlt, Abstand und Einsatzgrenze sind nicht geprüft.",
  faplan_gleisabstand_fehlt: "Der Gleisabstand zwischen Arbeitsgleis und Nachbargleis fehlt.",
  faplan_hoehe_ueber_0_76: "Der höchste Punkt liegt über 0,76 m über Schienenoberkante, eine Erhöhung muss für das System zugelassen und angeordnet sein.",
  faplan_hoehe_unter_0_75: "Die Höhe der Festen Absperrung liegt unter 0,75 m.",
  faplan_holm_ueber_3_20: "Die Länge eines Feldes liegt über der höchsten Holmlänge von 3,20 m.",
  faplan_holme_je_feld_fehlt: "Die Anzahl der Holme je Feld fehlt, die Stückliste nennt nur Felder (aus der Betriebsanleitung eintragen).",
  faplan_pfostenabstand_gleich_element: "Der Abstand der Pfosten ist nicht eingetragen, gerechnet ist ein Pfosten je Feldlänge.",
  faplan_plan_fehler: "Für dieses Gleis konnte die Länge der Festen Absperrung nicht berechnet werden.",
  faplan_system_unbekannt: "Das gewählte System ist nicht bekannt, gerechnet ist mit den Anforderungen des Lastenhefts.",
  faplan_v_ueber_160: "Über 160 km/h im Nachbargleis ist die Feste Absperrung als Sicherungsmaßnahme ausgeschlossen.",
  faplan_v_ueber_system: "Die Geschwindigkeit im Nachbargleis liegt über der Vorbeifahrgeschwindigkeit, die für das System belegt ist.",
});
