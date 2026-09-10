// ============================================================
//  Unterweisung — Einsatzleitung.
//  Ce profil decide de la semaine des autres : il planifie, relance les
//  confirmations, controle la realisation, repond aux demandes. C'est aussi
//  lui qui tranche la Schuldfrage d'une Stellungnahme, donc le heft insiste
//  sur le motif obligatoire et sur la reversibilite de la decision.
// ============================================================
export default {
  rolle: "einsatzleiter",
  titel: "Einsatzleitung",
  ic: "🧭",
  farbe: "#2E6B5E",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Einsatzleitung entscheidet, wer wann wohin fährt. Jede Zeile im Wochenplan wird für einen Menschen zu einem Arbeitstag, für den Kunden zu einer Leistung und für die Buchhaltung zu einer Stunde. Dieses Heft nennt die Pflichten, die daran hängen.",
  gilt: "alle Mitarbeiter mit dem Profil Einsatzleitung, auch vertretungsweise.",
  sous: "Planen, bestätigen lassen, kontrollieren, entscheiden. Und jede Entscheidung begründen.",
  coverBild: "uwd__einsatzleiter__plan",
  coverLegende: "Der Wochenplan, Startbildschirm der Einsatzleitung.",

  daten: [
    ["Verfügbarkeit, Abwesenheit und Qualifikation jedes Mitarbeiters", "Planung ohne Sperren und ohne Ruhezeitverstoß."],
    ["Bestätigungen, Absagen und deren Gründe", "Nachweis, dass die Besetzung gesichert war."],
    ["Stellungnahmen zu Vorfällen auf Baustellen", "Klärung, und im Einzelfall Entscheidung über die Schuldfrage."],
  ],

  siehtMehr: [
    "Du siehst die Verfügbarkeit, die Absagegründe und die Abwesenheiten aller Mitarbeiter.",
    "Du siehst Sperren, die aus abgelaufenen Scheinen entstehen, und damit indirekt Gesundheits- und Qualifikationsdaten.",
    "Du siehst Vorfälle und Stellungnahmen, die den Ruf eines Menschen berühren.",
  ],

  pflichten: [
    {
      titel: "Der Wochenplan",
      sub: "planen heißt, für andere entscheiden",
      lead: true,
      txt: "Der Plan ist die einzige Quelle. Was dort steht, gilt für die Baustelle, für den Lohn und für die Abrechnung. Eine Absprache am Telefon, die nicht im Plan landet, hat nie stattgefunden.",
      breitBild: ["uwd__einsatzleiter__plan", "Der Wochenplan mit Planungsqualität, Entfernungs-Matrix und den Baustellen der Woche."],
      punkte: [
        "Prüfe vor dem Senden die Hinweise der Planungsqualität: fehlende Scheine, Schichten über zehn Stunden, Ruhezeiten unter elf Stunden. Sie stehen dort, damit niemand sie nachträglich sucht.",
        "Trage Treffpunkt, Uhrzeit, Ansprechpartner und A-Nummer vollständig ein. Was du weglässt, fragt am nächsten Morgen jemand telefonisch nach.",
        "Plane niemanden, der als nicht verfügbar gemeldet ist, ohne mit ihm zu sprechen. Sein Name bleibt sonst rot, und die Baustelle ist nicht wirklich besetzt.",
        "Eine geänderte Schicht ist eine neue Zusage: nach jeder Änderung von Zeit oder Ort braucht es die Bestätigung des Mitarbeiters erneut.",
      ],
      frist: "Der Plan der kommenden Woche geht spätestens am Donnerstag der laufenden Woche hinaus, Änderungen unverzüglich.",
    },
    {
      titel: "Bestätigungen",
      sub: "ein roter Name ist eine offene Baustelle",
      txt: "Ein Mitarbeiter, der nicht geantwortet hat, ist nicht eingeplant, sondern nur vorgesehen. Seine Stunden zählen nicht, und niemand weiß, ob er kommt.",
      breitBild: ["uwd__einsatzleiter__unbest", "Der Bildschirm Bestätigungen: wer fehlt, seit wann, und wie oft erinnert wurde."],
      punkte: [
        "Arbeite die Liste der offenen Bestätigungen täglich durch, nicht erst am Freitag.",
        "Erinnere über die App, damit die Erinnerung datiert ist. Ein Anruf allein hinterlässt keine Spur.",
        "Kommt eine Antwort über WhatsApp, prüfe sie, bevor du den Plan aktualisierst. Die App und der Messenger dürfen nicht zwei verschiedene Wahrheiten tragen.",
        "Eine Absage mit Grund ist eine brauchbare Information, keine Unverschämtheit. Suche Ersatz, statt zu diskutieren.",
        "Nachträgliche Bestätigung nach dem Ende einer Schicht kannst nur du eintragen. Tu es zeitnah, sonst fehlt die Stunde im Lohn.",
      ],
    },
    {
      titel: "Durchführung und Ist-Zeiten",
      sub: "was wirklich passiert ist",
      txt: "Nach der Schicht zählt nicht der Plan, sondern die Wirklichkeit. Die Durchführung ist der Ort, an dem beides zusammenkommt.",
      breitBild: ["uwd__einsatzleiter__durchfuehrung", "Durchführung: Anwesenheit, Ausfälle, gemeldete Ist-Zeiten."],
      punkte: [
        "Prüfe die gemeldeten Ist-Zeiten. Abweichungen über fünfzehn Minuten brauchen deine Bestätigung, bevor sie in den Lohn laufen.",
        "Bestätigst du eine Zeit, bestätigst du eine Tatsache. Frage nach, wenn dir etwas unwahrscheinlich erscheint, statt stillschweigend zu korrigieren.",
        "Trage Ausfälle, Stornierungen und Ersatz am selben Tag ein. Ein Tag, der zwei Wochen später korrigiert wird, trifft eine bereits abgeschlossene Abrechnung.",
        "Ein Problem, das ein Mitarbeiter meldet, bekommt eine Antwort. Auch dann, wenn die Antwort lautet, dass sich nichts ändern lässt.",
      ],
    },
    {
      titel: "Anträge und Abwesenheiten",
      sub: "jede Anfrage bekommt eine Antwort, und jede Ablehnung ihren Grund",
      breitBild: ["uwd__einsatzleiter__antr", "Die Anträge der Mitarbeiter, mit Status und Verlauf."],
      punkte: [
        "Beantworte Anträge am selben Arbeitstag, auch wenn die Antwort eine Rückfrage ist. Ein unbeantworteter Antrag erzeugt einen Anruf, dann einen zweiten, dann Misstrauen.",
        "Urlaub, der bereits geplante Schichten berührt, gibst du erst frei, wenn Ersatz möglich ist. Die Freigabe ist deine Entscheidung, die Bearbeitung bleibt bei der Verwaltung.",
        "Lehnst du ab, schreibe warum. Ein Nein ohne Grund erzeugt keine Ruhe, sondern eine Wiederholung.",
        "Krankmeldungen nimmst du entgegen und planst um. Die Bescheinigung ist Sache der Verwaltung, nicht deine.",
      ],
      frist: "Antrag beantworten am selben Arbeitstag, Krankmeldung sofort einplanen.",
    },
  ],

  grenzen: [
    "Im Namen eines Mitarbeiters bestätigen oder absagen, außer als nachträgliche Eintragung, die als solche erkennbar ist.",
    "Ist-Zeiten eines abgeschlossenen Monats ändern. Das läuft über die Klärung der Lohnbuchhaltung.",
    "Leistungsnachweise annehmen oder ablehnen. Das ist Sache des LN-Managements.",
    "Beträge für Kraftstoff freigeben. Das ist Sache des Kraftstoff-Bereichs.",
    "Dokumente, Scheine oder medizinische Unterlagen bearbeiten. Das ist Sache der Verwaltung.",
    "Eine Sperre umgehen, die aus einem abgelaufenen Schein entsteht. Sie wird gehoben, nicht übergangen.",
  ],

  meldewege: [
    ["Fehlender oder abgelaufener Schein blockiert die Planung", "Verwaltung, sofort."],
    ["Fahrzeug fehlt oder ist defekt", "Fuhrpark, mit Datum und Baustelle."],
    ["Leistungsnachweis kommt nicht", "LN-Management, es fordert beim Sakra an."],
    ["Vorfall auf der Baustelle", "Stellungnahme anlegen, mit Baustelle und Betreff."],
  ],

  fristen: [
    ["Wochenplan senden", "spätestens Donnerstag für die kommende Woche"],
    ["Planänderung mitteilen", "unverzüglich, mit erneuter Bestätigung"],
    ["Offene Bestätigungen nachfassen", "täglich"],
    ["Antrag eines Mitarbeiters beantworten", "am selben Arbeitstag"],
    ["Ist-Zeiten prüfen und bestätigen", "innerhalb von zwei Arbeitstagen"],
    ["Ausfall oder Stornierung eintragen", "am selben Tag"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Wie viele Bestätigungen sind offen, und seit wann?",
    "Steht für morgen jede Baustelle vollständig besetzt?",
    "Sind alle Anträge von gestern beantwortet?",
    "Sind die Ist-Zeiten der letzten Tage geprüft?",
    "Gibt es Warnungen der Planungsqualität, die ich übergangen habe?",
    "Gibt es Stellungnahmen ohne Entscheidung, die auf mich warten?",
  ],

  fragen: [
    "Warum zählt ein nicht bestätigter Mitarbeiter nicht als eingeplant?",
    "Was tust du, wenn eine Bestätigung über WhatsApp kommt und im Plan etwas anderes steht?",
    "Ab welcher Abweichung müssen Ist-Zeiten von dir bestätigt werden?",
    "Ein Mitarbeiter beantragt Urlaub, der zwei geplante Schichten berührt. Wie gehst du vor?",
    "Warum muss jede Ablehnung einen Grund tragen?",
    "Was tust du, wenn ein Schein abgelaufen ist und die Planung sperrt?",
    "Was passiert mit der Zuverlässigkeits-Kennzahl, wenn du jemanden in einer Stellungnahme nennst?",
    "Wann darfst du eine Schicht nachträglich bestätigen, und was ist dabei zu beachten?",
    "Welche Entscheidungen gehören ausdrücklich nicht zu deinem Profil?",
    "Du änderst die Uhrzeit einer Schicht um zwei Stunden. Was ist danach nötig?",
  ],
};
