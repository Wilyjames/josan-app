// ============================================================
//  Unterweisung — Administrator.
//  Le seul profil qui porte System-Health, les acces, la matrice des droits,
//  le mode demo et le Speicher. Son heft parle surtout de gestes
//  irreversibles et de la trace qu'ils laissent.
// ============================================================
export default {
  rolle: "master",
  titel: "Administrator",
  ic: "👑",
  farbe: "#3A4A5E",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Der Administrator hält die Anwendung selbst in Ordnung: Zugänge, Rollen, Stammdaten, Protokoll, Speicher, Zustand des Systems. Fast alles, was hier getan wird, wirkt auf alle anderen gleichzeitig. Dieses Heft nennt die Vorsichtsregeln, die daran hängen.",
  gilt: "die Person, die das Profil Administrator führt, und ihre benannte Vertretung.",
  sous: "Zugänge, Rechte, Stammdaten, Protokoll und Systemzustand. Alles wirkt sofort auf alle.",
  coverBild: "uwd__master__stamm",
  coverLegende: "Stammdaten: die einzige Quelle für Funktionen, Sätze, Pausen und Regeln.",

  daten: [
    ["Zugänge, Rollen und Rechte aller Profile", "Zugriffssteuerung."],
    ["Stammdaten: Funktionen, Sätze, Zuschläge, Pausen, Regeln", "Grundlage jeder Berechnung im Haus."],
    ["vollständiges Protokoll aller Entscheidungen", "Nachvollziehbarkeit."],
    ["Systemzustand, Speicherbelegung, Dateien", "Betrieb der Anwendung."],
  ],

  siehtMehr: [
    "Du hast Zugriff auf jeden Bildschirm, also auch auf Löhne, Dokumente und medizinische Hinweise, die du für deine Aufgabe fast nie brauchst.",
    "Du kannst Rechte anderer ändern, also auch deine eigenen.",
    "Du siehst Dateien aller Abteilungen im Speicher.",
  ],

  pflichten: [
    {
      titel: "Zugänge und Rollen",
      sub: "die Tür, und wer sie öffnet",
      lead: true,
      txt: "Ein Zugang ist keine Gefälligkeit, sondern eine Zuordnung von Verantwortung. Wer einen Zugang hat, handelt unter seinem Namen, und alles, was er tut, wird ihm zugerechnet.",
      punkte: [
        "Richte einen Zugang erst ein, wenn Funktion und Beginn feststehen, und sperre ihn am letzten Arbeitstag.",
        "Vergib die Rechte der Aufgabe, nicht die des Vertrauens. Ein Profil, das mehr sieht als es braucht, ist ein Risiko ohne Nutzen.",
        "Rechteänderungen werden mit der Geschäftsführung oder der Teamleitung abgestimmt und bleiben im Protokoll sichtbar.",
        "Ein geteilter Zugang ist ausgeschlossen. Vertretung heißt eigener Zugang mit den Rechten der Vertretung, befristet.",
      ],
      frist: "Sperrung am letzten Arbeitstag, Einrichtung spätestens am ersten.",
    },
    {
      titel: "Stammdaten",
      sub: "eine Zeile hier verändert jede Rechnung dort",
      breitBild: ["uwd__master__stamm", "Stammdaten: Funktionen, Sätze, Pausenregel, Schreibrechte."],
      punkte: [
        "Ändere Sätze, Zuschläge oder Pausenregeln nie ohne Rücksprache mit der Lohnbuchhaltung. Sie rechnen ab dem Moment der Änderung anders.",
        "Prüfe vor einer Änderung, welcher Monat bereits abgeschlossen ist. Was abgerechnet ist, darf nicht rückwirkend anders bewertet werden.",
        "Trage Änderungen mit einem Grund ein, auch wenn kein Feld ihn verlangt. Der Grund gehört in die Notiz oder in eine Mitteilung an die betroffene Abteilung.",
        "Die Schreibrechte auf den Wochenplan sind eine Regel des Hauses, keine Einstellung nach Bauchgefühl. Sie wird gemeinsam mit der Geschäftsführung oder der Teamleitung festgelegt.",
      ],
    },
    {
      titel: "Protokoll und Systemzustand",
      sub: "nachsehen, bevor jemand behauptet",
      breitBild: ["uwd__master__verlauf", "Verlauf: wer hat was wann getan."],
      punkte: [
        "Bei jedem Streit über eine Eintragung gilt zuerst das Protokoll, nicht die Erinnerung.",
        "Sieh den Systemzustand regelmäßig durch. Die Prüfungen dort melden Widersprüche, bevor sie zu falschen Zahlen werden.",
        "Ein Fehler, den du behebst, wird kurz beschrieben: was war falsch, was wurde geändert, wer war betroffen. Sonst wiederholt ihn der Nächste.",
      ],
      breitBild2: ["uwd__master__diagnose", "System-Health: die automatischen Prüfungen der Anwendung."],
    },
    {
      titel: "Daten, Dateien und Testumgebung",
      sub: "die Gesten, die man nicht zurücknimmt",
      breitBild: ["uwd__master__datencenter", "Datencenter: die Unterlagen des Hauses, nach Bereich geordnet."],
      punkte: [
        "Lösche nichts, was ein anderes Profil erzeugt hat, ohne dessen Bescheid. Ein gelöschter Nachweis ist eine verlorene Rechnung.",
        "Prüfe vor jeder größeren Handlung, in welcher Umgebung du arbeitest. Die Testumgebung enthält erfundene Daten, die echte Anwendung Menschen.",
        "Der Demo-Modus dient der Vorführung und der Schulung. Er wird danach wieder ausgeschaltet, und niemand arbeitet darin an echten Vorgängen.",
        "Vor jeder Sortierung im Speicher: erst sichern, dann löschen. Was weg ist, ist weg.",
      ],
      wichtig: ["Werksreset", "Ein Zurücksetzen entfernt alles, was eingegeben wurde, und behält, was eingestellt wurde. Es wird nur mit ausdrücklicher Freigabe der Geschäftsführung ausgeführt, nie zur Fehlersuche."],
    },
  ],

  grenzen: [
    "Fachliche Entscheidungen treffen: planen, Nachweise annehmen, Kraftstoff freigeben, Löhne festsetzen. Du hältst das Werkzeug instand, du führst nicht den Betrieb.",
    "Eigene Rechte erweitern, ohne dass es abgestimmt und protokolliert ist.",
    "Daten ansehen, die keine administrative Aufgabe verlangt, besonders Lohn, Dokumente und medizinische Hinweise.",
    "Einträge im Protokoll verändern oder entfernen.",
    "Zugänge auf Zuruf einrichten, ohne Bestätigung der Geschäftsführung oder der Verwaltung.",
  ],

  meldewege: [
    ["Verdacht auf unbefugten Zugriff", "sofort Geschäftsführung, Zugang sperren, Protokoll sichern."],
    ["Datenverlust oder Verdacht darauf", "sofort Geschäftsführung. Eine Verletzung des Schutzes personenbezogener Daten ist meldepflichtig, dafür zählen Stunden, nicht Tage."],
    ["Systemprüfung schlägt an", "Ursache suchen, betroffene Abteilung informieren, danach beschreiben, was behoben wurde."],
  ],

  fristen: [
    ["Zugang einrichten", "spätestens am ersten Arbeitstag"],
    ["Zugang sperren", "am letzten Arbeitstag"],
    ["Systemzustand durchsehen", "wöchentlich"],
    ["Verdacht auf Datenschutzverletzung melden", "sofort, ohne Verzug"],
    ["Änderung an Stammdaten ankündigen", "vor der Änderung, an die betroffene Abteilung"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Meldet der Systemzustand etwas Neues?",
    "Gibt es einen Zugang, der geschlossen gehört?",
    "Steht eine Rechteänderung ohne Begründung im Protokoll?",
    "Ist der Speicher in einem Zustand, der die nächste Woche übersteht?",
    "Arbeite ich gerade in der echten Anwendung oder in der Testumgebung?",
  ],

  fragen: [
    "Wann wird ein Zugang eingerichtet, und wann gesperrt?",
    "Warum ist ein geteilter Zugang auch bei einer Vertretung ausgeschlossen?",
    "Was prüfst du, bevor du einen Satz in den Stammdaten änderst?",
    "Wen informierst du vor einer Änderung, die auf den Lohn wirkt?",
    "Was gilt bei einem Streit über eine Eintragung: die Erinnerung oder das Protokoll?",
    "Unter welcher Bedingung darf ein Werksreset ausgeführt werden?",
    "Woran erkennst du, ob du in der echten Anwendung oder in der Testumgebung arbeitest?",
    "Was tust du bei Verdacht auf unbefugten Zugriff, in welcher Reihenfolge?",
    "Welche fachlichen Entscheidungen gehören ausdrücklich nicht zu deinem Profil?",
    "Darfst du deine eigenen Rechte erweitern? Begründe.",
  ],
};
