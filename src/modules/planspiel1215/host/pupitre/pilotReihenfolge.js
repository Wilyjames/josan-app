// ============================================================
//  L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221) — concept 17.1 « Ordre de réalisation » : les lots L0 à L7, leur livrable
//  et leur validation avant d'élargir, mot pour mot traduits du concept (docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md §17.1).
//  PUR, texte seulement : AUCUN état « fertig » n'est affirmé (aucune source ne le mesure) ; l'écran dit « nicht gelesen ».
// ============================================================
export const REIHENFOLGE = Object.freeze([
  Object.freeze({ los: "L0", name: "Verlässliche Messungen",
    liefert: "Einheiten, Quellen, Zeitfenster und Lesestand. Die sechs Versuche nachgestellt. Den Abgleich Q6 korrigieren und unbelegte Schlüsse entfernen.",
    pruefen: "Jede Zahl führt zu ihrer Grundlage. Kein Verlust aus einer fehlenden Messung abgeleitet. Jede Abweichung des Audits ist auf der Kandidatenversion nachgestellt oder erklärt." }),
  Object.freeze({ los: "L1", name: "Abhängigkeiten",
    liefert: "Einsatz-Dossier und datierte Beziehungen zwischen Posten, Personen und Ressourcen. Gemeinsame Zeitabschnitte für die Warnungen.",
    pruefen: "Vom Posten zur Ressource und zurück dieselben Abhängigkeiten. Die getrennten Stunden stimmen mit dem Detail überein." }),
  Object.freeze({ los: "L2", name: "Machbarkeit",
    liefert: "Gemeinsame Zuteilung, datierte Baustelle anlegen, Material zusammenzählen, Personen je Nacht und Mobilität auf der Kopie prüfen.",
    pruefen: "Die Varianten SI/SA, verstreute Tage, Betten und Funkgeräte geben die erwarteten Ergebnisse. Keine echte Handlung." }),
  Object.freeze({ los: "L3", name: "Wege",
    liefert: "Zugang aus den bestehenden Bildschirmen, persönliche Prioritäten, Vergleich auf Computer und Telefon.",
    pruefen: "Jede Rolle findet dasselbe Dossier mit dem erlaubten Detail und kommt zum Ausgangspunkt zurück." }),
  Object.freeze({ los: "L4", name: "Suche nach einem Ziel",
    liefert: "Ziel, geschützte Zusagen, Varianten, Grenzkosten und Folgen für die anderen Baustellen.",
    pruefen: "Die Pläne aus Kapitel 09 sind prüfbar. Die entscheidenden Annahmen und die Posten ohne Lösung sind sichtbar." }),
  Object.freeze({ los: "L5", name: "Widerstandskraft",
    liefert: "Wegfall von Ressourcen, letzte nützliche Zeitpunkte, Ausweichlösung und Kosten nach der Buchung.",
    pruefen: "Der Verlust eines Fahrzeugs, eines Betts oder einer Person zeigt die betroffenen Zusagen und unabhängige Alternativen." }),
  Object.freeze({ los: "L6", name: "Gedächtnis",
    liefert: "Entscheidungen verbunden mit Handlungen, Beobachtungen und wirtschaftlichen Ergebnissen. Nachspielen, Prognosen und Korrekturen.",
    pruefen: "Ein zweiter Verantwortlicher findet das Dossier. Ein Klick ohne Ausführung bekommt keinen Gewinn. Verglichene Zeiträume sind gleich ausgerichtet." }),
  Object.freeze({ los: "L7", name: "Selbstständigkeit des neuen Wegs",
    liefert: "Kontrollierte Ausweitung auf erlaubte Gesten, Überwachung, Einspruch, Wiederaufnahme und Stopp je Bereich.",
    pruefen: "Rechte, Quellen, Fristen, Ablehnungen und Wiederaufnahmen geprüft. Lohn und Belege für Kraftstoff geschützt." }),
]);
export const REIHENFOLGE_SATZ = "Die Teams können parallel arbeiten, sobald Eingaben und erwartete Ergebnisse feststehen. Die Reihenfolge legt weder Budget noch Dauer fest.";
