// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DU SYSTÈME POSÉ (systeme.js)
//
//  Une phrase par code de SYSTEM_CODES. Textes d'écran, en allemand. La
//  phrase ne porte aucune valeur : la voie, la limite ou le texte de la BzS
//  s'affichent à côté d'elle (hinweisBezug).
// ============================================================

import { kmText } from "./schema.js";

/** Ce que dit la règle officielle sur le nombre de Warngeber (lu le 17.11.2026) :
 *  le Warnsignal doit être perçu dans TOUT le Signalempfangsbereich, au moins 3 dB(A) au-dessus du Störschall
 *  à l'oreille ; l'écart des Warngeber vient de l'acoustique (env. 30 m ou moins), ils se posent au bord du
 *  champ de travail et suivent l'avancement. Rien n'y lie leur nombre à l'Annäherungsstrecke : elle fixe
 *  l'Einschaltstelle, pas la chaîne. Sources : BahnPraxis B 1/2016 (Modul 132.0118, Anhang 07, qui remplace
 *  la Richtlinie 479), BahnPraxis B 2/2010, BahnPraxis B 4/2024. L'Anhang 07 lui-même n'est pas public. */
export const WARNGEBER_REGEL = "Regel der DB (Modul 132.0118, Anhang 07): das Warnsignal muss im ganzen Bereich, in dem gearbeitet wird, mit mindestens 3 dB(A) über dem Störschall wahrnehmbar sein; die Zahl der Warngeber folgt aus diesem Bereich und dem Abstand, nicht aus der Annäherungsstrecke.";

export const SYSTEM_TEXT = Object.freeze({
  // Règle du propriétaire (16.11.2026) : les deux autres comptages, pour comparer (logic.js).
  warngeber_andere_zaehlungen: (h) => `Warngeber nach Annäherungsstrecke gezählt: ${h && h.gesamt != null ? h.gesamt : "–"}. Zum Vergleich: Rechenregel des Hauses (Länge der Arbeitsstelle ÷ Abstand) ${h && h.hausregel != null ? h.hausregel : "– (Länge fehlt)"}, Aufstellregel ${h && h.aufstellregel != null ? h.aufstellregel : "– (Länge fehlt)"}.`,
  warngeber_wie_blaetter: (h) => `Warngeber auf dem Blatt: ${h && h.gesamt != null ? h.gesamt : "–"}${h && h.grund === "punktuelle_warnung" ? ` (punktuelle Warnung: einer je Richtung, wie auf den unterschriebenen Blättern des Hauses; sie decken${h.abstandM > 0 ? ` 2 × ${h.abstandM} m =` : ""}${h.abstandM > 0 ? ` ${2 * h.abstandM} m` : " den Bereich"} um den Arbeitsort und wandern mit ihm)` : h && h.grund === "auf_maschinen" ? " (Warngeber auf den Maschinen: Länge des Warnbereichs ÷ Abstand)" : " (Länge des Warnbereichs ÷ Abstand)"}. ${WARNGEBER_REGEL} Nach der Zählung Annäherungsstrecke ÷ Abstand (Vorgabe des Hauses, keine Regel der DB) wären es ${h && h.nachAnnaeherung != null ? h.nachAnnaeherung : "–"}; sie lässt sich in den Rechenregeln des Hauses einschalten oder je Blatt von Hand eintragen.`,
  system_profil_unbekannt: "Das gewählte Warnsystem ist nicht bekannt.",
  system_kein_warnsystem_blatt: "Dieses Blatt ist kein Blatt für ein Warnsystem, es gibt keine Stückliste.",
  zentrale_km_widerspruch: (h) => `Der Standort der Zentrale ist zweimal verschieden eingetragen: für dieses Blatt km ${h && h.km != null ? kmText(h.km) : "–"}, für das Dossier km ${h && h.dossierKm != null ? kmText(h.dossierKm) : "–"}. Alle Ausgaben verwenden den Wert des Blatts. Bitte einen der beiden berichtigen.`,
  system_abstand_fehlt: "Der Abstand der Warngeber fehlt, die Stückliste wird nicht berechnet.",
  system_warnlaenge_fehlt: "Die Länge, die die Warngeber abdecken sollen, fehlt.",
  system_kettenlaenge_fehlt: "Die Länge einer ATWS-Kette fehlt, die Warnbereiche werden nicht geteilt.",
  system_ohne_grenzen_geprueft: "Kein Hersteller gewählt, die Grenzen des Warnsystems werden nicht geprüft.",
  system_nicht_in_db_freigabeliste: "Dieses Warnsystem steht nicht in der Liste der bahntechnisch freigegebenen ATWS-Komponenten der DB.",
  system_nicht_als_feldanlage: "Dieses System ist keine kollektive Warnanlage am Gleis und ersetzt die Warngeberkette nicht.",
  system_einzelfall_erlaubnis: "Für dieses System muss die Einsatzerlaubnis in jedem Einzelfall beim Hersteller eingeholt werden.",
  system_einsatz_eingeschraenkt: "Dieses System ist nur für einen bestimmten Einsatz freigegeben, bitte prüfen.",
  system_nicht_fuer_einschaltung: "Das gewählte Warnsystem ist für diese Art der Einschaltung nicht vorgesehen.",
  profil_widerspruch_quellen: "Zu einer Grenze dieses Systems widersprechen sich zwei Quellen, bitte anhand der Betriebsanleitung klären.",
  atws_planung_handeinschaltung: "Bei Handeinschaltung kann die BzS auf die ATWS-Planung verzichten.",
  handschalter_agl_150m_pruefen: "Handschalter im nicht gesperrten Gleis: Der Vordruck verlangt eine verlängerte Annäherungsstrecke, bitte prüfen.",
  mannueberwachung_zuschlag_pruefen: "Handschalter mit Mannüberwachung: bei automatischer Mannüberwachung kein zusätzlicher Mindestsicherheitszuschlag, bei manueller Mannüberwachung 20 s mehr (RRil 132.0118 A08), bitte prüfen.",
  warnbereich_ueber_systemgrenze: "Der Warnbereich ist länger, als das System abdeckt.",
  warnbereich_ueber_ueblicher_laenge: "Der Warnbereich ist länger als der übliche Warnbereich dieses Systems, bitte in Warnbereiche teilen.",
  systemgrenze_nicht_belegt: "Für diese Grenze des Systems gibt es keine öffentliche Quelle, bitte den Wert aus der Betriebsanleitung eintragen.",
  warngeber_aufstellregel_mehr: "Nach der Aufstellregel der DB sind mehr Warngeber nötig als berechnet, bitte prüfen.",
  warngeber_abstand_ueber_30: "Der Abstand der Warngeber liegt über dem größten Abstand der amtlichen Diagramme.",
  warngeber_abstand_nicht_im_profil: "Dieser Abstand der Warngeber ist für das gewählte System nicht vorgesehen.",
  warngeber_ueber_systemgrenze: "Es sind mehr Warngeber nötig, als das System verwaltet.",
  einschaltstellen_ueber_systemgrenze: "Es sind mehr Einschaltstellen nötig, als die Zentrale verwaltet.",
  detektor_waehlen: "Bitte den Zugdetektor wählen, sonst wird die Anzahl nicht berechnet.",
  detektor_geschwindigkeit_ueberschritten: "Die Geschwindigkeit liegt über dem Wert, bis zu dem dieser Zugdetektor Fahrten erfasst.",
  repeater_noetig: "Die Einschaltstelle liegt außerhalb der Funkreichweite, ein Repeater ist nötig.",
  funkreichweite_ueberschritten: "Die Einschaltstelle liegt auch mit Repeater außerhalb der Funkreichweite des Systems.",
  kabel_ueber_systemgrenze: "Die Kabellänge liegt über der Grenze des Systems.",
  zusatzversorgung_pruefen: "Bei längeren Baustellen braucht die Kabelanlage eine zusätzliche Spannungsversorgung, bitte prüfen.",
  pegel_106_nicht_bei_katastermaschinen: "Warngeber mit diesem Warnsignalpegel dürfen im Arbeitsbereich von Maschinen des Störschallkatasters nicht eingesetzt werden.",
  stoerschall_spitze_maschinenwarngeber: "Der Störschallpegel liegt über dem, was die feldseitige Kette abdeckt, zusätzliche Warngeber auf der Maschine sind nötig.",
  stoerschall_ueber_abdeckung: "Bei diesem Abstand und Warnsignalpegel deckt die Warngeberkette den Störschallpegel nicht ab.",
  stoerschall_diagramm_lesen: "Ob die Warngeberkette den Störschallpegel abdeckt, ist im amtlichen Diagramm nachzulesen.",
  ausschaltung_2_12_fehlt: "Abschnitt 2.12 zur Ausschaltung von ATWS-Ketten ist nicht lesbar.",
  ausschaltung_ohne_warnsystem: "Abschnitt 2.12 sieht die Ausschaltung von ATWS-Ketten vor, der Plan enthält aber kein Warnsystem.",
  ketten_ausschaltung_vorgesehen: "Die BzS sieht die Ausschaltung einzelner ATWS-Ketten vor, Abschnitt 3.6 und Anlage 3 sind auszufüllen.",
  warnbereichsgrenzen_kennzeichnung_fehlt: "In Abschnitt 3.6 fehlt die Angabe, wie die Warnbereichsgrenzen gekennzeichnet werden.",
  kette_im_arbeitsbereich_aus: "Eine ATWS-Kette, in deren Bereich gearbeitet wird, darf nicht ausgeschaltet werden.",
  profil_kennung_fehlt: "Dem Systemprofil fehlt eine gültige Kennung.",
  profil_typ_unbekannt: "Die Art des Systems ist nicht bekannt.",
  profil_verbindung_unbekannt: "Die Verbindung des Systems, Funk oder Kabel, ist nicht bekannt.",
  profil_einschaltung_unbekannt: "Die Art der Einschaltung des Systems ist nicht bekannt.",
  profil_wert_ungueltig: "Ein Wert des Systemprofils ist ungültig.",
  profil_wert_ohne_quelle: "Ein Wert des Systemprofils hat keine Quelle und wurde nicht übernommen.",
});

/** Le nom d'une limite du système, tel que l'écran le montre. */
export const GRENZE_WORT = Object.freeze({
  warnbereichMaxM: "Längster Warnbereich", warnbereichUeblichM: "Üblicher Warnbereich", warngeberMaxJeZentrale: "Warngeber je Zentrale",
  warngeberMaxJeKette: "Warngeber je Kette", folgegeraeteJeFunkWarngeber: "Folgegeräte je Funk-Warngeber", warngruppenMax: "Warngruppen",
  warngeberMaxJeGruppe: "Warngeber je Warngruppe", teilnehmerMax: "Teilnehmer", einschaltstellenMax: "Einschaltstellen",
  senderMaxJeZentrale: "Sender je Zentrale", detektorenMaxJeSender: "Zugdetektoren je Sender", funkreichweiteM: "Funkreichweite",
  repeaterFaktor: "Reichweite mit Repeater", kabelMaxM: "Längstes Kabel", pegelMinDbA: "Kleinster Warnsignalpegel",
  pegelMaxDbA: "Größter Warnsignalpegel", systemeJeFrequenzMax: "Systeme je Frequenz", maschinenLaengeMinM: "Kürzeste Maschine",
  maschinenLaengeMaxM: "Längste Maschine", zuschlagMannueberwachungS: "Zuschlag für Mannüberwachung",
  "detektoren.vMaxKmh": "Höchste Geschwindigkeit des Zugdetektors", "detektoren.jeEinschaltstelle": "Zugdetektoren je Einschaltstelle",
});
