// ============================================================
//  PROJEKTIERUNG · LE WORTLAUT IMPRIMÉ SUR LES AUTRES FEUILLES
//  (Feste Absperrung, plan de postes, signaux d'une voie fermée)
//
//  Même doctrine que `blattWortlaut.js` : ce fichier ne porte QUE des textes
//  qui partent tels quels dans un document allemand joint au Sicherungsplan
//  (Vordruck 132.0118V10). Ce ne sont pas des libellés d'écran : ce sont les
//  mots d'un document de sécurité lu par la BzS, la Sicherungsaufsicht et le
//  chantier. Les traduire en ferait un autre document.
//
//  Chaque phrase d'exigence est la reprise, resserrée, d'un texte lu le
//  16.11.2026, et porte sa source entre parenthèses pour que le lecteur de la
//  feuille puisse la retrouver :
//    · DGUV Regel 101-024 (Fassung Januar 2008) : 4.1.3, 5.3.1, 5.8, Anhang 1 ;
//    · Lastenheft Feste Absperrung, DB Netz AG, Version 1.1 (01.03.2020) ;
//    · BahnPraxis B 1/2016 (articles sur l'Anhang Feste Absperrung et sur les
//      Absperrposten du Modul 132.0118) ;
//    · Signalbuch Ril 301 (301.0601 Abschnitt 4, 301.1001 Abschnitt 10) ;
//    · Fahrdienstvorschrift Ril 408.4851 Abschnitt 1 (2).
//  La police standard du PDF ne connaît pas les signes « ≥ » et « ≤ » : les
//  phrases disent « mindestens » et « höchstens ».
// ============================================================

// ── Commun aux trois feuilles ──────────────────────────────────────────
export const ENTWURF = "ENTWURF – nicht geprüft";
export const KOPF_SIPLA = "Sicherungsplan Nr.";
export const KOPF_ORT = "Auftragsort / Betriebsstelle";
export const KOPF_VOM = "Gültig vom";
export const KOPF_BIS = "Gültig bis";
export const KOPF_GLEIS = "Gleis:";
export const SCHEMA_FEHLT = "Schema nicht darstellbar: km fehlt";
export const SCHEMA_LEGENDE = "Schema: km-Achse maßstäblich.";
export const ARBEITSSTELLE = "Arbeitsstelle";
export const ANNAEHERUNGSSTRECKE = "Annäherungsstrecke";
export const ANNAEHERUNG_KURZ = "AS";
export const VORSCHLAG = "Vorschlag";
export const JA = "ja";
export const NEIN = "nein";
export const OFFEN = "offen";
export const FUSS = "Erstellt aus den Angaben des Sicherungsplans. Maßgebend bleiben der Sicherungsplan, die Betra und die Festlegungen der BzS.";
export const SPALTE_FIRMA = "Firma";
export const SPALTE_NAME = "Name";
export const SPALTE_DATUM = "Datum";
export const SPALTE_UNTERSCHRIFT = "Unterschrift";
export const ROLLE_PLANER = "Planer";
export const ROLLE_PRUEFER = "Planprüfer";
export const ROLLE_SICHERUNGSAUFSICHT = "Sicherungsaufsicht";
export const blattVon = (nr, von) => ` · Blatt ${nr} von ${von}`;

// ── Feste Absperrung ───────────────────────────────────────────────────
export const FA_TITEL = "Feste Absperrung zum Sicherungsplan Nr.";
export const FA_TABELLE = "Länge und Mengen";
export const FA_ANFORDERUNGEN_TITEL = "Anforderungen an die Feste Absperrung";
export const FA_LINIE = "Feste Absperrung";
export const FA_OEFFNUNG = "Öffnung";
export const FA_VON = "von km:";
export const FA_BIS = "bis km:";
export const FA_LAENGE = "Betroffener Bereich:";
export const FA_UEBERSTAND = "Überstand je Seite:";
export const FA_GESAMT = "Länge der Festen Absperrung:";
export const FA_FELDER = "Felder (Elemente):";
export const FA_FELDER_MIN = "Felder mindestens:";
export const FA_PFOSTEN = "Halterungen (Pfosten):";
export const FA_V = "Geschwindigkeit im befahrenen Gleis:";
export const FA_GEFAHRENBEREICH = "Gefahrenbereich ab Gleismitte:";
export const FA_REDUZIERUNG = "Reduzierung des seitlichen Gleisbereichs:";
export const FA_ABSTAND_REGEL = "Abstand zur Gleismitte (Regel):";
export const FA_ABSTAND_IST = "Abstand zur Gleismitte (gewählt):";
export const FA_EINSATZFALL = "Einsatzfall:";
export const FA_OEFFNUNGEN = "Öffnungen:";
export const FA_EINSATZ_REGELFALL = "bis 120 km/h, ohne Warnung";
export const FA_EINSATZ_UEBER_120 = "121 bis 160 km/h, mit Warnung";
export const FA_EINSATZ_NICHT = "über 160 km/h: nicht zulässig";
export const FA_ANF_HOEHE = "Höhe mindestens 0,75 m über Schienenoberkante (DGUV Regel 101-024, 5.8).";
export const FA_ANF_DURCHBIEGUNG = "Durchbiegung in Feldmitte höchstens 50 mm bei 0,3 kN seitlicher Belastung (DGUV Regel 101-024, 5.8).";
export const FA_ANF_DURCHSCHLUPF = "Kein Durchschlupf von Personen, auch nicht in gebückter Haltung (DGUV Regel 101-024, 5.8).";
export const FA_ANF_KENNZEICHNUNG = "Warnmarkierung der Holme rot-weiß oder gelb-schwarz (Lastenheft FA der DB Netz AG, Version 1.1, 2.1.3).";
export const faAnfAbstand = (regel, min) => `Abstand zur Mitte des befahrenen Gleises ${regel} m (Gefahrenbereich nach DGUV Regel 101-024, Anhang 1, und 5.8); nie unter ${min} m (Regellichtraum, Vordruck 132.0118V10, 2.2).`;
export const faAnfHolm = (max) => `Holmlänge höchstens ${max} m (Lastenheft FA, 2.2.2.1).`;
export const FA_ANF_ERDUNG = "Metallische Holme: Bahnerdung muss möglich sein, wenn eine Spannungsverschleppung über mehr als eine Holmlänge nicht ausgeschlossen ist; isolierte Schienenstöße nicht überbrücken (Lastenheft FA, 2.2.3).";
export const FA_ANF_FREIGABE = "Nur bahntechnisch freigegebene Systeme; die Freigabe liegt dem Sicherungsplan bei (Lastenheft FA, 3.2; BahnPraxis B 1/2016).";
export const FA_ANF_MONTAGE = "Montage und Demontage grundsätzlich nur bei gesperrten Gleisen, sonst mit der von der BzS festgelegten Sicherungsmaßnahme (RRil 132.0118, Anhang Feste Absperrung, nach BahnPraxis B 1/2016).";
export const FA_ANF_UEBER_120 = "Über 120 km/h: Arbeiten bei jeder Fahrt unterbrechen; ergänzende Regelungen der BzS in Abschnitt 2.15 beachten (Vordruck 132.0118V10; DGUV Regel 101-024, 5.5).";
export const FA_ANF_OEFFNUNG = "Öffnungen: zusätzliche Sicherungsmaßnahme nach Festlegung der BzS, z. B. ein Absperrposten je Öffnung (Vordruck 132.0118V10, 2.14; BahnPraxis B 1/2016).";

// ── Plan de postes ─────────────────────────────────────────────────────
export const POSTEN_TITEL = "Postenplan zum Sicherungsplan Nr.";
export const POSTEN_TABELLE = "Sicherungsposten und Standorte";
export const POSTEN_REGELN_TITEL = "Anzahl und Bedingungen";
export const POSTEN_NR = "Nr.";
export const POSTEN_FUNKTION = "Funktion";
export const POSTEN_SEITE = "Seite";
export const POSTEN_KM = "km";
export const POSTEN_BEMERKUNG = "Bemerkung";
export const POSTEN_AUSSEN = "Außenposten";
export const POSTEN_ZWISCHEN = "Zwischenposten";
export const POSTEN_INNEN = "Innenposten";
export const POSTEN_UEBERWACHUNG = "Überwachungsposten";
export const KUERZEL_AUSSEN = "AP";
export const KUERZEL_ZWISCHEN = "ZP";
export const KUERZEL_INNEN = "IP";
export const KUERZEL_UEBERWACHUNG = "ÜP";
export const SEITE_LINKS = "links";
export const SEITE_RECHTS = "rechts";
export const SEITE_ARBEITSSTELLE = "Arbeitsstelle";
export const POSTEN_GEWARNT = "Gewarnt vor Fahrten in:";
export const POSTEN_GESAMT = "Posten gesamt:";
export const POSTEN_VERBINDUNG = "Sicht- und Hörverbindung bis:";
export const POSTEN_BEGINN_AS = "Am Beginn der Annäherungsstrecke";
export const POSTEN_BEI_VERSICHERTEN = "bei den Versicherten";
export const POSTEN_LEGENDE = "AP = Außenposten, ZP = Zwischenposten, IP = Innenposten, ÜP = Überwachungsposten.";
export const POSTEN_REGEL_SICHT = "Der Außenposten erkennt die Fahrt am Beginn der Annäherungsstrecke; zwischen den Posten und zu den Versicherten besteht Sicht- und Hörverbindung (DGUV Regel 101-024, 4.1.3).";
export const POSTEN_REGEL_NICHT_GESPERRT = "Nicht gesperrtes Arbeitsgleis: Räumzeit höchstens 20 s, ein Sicherungsposten an der Arbeitsstelle, je Richtung höchstens ein Zwischenposten (DGUV Regel 101-024, 5.3.1).";
export const POSTEN_REGEL_STANDORT = "Die Standorte legt die Sicherungsaufsicht vor Ort fest; als „Vorschlag“ gekennzeichnete Standorte sind rechnerisch verteilt.";
export const POSTEN_REGEL_OFFEN = "Anzahl der Zwischenposten offen: Die Reichweite der Sicht- und Hörverbindung ist nicht angegeben.";
export const POSTEN_REGEL_WANDERND = "Wandernde Arbeitsstelle: Die Posten wandern mit; dargestellt ist die Gesamtausdehnung.";

// ── Signaux d'une voie fermée et de la caténaire ──────────────────────
export const SIGNAL_TITEL = "Signale am gesperrten Gleis zum Sicherungsplan Nr.";
export const SIGNAL_TABELLE = "Signale und Standorte";
export const SIGNAL_REGELN_TITEL = "Aufstellung";
export const SIGNAL_SIGNAL = "Signal";
export const SIGNAL_LAGE = "Lage";
export const SIGNAL_GRENZE = "Grenze km";
export const SIGNAL_STANDORT = "Standort km";
export const SIGNAL_ABSTAND = "Abstand";
export const SIGNAL_GESPERRT = "gesperrt";
export const SIGNAL_SCHALTABSCHNITT = "Oberleitung ausgeschaltet";
export const SIGNAL_ENDE_KLEIN = "Ende mit kleinerem km";
export const SIGNAL_ENDE_GROSS = "Ende mit größerem km";
export const SIGNAL_VOR_TUNNEL = "am Tunnelportal, außerhalb";
export const KM_ACHSE = "km";
export const STRICH = "–";
export const SIGNAL_SH2 = "Sh 2";
export const SIGNAL_EL6 = "El 6";
export const SIGNAL_ERDUNG = "Bahnerdung";
export const KUERZEL_ERDUNG = "Erde";
export const SIGNAL_SCHALTGRENZE = "Schaltabschnitt";
export const SH2_REGEL_BILD = "Signal Sh 2 (Wärterhaltscheibe): rechteckige rote Scheibe mit weißem Rand, bei Dunkelheit ein rotes Licht; unmittelbar rechts neben dem Gleis, sonst im Gleis (Signalbuch Ril 301, 301.0601 Abschnitt 4).";
export const SH2_REGEL_ABSTAND = "Auf freier Strecke mindestens 50 m Sicherheitsabstand vor der zu schützenden Stelle; bei Tunneln außerhalb des Tunnels (301.0601 Abschnitt 4 (6) und (7)).";
export const SH2_REGEL_BETRA = "Die Aufstellung ordnet die Betra bzw. der sperrende Mitarbeiter an; abgeriegelt wird vorrangig durch Weichen und Signale (Ril 408.4851 Abschnitt 1 (2)).";
export const SH2_REGEL_BAHNHOF = "Im Bahnhof legt die Betra die Grenzen der Sperrung fest; das Signalbuch nennt dort keinen Abstand.";
export const EL6_REGEL = "Signal El 6: Halt für Fahrzeuge mit gehobenen Stromabnehmern (Signalbuch Ril 301, 301.1001 Abschnitt 10). Standorte und Bahnerdung nach Betra.";
