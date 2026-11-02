// ============================================================
//  Unterweisung — Teamleiter.
//  Wortlaut 18.07 : il coordonne et surveille TOUT (objectifs jour et
//  semaine, s'assure que toutes les Anfragen recoivent reponse, taches
//  bidirectionnelles avec la GF, escalades LN et Bestatigungen).
// ============================================================
export default {
  rolle: "teamleiter",
  titel: "Teamleiter",
  ic: "🎯",
  farbe: "#A2622F",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Der Teamleiter sorgt dafür, dass in jeder Abteilung die Arbeit vorankommt: er setzt Ziele, verteilt Aufgaben, sieht nach, was hängt, und holt zurück, was liegen bleibt. Dieses Heft nennt die Pflichten, die an dieser Übersicht hängen.",
  gilt: "alle Mitarbeiter mit dem Profil Teamleiter, auch vertretungsweise.",
  sous: "Ziele setzen, Aufgaben verteilen, nachhalten. Und niemanden mit einer offenen Frage stehen lassen.",
  coverBild: "uwd__teamleiter__koord",
  coverLegende: "Das Koordinations-Cockpit, Startbildschirm des Teamleiters.",

  daten: [
    ["Aufgaben aller Abteilungen mit Frist und Fortschritt", "Nachhalten, Umverteilen, Entlasten."],
    ["Ziele je Tag und Woche", "Messen, ob die Abteilungen ihre Arbeit schaffen."],
    ["Leistung und Auslastung einzelner Profile", "Planung der Kapazität, nicht Bewertung von Personen."],
  ],

  siehtMehr: [
    "Du siehst die Arbeitslage aller Abteilungen, also auch, wer hinterherhängt.",
    "Du siehst den Verlauf, also wer was wann getan hat.",
    "Du siehst Stellungnahmen und die Zuverlässigkeit von Mitarbeitern.",
  ],

  pflichten: [
    {
      titel: "Koordination",
      sub: "der Überblick ist deine Arbeit, nicht dein Komfort",
      lead: true,
      txt: "Das Koordinations-Cockpit sammelt, was in der ganzen Anwendung offen ist: unbeantwortete Anfragen, fehlende Nachweise, überfällige Aufgaben. Es zeigt Zustände, die einzeln harmlos aussehen und zusammen einen Rückstand ergeben.",
      breitBild: ["uwd__teamleiter__koord", "Koordination: was in allen Abteilungen offen ist."],
      punkte: [
        "Sieh das Cockpit jeden Morgen durch, bevor du eigene Aufgaben verteilst.",
        "Was seit mehr als zwei Tagen offen ist, sprichst du an. Nicht als Vorwurf, sondern als Frage, was fehlt.",
        "Eine Anfrage eines Mitarbeiters, die niemand beantwortet hat, ist dein Fall. Sie darf nicht zwischen zwei Abteilungen liegen bleiben.",
      ],
    },
    {
      titel: "Aufgaben verteilen",
      sub: "eine Aufgabe ohne Frist ist ein Wunsch",
      breitBild: ["uwd__teamleiter__todosall", "Alle Aufgaben, über alle Abteilungen hinweg."],
      punkte: [
        "Jede Aufgabe bekommt einen Empfänger, ein Ziel und ein Datum. Ohne Datum ist sie nicht nachhaltbar.",
        "Schreibe die Aufgabe so, dass sie ohne Rückfrage verstanden wird: was, für welche Baustelle, bis wann.",
        "Weist die Geschäftsführung dir eine Aufgabe zu, antwortest du mit deiner Planung, nicht mit einem Ja.",
        "Verteile nicht um, ohne es demjenigen zu sagen, dem du sie wegnimmst.",
      ],
      frist: "eine zugewiesene Aufgabe bekommt am selben Tag ein Datum, eine übernommene Aufgabe am selben Tag eine Rückmeldung.",
    },
    {
      titel: "Ziele und Überwachung",
      sub: "messen, was der Betrieb wirklich schafft",
      breitBild: ["uwd__teamleiter__ziele", "Ziele je Tag und Woche."],
      punkte: [
        "Setze Ziele, die man am Abend prüfen kann. „Mehr Nachweise“ ist kein Ziel, „alle Nachweise der Vorwoche hochgeladen“ schon.",
        "Prüfe den Fortschritt der zugewiesenen Aufgaben regelmäßig, nicht nur am Monatsende.",
        "Ein Ziel, das dreimal verfehlt wird, ist entweder falsch gesetzt oder es fehlen Mittel. Sprich darüber, statt es zu wiederholen.",
      ],
      breitBild2: ["uwd__teamleiter__ueberwachung", "Überwachung: Fortschritt der zugewiesenen Aufgaben."],
    },
    {
      titel: "Eskalation",
      sub: "wann du eingreifst, und wie",
      txt: "Du greifst ein, wenn eine Abteilung eine Frist reißt, die andere blockiert: fehlende Nachweise, offene Bestätigungen, unbeantwortete Anträge, gesperrte Mitarbeiter.",
      tabelle: {
        kopf: ["Lage", "Dein Schritt"],
        zeilen: [
          ["Ein Leistungsnachweis fehlt seit mehr als einer Woche", "LN-Management einschalten, Sakra ansprechen, Aufgabe mit Datum setzen."],
          ["Bestätigungen bleiben offen, die Baustelle beginnt morgen", "Einsatzleitung ansprechen, notfalls selbst telefonieren lassen."],
          ["Ein Antrag liegt zwei Tage unbeantwortet", "zuständiges Profil ansprechen, Frist setzen."],
          ["Ein Mitarbeiter ist wegen eines Scheins gesperrt", "Verwaltung ansprechen, Ersatzplanung mit der Einsatzleitung klären."],
          ["Zwei Abteilungen widersprechen sich", "Verlauf lesen, dann entscheiden lassen, wer zuständig ist. Nicht selbst überschreiben."],
        ],
      },
    },
  ],

  grenzen: [
    "Selbst planen, freigeben oder abrechnen, wo ein anderes Profil zuständig ist. Du hältst nach, du ersetzt niemanden.",
    "Einträge anderer Abteilungen überschreiben, statt sie zu korrigieren zu lassen.",
    "Zugänge und Rollen ändern. Das ist Sache des Administrators, gemeinsam mit der Geschäftsführung.",
    "Löhne, Beträge oder Verträge ändern.",
    "Eine Zuverlässigkeits-Entscheidung treffen, ohne den Fall und die Darstellung des Betroffenen gelesen zu haben.",
  ],

  meldewege: [
    ["Eine Abteilung schafft ihre Arbeit dauerhaft nicht", "Geschäftsführung, mit Zahlen aus der Überwachung."],
    ["Widerspruch zwischen zwei Abteilungen", "Verlauf lesen, dann die zuständige Stelle entscheiden lassen."],
    ["Ein Profil hat zu wenige oder zu viele Rechte", "Administrator, gemeinsam mit der Geschäftsführung."],
  ],

  fristen: [
    ["Koordinations-Cockpit durchsehen", "jeden Morgen"],
    ["Aufgabe mit Datum versehen", "am Tag der Zuweisung"],
    ["Rückmeldung auf eine zugewiesene Aufgabe", "am selben Tag"],
    ["Offener Punkt älter als zwei Tage", "ansprechen"],
    ["Ziele der Woche setzen", "montags"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Was steht seit mehr als zwei Tagen offen?",
    "Hat jede Anfrage eines Mitarbeiters eine Antwort bekommen?",
    "Sind alle zugewiesenen Aufgaben mit einem Datum versehen?",
    "Welche Baustelle beginnt morgen ohne vollständige Besetzung?",
    "Gibt es einen Rückstand, der eine andere Abteilung blockiert?",
  ],

  fragen: [
    "Was unterscheidet deine Rolle von der Einsatzleitung?",
    "Warum braucht jede Aufgabe ein Datum?",
    "Ein Antrag eines Mitarbeiters liegt seit drei Tagen unbeantwortet. Was tust du?",
    "Wie formulierst du ein Ziel, das man am Abend prüfen kann?",
    "Zwei Abteilungen tragen widersprüchliche Angaben ein. Was ist dein erster Schritt?",
    "Darfst du eine Planung selbst ändern, wenn du einen Fehler siehst?",
    "Was tust du, wenn ein Leistungsnachweis seit einer Woche fehlt?",
    "Welche Daten siehst du, die andere Profile nicht sehen, und was folgt daraus?",
    "Wann schaltest du die Geschäftsführung ein?",
    "Warum senkt das Nennen eines Namens in einer Stellungnahme keine Kennzahl?",
  ],
};
