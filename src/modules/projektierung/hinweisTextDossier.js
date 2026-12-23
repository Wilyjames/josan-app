// ============================================================
//  PROJEKTIERUNG · LES MOTS DU CYCLE DE VIE D'UN DOSSIER
//
//  Textes d'ÉCRAN, en allemand (ils passent par `tt()`), pour ce que portent
//  `dossier.js` (reprise d'une lecture, modèle, versions), `dossierVergleich.js`
//  (comparaison) et les écrans DossierListe, RegelwerkEditor, VersionVergleich.
//  Une phrase ne porte aucune valeur : la voie, le champ et les valeurs
//  s'affichent à côté d'elle.
//
//  À ÉTALER par l'intégrateur :
//    · `DOSSIER_TEXT`  dans HINWEIS_TEXT (hinweisText.js) — les alertes
//      « non repris de la lecture précédente » que `hinweiseVon` rend ;
//    · le reste est lu directement par les fichiers du dossier.
//
//  Banc : __tests__/dossierVergleich.test.js (chaque paramètre a son libellé).
// ============================================================

/** Les alertes de `uebernahmeHinweise` (dossier.js), et les raisons des éléments non repris. */
export const DOSSIER_TEXT = Object.freeze({
  uebernahme_formular_geaendert: "Von Hand ergänzte Angaben des Sicherungsplans wurden durch die neue Lesung ersetzt. Bitte vergleichen und bei Bedarf erneut eintragen.",
  uebernahme_formular_gleis_geaendert: "Von Hand ergänzte Angaben zu diesem Gleis wurden durch die neue Lesung ersetzt. Bitte vergleichen und bei Bedarf erneut eintragen.",
  uebernahme_formular_gleis_fehlt: "Ein von Hand erfasstes Gleis steht im neu gelesenen Sicherungsplan nicht. Bitte prüfen.",
  uebernahme_korrektur_gleis_fehlt: "Eine Eingabe der bisherigen Projektierung wurde nicht übernommen, das Gleis steht im neu gelesenen Sicherungsplan nicht mehr.",
  uebernahme_korrektur_gleis_geaendert: "Eine Eingabe der bisherigen Projektierung wurde nicht übernommen, das Gleis ist im neu gelesenen Sicherungsplan anders beschrieben.",
  uebernahme_angabe_gleis_fehlt: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, das Gleis steht im neu gelesenen Sicherungsplan nicht mehr.",
  uebernahme_angabe_gleis_geaendert: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, das Gleis ist im neu gelesenen Sicherungsplan anders beschrieben.",
  uebernahme_angabe_lage_geaendert: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, die Lage der Gleise oder der Arbeitsstelle hat sich geändert.",
  uebernahme_angabe_abschnitt1_geaendert: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, Abschnitt 1 des Sicherungsplans hat sich geändert.",
  uebernahme_angabe_text_geaendert: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, der Text in Abschnitt 2.12 hat sich geändert.",
  uebernahme_angabe_plan_geaendert: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, der Sicherungsplan hat sich geändert.",
  uebernahme_angabe_ausserhalb_regel: "Eine Angabe der bisherigen Projektierung wurde nicht übernommen, der Wert liegt außerhalb der Grenzen der Regel.",
  uebernahme_zeichnung_blatt_geaendert: "Die Zeichnung im Lageplan wurde nicht übernommen, das Projektierungsblatt hat sich geändert.",
  uebernahme_zeichnung_seite_geaendert: "Die Zeichnung im Lageplan wurde nicht übernommen, die Seite des Lageplans hat sich geändert.",
  uebernahme_quittung_hinweis_geaendert: "Eine Quittung wurde nicht übernommen, der Hinweis hat sich geändert und ist wieder offen.",
  uebernahme_quittung_hinweis_entfallen: "Eine Quittung wurde nicht übernommen, den Hinweis gibt es nicht mehr.",
  // Une valeur de feuille saisie à la main (dossier.js, blattWertSetzen) : elle se voit comme telle.
  blatt_wert_eingegeben: "Auf dem Blatt ist ein Wert von Hand eingegeben, er gilt statt der Berechnung.",
  // Refus de dossier.js qui peuvent s'afficher comme alerte.
  pruefliste_offen: "Die Prüfliste hat noch offene oder abweichende Punkte, die Planprüfung lässt sich nicht abschließen.",
  archiv_nur_lesen: "Eine frühere Version wird nur gelesen, an ihr wird nichts geändert.",
  blatt_unbekannt: "Dieses Blatt gibt es in der Projektierung nicht.",
  // Les signatures de la feuille (dossier.js, unterschriftSetzen).
  unterschrift_rolle_unbekannt: "Diese Zeile gibt es auf dem Projektierungsblatt nicht.",
  unterschrift_text_zu_lang: "Firma und Name dürfen höchstens 60 Zeichen lang sein.",
  unterschrift_datum_ungueltig: "Dieses Datum ist ungültig und wurde nicht übernommen.",
  unterschrift_bild_ungueltig: "Die Unterschrift konnte nicht übernommen werden. Bitte noch einmal unterschreiben.",
  punkte_ungueltig: "Diese Punkte wurden nicht übernommen: höchstens 40 Punkte in einem Abschnitt 1.",
  km_ungueltig: "Ein Kilometer ist nicht lesbar, zum Beispiel 35,300.",
  datum_ungueltig: "Das Datum ist nicht lesbar, bitte so eintragen: 19.11.2026.",
});

/** Les champs d'une feuille saisis à la main (dossier.js, BLATT_FELDER). */
export const BLATT_FELD_WORT = Object.freeze({
  warngeberLinks: "Warngeber linke Seite", warngeberRechts: "Warngeber rechte Seite", abstandM: "Abstand der Warngeber",
  zuschlagS: "Sicherheitszuschlag", raeumzeitS: "Räumzeit", zentraleOrt: "Aufbauort der Zentrale",
  vonLinks: "Von und Nach, linke Seite", nachRechts: "Von und Nach, rechte Seite",
  wandernd: "Wandernde Baustelle", besonderheiten: "Besonderheiten",
});

/** Les refus des gestes neufs de `dossier.js` (DOSSIER_FEHLER), en phrases. */
export const DOSSIER_FEHLER_SATZ = Object.freeze({
  nicht_quittiert: "Dieser Hinweis ist nicht quittiert.",
  version_unbekannt: "Diese Version des Dossiers gibt es nicht.",
  vorgaenger_fehlt: "Das bisherige Dossier fehlt, es wurde nichts übernommen.",
  anderer_sicherungsplan: "Die Datei gehört zu einem anderen Sicherungsplan, es wurde nichts übernommen.",
  gleicher_sicherungsplan: "Die Datei gehört zum selben Sicherungsplan, dafür gibt es die neue Lesung des Plans.",
  gleiche_id: "Das neue Dossier braucht eine eigene Kennung.",
  vergleich_unvollstaendig: "Zum Vergleich fehlt eine der beiden Versionen.",
});

/** Un libellé par paramètre de regelwerk.js (PARAMETER) et de
 *  weitereProjektierungen.js (PARAMETER_WEITERE). L'unité s'affiche à côté. */
export const PARAMETER_WORT = Object.freeze({
  sicherheitszuschlagS: "Sicherheitszuschlag",
  raeumzeitNglS: "Räumzeit im Nachbargleis",
  raeumzeitAglS: "Räumzeit im gewarnten Arbeitsgleis",
  raeumzeitMaxSipoS: "Höchste Räumzeit mit Sicherungsposten im nicht gesperrten Arbeitsgleis",
  raeumzeitMaxAtwsS: "Höchste Räumzeit mit ATWS im nicht gesperrten Arbeitsgleis",
  fristMinUeberwachungspostenS: "Kleinste Sicherheitsfrist mit Überwachungsposten",
  fristMaxUeberwachungspostenS: "Größte Sicherheitsfrist mit Überwachungsposten",
  fristMinBisDreiVersicherteS: "Kleinste Sicherheitsfrist bei bis zu drei Versicherten",
  asVerfahren: "Ermittlung der Annäherungsstrecke",
  stufeKmh: "Geschwindigkeitsstufe für die Annäherungsstrecke",
  laVerfahren: "Herabgesetzte Geschwindigkeit gilt",
  maschinenWarnanlageM: "Zuschlag zur Annäherungsstrecke bei maschineneigener Warnanlage",
  maschineneigeneWarnanlage: "Maschineneigene Warnanlage im nicht gesperrten Gleis",
  handschalterVerlaengerung: "Zuschlag bei Handschalter im nicht gesperrten Gleis",
  vMaxAbsperrpostenKmh: "Höchste Geschwindigkeit im Nachbargleis für Absperrposten",
  vMaxAglNichtGesperrtKmh: "Höchste Geschwindigkeit im nicht gesperrten Arbeitsgleis",
  abstandWarngeberM: "Abstand der Warngeber", abstandWarngeberMaschineM: "Abstand der Warngeber auf Maschinen",
  warngeberZaehlung: "Zählung der Warngeber",
  warngeberJeRichtungMin: "Warngeber je Richtung, mindestens",
  warnsignalpegelDbA: "Warnsignalpegel",
  warnsignalUeberStoerschallDb: "Warnsignal über dem Störschall, mindestens",
  faHoeheMinM: "Feste Absperrung: Mindesthöhe über Schienenoberkante",
  faElementLaengeM: "Feste Absperrung: Länge eines Elements",
  faPfostenAbstandM: "Feste Absperrung: Abstand der Pfosten",
  faUeberstandM: "Feste Absperrung: Überstand je Seite",
  lfBremswegM: "Lf-Signalisierung: Bremsweg der Strecke",
  lfEndeVersatzM: "Lf-Signalisierung: Versatz der Endscheibe Lf 3",
  // ── weitereProjektierungen.js ──
  sicherheitsraumNebenGleisM: "Sicherheitsraum neben dem Gleis, Breite",
  sicherheitsraumZwischenGleisenM: "Sicherheitsraum zwischen Gleisen, Breite",
  sicherheitsraumHoeheM: "Sicherheitsraum, Höhe",
  sicherheitsraumLueGrenzeM: "Abstand zur Gleismitte, unter dem Lü-Sendungen zu prüfen sind",
  faReduzierungM: "Feste Absperrung: Reduzierung des seitlichen Gleisbereichs",
  faAbstandMinM: "Feste Absperrung: Mindestabstand zur Gleismitte",
  faHolmMaxM: "Feste Absperrung: größte Holmlänge",
  faVMaxOhneWarnungKmh: "Feste Absperrung ohne Warnung: höchste Geschwindigkeit im Nachbargleis",
  faVMaxKmh: "Feste Absperrung: höchste Geschwindigkeit im Nachbargleis",
  faGleisabstandMinGbmM: "Feste Absperrung: Mindestgleisabstand bei Gleisbaumaschinen",
  faMobilFelderMin: "Mobile Feste Absperrung: Felder, mindestens",
  absperrpostenGleisbereichM: "Absperrposten: Mindestbreite des seitlichen Gleisbereichs",
  absperrpostenVersicherteJePosten: "Absperrposten: Versicherte je Posten",
  zwischenpostenMaxNichtGesperrt: "Zwischenposten je Richtung im nicht gesperrten Arbeitsgleis, höchstens",
  innenpostenMaxNichtGesperrt: "Sicherungsposten an der Arbeitsstelle im nicht gesperrten Arbeitsgleis, höchstens",
  innenpostenLaengePraxisM: "Übliche Länge der Arbeitsstelle für einen Innenposten",
  postenVerbindungM: "Reichweite der Sicht- und Hörverbindung zwischen Posten",
  sh2SicherheitsabstandM: "Sh 2: Sicherheitsabstand vor der Arbeitsstelle",
  querungFristMinS: "Gleisquerung: kleinste Sicherheitsfrist",
  kleingruppeMax: "Selbstsicherung: Versicherte, höchstens",
  kleingruppeFristMinS: "Selbstsicherung: kleinste Sicherheitsfrist",
  kleingruppeRaeumzeitMaxS: "Selbstsicherung: höchste Räumzeit",
  kleingruppeVMaxKmh: "Selbstsicherung: höchste Geschwindigkeit",
  tunnelVMaxNglKmh: "Tunnel ohne Nischen: höchste Geschwindigkeit im Nachbargleis",
  tunnelSfsVMaxNglKmh: "Tunnel an Strecken über 200 km/h: höchste Geschwindigkeit im Nachbargleis",
  sfsGrenzeKmh: "Grenze der Strecken mit hoher Geschwindigkeit",
  sfsNglOhneUnterbrechungMaxKmh: "Strecken über 200 km/h: höchste Geschwindigkeit im Nachbargleis ohne Arbeitsunterbrechung",
  oberleitungNennspannungKV: "Nennspannung der Oberleitung",
  erdungsgarniturenAnzahl: "Anzahl der Erdungsgarnituren",
});

/** Un libellé par réglage du dossier qui n'est pas un paramètre de règle. */
export const ANGABE_WORT = Object.freeze({
  planKmAbsteigend: "Kilometer fallen im Lageplan von links nach rechts",
  einschaltungWahl: "Einschaltung, wenn die BzS sie offen lässt",
  systemProfil: "Warnsystem",
  systemDetektor: "Detektor des Warnsystems",
  zentraleKm: "Standort der Zentrale",
  ausschaltstellen: "Ausschaltstellen",
  katastermaschine: "Arbeiten mit Katastermaschinen",
  kennzeichnung36: "Kennzeichnung der Warnbereichsgrenzen (Abschnitt 3.6)",
  gleisWerte: "Angaben zum Gleis",
  blattWerte: "Von Hand eingegebene Werte der Blätter",
  versicherte: "Versicherte an der Arbeitsstelle",
  posten: "Angaben zum Postenplan",
  faOeffnungen: "Öffnungen der Festen Absperrung",
  sperrung: "Sperrgrenzen aus der Betra",
  tunnel: "Tunnel",
  oberleitung: "Oberleitung",
  ort: "Lage der Arbeitsstelle",
  // ── les champs libres des autres chantiers du module (DOSSIER_ANGABEN_FREI) ──
  betra: "Angaben aus der Betra",
  aufbau: "Auf- und Abbau",
  akustik: "Akustik",
  lf: "Lf-Signalisierung",
  kalkulation: "Kalkulation",
  pruefliste: "Prüfliste",
  sonder: "Sonderfälle",
  fa: "Feste Absperrung",
  faAbschnitt1: "Abschnitt 1 für den Auf- und Abbau der Festen Absperrung",
  lfAbschnitt1: "Abschnitt 1 für Auf- und Abbau der Lf-Signale",
  bedarf: "Bedarf",
  handschalter: "Handschalter",
  wochenplan: "Wochenplan",
  einweisung: "Einweisung",
  streckenband: "Streckenband",
  austausch: "Austausch",
  manuell: "Manuelle Projektierung",
});

/** Les sous-champs des réglages composés, tels que l'écran les nomme. */
export const TEIL_WORT = Object.freeze({
  kmVon: "von km", kmBis: "bis km", nischen: "Nischen oder Sicherheitsraum", ausgeschaltet: "ausgeschaltet",
  schaltKmVon: "Schaltabschnitt von km", schaltKmBis: "Schaltabschnitt bis km", sperrKmVon: "Sperrung von km", sperrKmBis: "Sperrung bis km",
  faMitReduzierung: "mit Reduzierung", faAbstandGleismitteM: "Abstand zur Gleismitte", gbm: "Gleisbaumaschinen",
  seitlicherGleisbereichM: "seitlicher Gleisbereich", gleisabstandM: "Gleisabstand", nacht: "Arbeiten bei Dunkelheit",
  ueberwachungspostenAnzahl: "Überwachungsposten", km: "km", breiteM: "Breite",
});

/** Les valeurs à choix, en mots. */
export const WAHL_WORT = Object.freeze({
  tabelle: "nach amtlicher Tabelle", stufe: "nächste Geschwindigkeitsstufe, dann Formel", formel: "genaue Geschwindigkeit, Formel",
  durchgehend: "auf der ganzen Annäherungsstrecke", arbeitsstelle: "nur an der Arbeitsstelle (Langsamfahrstelle)",
  handschalter: "Sicherungsposten mit Handschalter", technisch: "technische Detektion", posten: "Sicherungsposten ohne Warnsystem",
  bahnhof: "Bahnhof", freie_strecke: "Freie Strecke", fest: "feste Arbeitsstelle", wandernd: "wandernde Arbeitsstelle", punktuell: "punktuelle Arbeitsstelle",
  warnsystem: "Warnsystem", postenplan: "Postenplan", feste_absperrung: "Feste Absperrung",
  aufstellregel: "nach Aufstellregel (Länge durch doppelten Abstand, aufgerundet, plus eins je Kette)", haus: "nach Regel des Hauses (Länge durch Abstand)",
});
export const JA_NEIN_WORT = Object.freeze({ ja: "ja", nein: "nein" });

/** Les mots de la comparaison de deux versions ou de deux lectures. */
export const VERGLEICH_WORT = Object.freeze({
  bereich: Object.freeze({
    plan: "Gelesener Sicherungsplan", eingaben: "Eingaben zu den Gleisen", optionen: "Einstellungen und Angaben", ergebnis: "Berechnetes Ergebnis",
  }),
  gleis: Object.freeze({ agl: "Arbeitsgleis", ngl: "Nachbargleis" }),
  // ── le plan lu ──
  betra: "Betra",
  inKraft: "In Kraft ab",
  ausserKraft: "Außer Kraft ab",
  ausgabe: "Ausgabe des Vordrucks",
  datei: "Datei",
  gleisNeu: "Gleis hinzugekommen",
  gleisWeg: "Gleis entfallen",
  gleisName: "Bezeichnung des Gleises",
  kmVon: "von km",
  kmBis: "bis km",
  massnahme: "Sicherungsmaßnahme",
  unter: "Zusatz zur Sicherungsmaßnahme",
  vZulKmh: "Zulässige Geschwindigkeit aus 2.8",
  vArbeitKmh: "Geschwindigkeit aus 2.9",
  fahrten: "Fahrten während der Arbeiten",
  gleisabstand: "Minimaler Gleisabstand aus 2.9",
  seitlicherGleisbereich: "Seitlicher Gleisbereich aus 2.9",
  faReduzierung: "Feste Absperrung mit Reduzierung des seitlichen Gleisbereichs",
  raeumzeitS: "Räumzeit",
  abschnitt1: "Abschnitt 1",
  ort: "Lage der Arbeitsstelle",
  arbeitsstelleArt: "Art der Arbeitsstelle",
  arbeitsstelleLaenge: "Länge der Arbeitsstelle",
  arbeitsstelleKmVon: "Arbeitsstelle von km",
  arbeitsstelleKmBis: "Arbeitsstelle bis km",
  betriebsstelle: "Betriebsstelle",
  strecke: "Strecke",
  beschaeftigte: "Anwesende Beschäftigte",
  raeumzeitText: "Räumzeit im Arbeitsgleis",
  maschinen: "Maschinen und Störschallpegel",
  text: "Text in Abschnitt",
  sicherungsunternehmen: "Sicherungsunternehmen",
  anlagen: "Anlagen des Sicherungsplans",
  // ── le résultat calculé ──
  projektierungNoetig: "Projektierung nötig",
  blaetterAnzahl: "Anzahl der Projektierungsblätter",
  blattNeu: "Projektierungsblatt hinzugekommen",
  blattWeg: "Projektierungsblatt entfallen",
  blatt: "Blatt",
  asLinks: "Annäherungsstrecke links",
  asRechts: "Annäherungsstrecke rechts",
  beginnLinks: "Beginn der Annäherungsstrecke links",
  beginnRechts: "Beginn der Annäherungsstrecke rechts",
  ausdehnung: "Länge der Arbeitsstelle im Blatt",
  frist: "Sicherheitsfrist",
  zuschlag: "Sicherheitszuschlag",
  raeumzeit: "Räumzeit",
  warngeber: "Warngeber gesamt",
  warngeberJeRichtung: "Warngeber je Richtung",
  warngeberSumme: "Warngeber aller Blätter",
  einschaltung: "Einschaltung",
  blattArt: "Art des Blatts",
  tabelle31: "Tabelle 3.1",
  sperrung: "Sperrung",
  festeAbsperrung: "Feste Absperrung",
  annaeherungsstrecke: "Annäherungsstrecke",
  signal: "Warnsignal",
  arbeitsunterbrechung: "Arbeitsunterbrechung",
  faLaenge: "Feste Absperrung: Länge",
  faElemente: "Feste Absperrung: Elemente",
  hinweisNeu: "Hinweis hinzugekommen",
  hinweisWeg: "Hinweis entfallen",
  // ── les tournures ──
  geaendert: "geändert von",
  auf: "auf",
  neu: "neu",
  entfaellt: "entfällt, bisher",
  eingabe: "Eingabe",
  keinUnterschied: "Kein Unterschied.",
});
