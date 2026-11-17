// ============================================================
//  PROJEKTIERUNG · LES MOTS DU BESOIN DE MATÉRIEL
//  (bedarf.js : la liste ; bedarfLager.js : le rapprochement avec le Lager)
//
//  Une phrase par code, un nom par position. Textes d'écran et d'export, en
//  allemand, sans valeur variable. `BEDARF_TEXT` s'étale dans HINWEIS_TEXT
//  (hinweisText.js) comme les autres tables du module.
// ============================================================

export const BEDARF_TEXT = Object.freeze({
  bedarf_angabe_fehlt: "Angabe fehlt: Für diese Position berechnet der Plan keine Menge.",
  bedarf_nicht_berechnet: "Der Plan berechnet diese Position nicht, die Menge trägt der Planer ein.",
  bedarf_keine_stueckliste: "Für dieses Blatt wird keine Stückliste berechnet, der Materialbedarf des Warnsystems fehlt.",
  bedarf_detektor_nicht_gewaehlt: "Der Zugdetektor ist nicht gewählt, die Anzahl der Detektoren fehlt.",
  bedarf_detektor_anzahl_unbekannt: "Die Anzahl der Detektoren je Einschaltstelle ist für dieses System nicht belegt.",
  bedarf_kabel_strecke_unbekannt: "Die Kabellänge bis zur Zentrale ist nicht berechnet, bekannt ist nur die Länge der Warngeberkette.",
  bedarf_warnlaenge_fehlt: "Die zu warnende Länge fehlt, sie steht in Abschnitt 1 des Sicherungsplans.",
  bedarf_posten_ausruestung_fehlt: "Die Ausrüstung je Posten ist nicht angegeben.",
  bedarf_postenzahl_unbekannt: "Die Anzahl der Posten ist noch nicht berechnet, die Ausrüstung lässt sich nicht zählen.",
  bedarf_reserve_ausserhalb: "Die Reserve liegt außerhalb der zulässigen Grenzen und wird nicht angewendet.",
  bedarf_eingabe_ungueltig: "Eine eingetragene Menge ist keine Zahl ab 0 und wird nicht übernommen.",
  bedarf_verbleib_angabe_fehlt: "Angabe fehlt: Bleibt das Material zwischen den Schichten liegen? Gerechnet wird nur mit den Schichttagen.",
  bedarf_schichten_fehlen: "Keine Schicht im Wochenplan nennt diesen Sicherungsplan, der Bedarf je Schicht und die Reservierungen lassen sich nicht bestimmen.",
  bedarf_schicht_ohne_datum: "Eine Schicht hat kein Datum, sie zählt beim Abgleich mit dem Lager nicht mit.",
  bedarf_lf_nicht_im_dossier: "Im Plan ist eine Geschwindigkeit herabgesetzt. Die Lf-Signalisierung wird in einem eigenen Bereich berechnet, ihr Material steht nicht in dieser Liste.",
  bedarf_lager_nicht_geladen: "Der Lagerbestand ist nicht geladen, die Liste wird ohne Abgleich gezeigt.",
  bedarf_artikel_nicht_zugeordnet: "Kein Artikel des Lagers ist dieser Position zugeordnet.",
  bedarf_mehrere_kandidaten: "Mehrere Artikel des Lagers kommen in Frage, bitte einen zuordnen.",
  bedarf_zuordnung_artikel_fehlt: "Der von Hand zugeordnete Artikel ist im Lager nicht mehr vorhanden.",
  bedarf_einheit_passt_nicht: "Die Einheit der Position passt nicht zur Einheit des Artikels, es wird nichts verglichen.",
  bedarf_lager_reicht_nicht: "Der Lagerbestand reicht für diese Position nicht.",
  bedarf_konflikt_andere_baustelle: "Eine andere Baustelle plant denselben Artikel an denselben Tagen.",
  bedarf_zu_mieten: "Die Firma besitzt weniger als benötigt, der Rest ist zu mieten oder zu beschaffen.",
});

/** Ce que ces alertes sont pour le dossier : rien ne bloque une feuille. */
export const BEDARF_HINWEIS_ART = Object.freeze({
  bedarf_angabe_fehlt: "info", bedarf_nicht_berechnet: "info", bedarf_keine_stueckliste: "info",
  bedarf_reserve_ausserhalb: "zu_quittieren", bedarf_eingabe_ungueltig: "zu_quittieren",
  bedarf_verbleib_angabe_fehlt: "info", bedarf_schichten_fehlen: "info", bedarf_schicht_ohne_datum: "info",
  bedarf_lf_nicht_im_dossier: "info", bedarf_lager_nicht_geladen: "info",
  bedarf_artikel_nicht_zugeordnet: "info", bedarf_mehrere_kandidaten: "info", bedarf_zuordnung_artikel_fehlt: "info",
  bedarf_einheit_passt_nicht: "info", bedarf_lager_reicht_nicht: "info", bedarf_konflikt_andere_baustelle: "info", bedarf_zu_mieten: "info",
});

export const bedarfText = (code) => BEDARF_TEXT[code] || "";

/** Les familles, dans l'ordre de la liste. */
export const FAMILIE_WORT = Object.freeze({
  warnsystem: "Warnsystem",
  feste_absperrung: "Feste Absperrung",
  signalisierung: "Signalisierung",
  oberleitung: "Oberleitung",
  posten: "Ausrüstung der Posten",
  weitere: "Weitere Listen",
});

/** Le nom d'une position, par espèce (`art`). */
export const POSITION_WORT = Object.freeze({
  zentrale: "Zentrale",
  warngeber_funk: "Warngeber (Funk)",
  warngeber_kabel: "Warngeber (Kabel)",
  warngeber_optisch: "Optische Warngeber",
  warngeber_halterung: "Stative und Halterungen der Warngeber",
  detektor: "Zugdetektor (Schienenkontakt)",
  sender: "Sender der Ein- und Ausschaltstellen",
  handschalter: "Handschalter",
  repeater: "Repeater",
  kabel: "Kabel",
  stromversorgung: "Stromversorgung (Akkus, Batterien)",
  atws_strecke: "Zu warnende Länge (ATWS im Lager in Metern)",
  fa_meter: "Feste Absperrung, Länge",
  fa_element: "Feste Absperrung, Elemente (Felder)",
  fa_pfosten: "Feste Absperrung, Pfosten",
  sh2: "Sh 2 Wärterhaltscheibe",
  el6: "El 6 Signal",
  erdungsgarnitur: "Erdungsgarnitur",
  lf2: "Lf 2 Anfangscheibe",
  lf3: "Lf 3 Endscheibe",
  signalhorn: "Mehrklangsignalhorn",
  fahne: "Signalfahne",
  lampe: "Handlampe",
});

export const EINHEIT_WORT = Object.freeze({ stueck: "Stück", meter: "Meter" });

/** D'où vient une quantité de postes (colonne « Herkunft »). */
export const POSTEN_WORT = Object.freeze({
  sicherungsposten: "Sicherungsposten (Postenplan)",
  ueberwachungsposten: "Überwachungsposten",
  absperrposten: "Absperrposten",
  handschalterposten: "Posten mit Handschalter",
});

/** L'état d'une ligne face au Lager (puce). */
export const LAGE_WORT = Object.freeze({
  gedeckt: "im Lager",
  teilweise: "reicht nicht",
  fehlt: "fehlt",
  nicht_zugeordnet: "nicht zugeordnet",
  mehrere_kandidaten: "Artikel wählen",
  einheit_passt_nicht: "Einheit passt nicht",
  angabe_fehlt: "Angabe fehlt",
  lager_unbekannt: "ohne Abgleich",
});
/** La couleur de la puce : classes de la maison. */
export const LAGE_CHIP = Object.freeze({
  gedeckt: "gruen", teilweise: "orange", fehlt: "orange", nicht_zugeordnet: "orange", mehrere_kandidaten: "orange",
  einheit_passt_nicht: "orange", angabe_fehlt: "grau", lager_unbekannt: "grau",
});

/** Comment l'article a été trouvé. */
export const WEG_WORT = Object.freeze({
  manuell: "von Hand zugeordnet",
  tabelle: "über die Zuordnungstabelle",
  name: "über den Namen",
  kategorie: "über die Kategorie",
});

/** Les sources des règles, affichées à côté d'une position. */
export const QUELLE = Object.freeze({
  zentrale: "Stückliste des Projektierungsblattes: eine Zentrale je Warnsystem-Blatt, Projektierungsblatt der Firma",
  warngeber: "Stückliste des Projektierungsblattes: Zählung nach der geltenden Rechenregel (Standard: punktuelle Warnung, ein Warngeber je Richtung; auf Maschinen und bei fester Arbeitsstelle Länge des Warnbereichs ÷ Abstand); Modul 132.0118, Anhang 07: Warnsignal im ganzen Signalempfangsbereich mindestens 3 dB(A) über dem Störschall (BahnPraxis B 1/2016)",
  detektor: "Stückliste des Projektierungsblattes: Detektoren je Ein- und Ausschaltstelle nach dem gewählten Systemprofil; je Seite eine Einschaltstelle am Beginn der Annäherungsstrecke (Vordruck 132.0118V10, Tabelle 3.1)",
  sender: "Stückliste des Projektierungsblattes: bei technischer Einschaltung über Funk ein Sender je Ein- und Ausschaltstelle",
  handschalter: "Stückliste des Projektierungsblattes: je Einschaltstelle ein Handschalter (Vordruck 132.0118V10, 2.2 Nr. 5)",
  repeater: "Stückliste des Projektierungsblattes: Entfernung zur Zentrale gegen die Funkreichweite des Systemprofils",
  kabel: "Stückliste des Projektierungsblattes: geometrische Länge (Warngeberkette und Strecke bis zur Zentrale), ohne Reserve",
  atws_strecke: "Länge der Arbeitsstelle nach Abschnitt 1 des Sicherungsplans; das Lager führt ATWS in Metern (Material-Stammdaten)",
  fa_meter: "betroffener Bereich des Nachbargleises zuzüglich Überstand an beiden Enden",
  fa_element: "Länge ÷ Länge eines Elements",
  fa_pfosten: "Länge ÷ Pfostenabstand, plus ein Pfosten",
  sh2: "je Ende der Sperrung eine Wärterhaltscheibe; maßgebend ist die Betra",
  el6: "Signalbuch Ril 301.1001, El 6 an den Enden des ausgeschalteten Abschnitts; maßgebend ist die Betra",
  lf: "Signalbuch Ril 301, Modul 301.0501",
  magnet: "Gleismagnete nach Vorgabe der Betra bzw. Ril 483.0101A01",
  posten: "Anzahl der Posten aus dem Plan × Stück je Posten (Angabe der Firma, keine öffentliche Quelle)",
  postenHaus: "Anzahl der Posten aus dem Plan × Stück je Posten (Vorgabe des Hauses)",
  jeWarngeberHaus: "Anzahl der Warngeber aus dem Plan × Stück je Warngeber (Vorgabe des Hauses)",
  eingabe: "Eingabe des Planers",
  weitere: "Liste einer anderen Berechnung des Dossiers",
  offen: "keine Berechnung im Plan, keine öffentliche Quelle",
  reserve: "Angabe der Firma, keine öffentliche Quelle; Voreinstellung 0",
});
