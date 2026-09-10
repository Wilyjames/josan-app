// ============================================================
//  Unterweisung — Lohnbuchhaltung.
//  Wortlaut : cloture au Kalendermonat ; le Buro a sa paie separee (deux
//  Nachweise, deux exports, deux comptes d'heures, et un jour d'Urlaub qui
//  ne compte jamais deux fois) ; export au format du Steuerberater ; une
//  correction sur un mois clos passe par la Klarung, avec motif.
// ============================================================
export default {
  rolle: "lohn",
  titel: "Lohnbuchhaltung",
  ic: "💶",
  farbe: "#2F6B7A",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Lohnbuchhaltung verwandelt Stunden in Geld. Was hier eingetragen wird, steht am Monatsende auf der Abrechnung eines Menschen und in der Meldung an das Finanzamt. Fehler treffen hier zuerst den Einzelnen, dann den Betrieb.",
  gilt: "alle Mitarbeiter mit dem Profil Lohnbuchhaltung, auch vertretungsweise.",
  sous: "Stunden prüfen, Monat schließen, exportieren. Und keine Zahl ändern, ohne zu wissen, wen sie trifft.",
  coverBild: "uwd__lohn__lohnauto",
  coverLegende: "Die automatische Lohnrechnung: Stunden, Zuschläge, Ergebnis.",

  daten: [
    ["Stunden, Zuschläge, Pausen, Sätze", "Berechnung der Abrechnung."],
    ["Abwesenheiten, Urlaub, Krankheit", "Fortzahlung und Kürzung."],
    ["Abrechnungen und Exporte", "Meldung an Steuerberater und Behörden."],
    ["Klärungsfälle aus abgeschlossenen Monaten", "nachträgliche Korrektur, mit Grund."],
  ],

  siehtMehr: [
    "Du siehst Löhne, Sätze und persönliche Verhältnisse, also die wirtschaftliche Lage jedes Einzelnen.",
    "Du siehst Abwesenheiten, aus denen sich Rückschlüsse auf Gesundheit ziehen lassen.",
  ],

  pflichten: [
    {
      titel: "Grundlagen prüfen, bevor gerechnet wird",
      sub: "die Rechnung ist nur so gut wie das, was die Woche geliefert hat",
      lead: true,
      txt: "Die Anwendung rechnet automatisch. Sie rechnet allerdings mit dem, was eingetragen wurde: fehlende Bestätigungen, offene Ist-Zeiten und nicht bestätigte Abweichungen erzeugen falsche Stunden, nicht falsche Formeln.",
      breitBild: ["uwd__lohn__lohnauto", "Automatische Lohnrechnung mit den Grundlagen der Woche."],
      punkte: [
        "Prüfe vor jedem Monatsschluss, ob offene Bestätigungen und ungeprüfte Ist-Zeiten übrig sind, und lasse sie klären, bevor du rechnest.",
        "Vergleiche Plan und Ist bei auffälligen Abweichungen. Eine ungewöhnliche Stundenzahl ist meist eine Meldung, die niemand bestätigt hat.",
        "Ändere Sätze und Zuschläge nie mitten in einem laufenden Monat, ohne dass die Geschäftsführung es entschieden hat.",
      ],
    },
    {
      titel: "Monatsschluss",
      sub: "nach dem Kalendermonat, nicht nach Gefühl",
      breitBild: ["uwd__lohn__lohnmonat", "Der Monat, Zeile für Zeile."],
      punkte: [
        "Der Abschluss folgt dem Kalendermonat. Was danach kommt, gehört in den nächsten Monat oder in die Klärung.",
        "Ein geschlossener Monat wird nicht still geöffnet. Kommt eine berechtigte Korrektur, läuft sie über die Klärung, mit Grund und mit Spur.",
        "Büro und Baustelle werden getrennt geführt: eigene Nachweise, eigene Exporte, eigene Stundenkonten. Ein Tag Urlaub darf nie in beiden zählen.",
        "Prüfe vor dem Export die Vollständigkeit: fehlt eine Person, fehlt ihr Geld.",
      ],
      frist: "Abschluss bis zum dritten Arbeitstag des Folgemonats, Export danach unverzüglich.",
    },
    {
      titel: "Export und Weitergabe",
      sub: "was das Haus verlässt, verlässt es einmal und richtig",
      breitBild: ["uwd__lohn__loehne", "Stundenlöhne und Vertragszustände."],
      punkte: [
        "Exportiere in das Format, das der Steuerberater erwartet, und prüfe die Datei, bevor du sie sendest.",
        "Versende Abrechnungen nur an die betroffene Person, nie an eine Gruppe und nie über einen privaten Kanal.",
        "Ein beendeter Vertrag wird ein letztes Mal gelesen, exportiert und bezahlt. Sein Stundensatz wird danach nicht mehr geändert.",
        "Was du exportierst, unterliegt dem Steuergeheimnis und dem Datenschutz. Eine Datei auf einem privaten Rechner ist ein Vorfall.",
      ],
    },
    {
      titel: "Klärung",
      sub: "der einzige richtige Weg in einen geschlossenen Monat",
      txt: "Ein Mitarbeiter, der eine Korrektur an einem bereits abgerechneten Tag meldet, hat oft recht. Der Weg ist die Klärung: sie trägt den Grund, sie eröffnet den Fall auf seinen Namen, und sie hinterlässt eine Spur.",
      punkte: [
        "Beantworte jeden Klärungsfall, auch wenn die Antwort eine Ablehnung ist, und schreibe den Grund.",
        "Eine berechtigte Korrektur wird im laufenden Monat ausgeglichen, nicht durch Umschreiben der Vergangenheit.",
        "Wiederholen sich dieselben Klärungen, liegt der Fehler weiter vorn: sprich mit der Einsatzleitung, nicht mit dem Einzelnen.",
      ],
      frist: "Klärungsfall beantworten innerhalb von drei Arbeitstagen.",
    },
  ],

  grenzen: [
    "Stunden selbst erfinden oder ohne Rücksprache ändern. Die Stunde gehört dem, der sie gearbeitet hat.",
    "Einen geschlossenen Monat still wieder öffnen.",
    "Einsätze planen, Nachweise annehmen oder Kraftstoff freigeben.",
    "Abrechnungen an andere Personen als die betroffene weitergeben.",
    "Sätze oder Zuschläge ohne Entscheidung der Geschäftsführung ändern.",
  ],

  meldewege: [
    ["Stunden fehlen oder sind unplausibel", "Einsatzleitung, mit Datum und Baustelle."],
    ["Wiederkehrende Klärungen aus derselben Quelle", "Teamleitung."],
    ["Fehler in einer bereits exportierten Datei", "sofort Geschäftsführung und Steuerberater."],
    ["Datei mit Lohndaten am falschen Ort", "sofort Geschäftsführung und Administrator."],
  ],

  fristen: [
    ["Grundlagen der Woche prüfen", "wöchentlich"],
    ["Monat abschließen", "bis zum dritten Arbeitstag des Folgemonats"],
    ["Export an den Steuerberater", "unverzüglich nach dem Abschluss"],
    ["Klärungsfall beantworten", "innerhalb von drei Arbeitstagen"],
    ["Abrechnung an den Mitarbeiter", "im Monat der Abrechnung"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Gibt es offene Bestätigungen oder ungeprüfte Ist-Zeiten für den laufenden Monat?",
    "Welche Klärungsfälle warten auf eine Antwort?",
    "Stimmen Büro und Baustelle getrennt, ohne doppelten Urlaubstag?",
    "Ist eine Abrechnung an eine falsche Adresse gegangen?",
  ],

  fragen: [
    "Warum rechnet die Anwendung richtig und das Ergebnis ist trotzdem falsch?",
    "Nach welchem Zeitraum schließt der Monat?",
    "Ein Mitarbeiter meldet eine Korrektur für einen bereits abgerechneten Tag. Welchen Weg nimmt sie?",
    "Warum werden Büro und Baustelle getrennt geführt?",
    "Wie stellst du sicher, dass ein Urlaubstag nicht zweimal zählt?",
    "Was prüfst du, bevor du eine Exportdatei versendest?",
    "An wen darf eine Abrechnung weitergegeben werden?",
    "Was geschieht mit dem Stundensatz eines beendeten Vertrags?",
    "Wann darfst du Sätze oder Zuschläge ändern?",
    "Dieselbe Klärung kommt jeden Monat. Mit wem sprichst du?",
  ],
};
