// ============================================================
//  Unterweisung — Verwaltung.
//  Le profil qui tient les pieces des personnes : Scheine obligatoires dont
//  l'expiration bloque la planification, formations, Urlaub (Ubertrag mort
//  le 30.03), documents medicaux (Art. 9 DSGVO), PSA. Defaut n°324 : une
//  categorie inconnue du catalogue condamne la fiche en silence, donc le
//  heft le dit.
// ============================================================
export default {
  rolle: "verwaltung",
  titel: "Verwaltung",
  ic: "🗂️",
  farbe: "#9A4E6B",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Verwaltung führt die Unterlagen der Menschen: Scheine, Schulungen, Urlaub, Gesundheitsnachweise, Schutzkleidung. Kaum ein anderes Profil arbeitet so nah an Daten, die besonders geschützt sind, und kaum eines hält so viele Fristen, von denen Einsätze abhängen.",
  gilt: "alle Mitarbeiter mit dem Profil Verwaltung, auch vertretungsweise.",
  sous: "Unterlagen, Fristen und Urlaub. Und ein besonders sorgfältiger Umgang mit dem, was niemanden sonst etwas angeht.",
  coverBild: "uwd__verwaltung__dokumente",
  coverLegende: "Dokumente und Scheine: wer ist planbar, und wessen Nachweis läuft ab.",

  daten: [
    ["Scheine, Prüfungen und ihre Ablaufdaten", "Planbarkeit, Nachweis gegenüber dem Auftraggeber."],
    ["Schulungen und Qualifikationen", "Einsatzfähigkeit."],
    ["Urlaubsansprüche, Übertrag, genommene Tage", "Urlaubskonto."],
    ["medizinische Unterlagen und Untersuchungen", "Eignung für bestimmte Funktionen. Besonders geschützte Daten."],
    ["Schutzkleidung und Ausrüstung je Person", "Ausstattung, Kosten."],
  ],

  siehtMehr: [
    "Du siehst Gesundheitsdaten. Sie gehören zu den besonderen Kategorien personenbezogener Daten und dürfen nur von dir und der Geschäftsführung eingesehen werden, und nur für die Frage der Eignung.",
    "Du siehst Ausweise, Nachweise und Verträge, also amtliche Dokumente einzelner Menschen.",
    "Du siehst, wer gesperrt ist, und aus welchem Grund.",
  ],

  pflichten: [
    {
      titel: "Dokumente und Scheine",
      sub: "mit Sperre hält ein abgelaufener Schein einen Menschen auf",
      lead: true,
      txt: "Ein Pflichtdokument, das abgelaufen oder ungeprüft ist, macht den Mitarbeiter für alle Funktionen unplanbar, wenn die Sperre eingeschaltet ist. Ohne Sperre ist es eine Erinnerung. Die Sperre ist gewollt, es schützt ihn und den Betrieb. Es bedeutet aber auch, dass eine vergessene Prüfung einen Menschen ohne Arbeit lässt.",
      breitBild: ["uwd__verwaltung__dokumente", "Übersicht aller Mitarbeiter und aller Dokumenttypen."],
      punkte: [
        "Sieh die Liste „läuft demnächst ab“ wöchentlich durch und kündige rechtzeitig an, was erneuert werden muss.",
        "Prüfe ein eingereichtes Dokument zeitnah. Ein ungeprüftes Pflichtdokument wirkt wie ein fehlendes.",
        "Legst du einen neuen Dokumenttyp an, wähle eine Kategorie aus dem Katalog. Ein Typ mit einer unbekannten Kategorie lässt sich nicht als Pflicht führen, und das fällt erst auf, wenn jemand deswegen nicht geplant werden kann.",
        "Wird jemand gesperrt, sage es der Einsatzleitung am selben Tag, damit sie umplanen kann.",
      ],
      frist: "Ablauflisten wöchentlich, Ankündigung spätestens vier Wochen vor Ablauf, Prüfung eines eingereichten Dokuments innerhalb von zwei Arbeitstagen.",
    },
    {
      titel: "Schulungen",
      sub: "Termine, die weit im Voraus stehen müssen",
      breitBild: ["uwd__verwaltung__schulungen", "Schulungen mit Ablaufdaten."],
      punkte: [
        "Plane Auffrischungen so, dass sie vor dem Ablaufdatum liegen, nicht danach.",
        "Stimme Termine mit der Einsatzleitung ab. Ein Schulungstag ist ein Tag ohne Baustelle.",
        "Trage Teilnahme und Nachweis am Tag der Schulung ein, nicht am Monatsende.",
      ],
    },
    {
      titel: "Urlaub",
      sub: "ein Konto, das im März einen Stichtag hat",
      breitBild: ["uwd__verwaltung__urlaubverw", "Urlaubskonten: Anspruch, Übertrag, genommene Tage."],
      punkte: [
        "Bearbeite Urlaubsanträge zeitnah. Berührt der Urlaub geplante Schichten, entscheidet die Einsatzleitung über die Freigabe, du führst das Konto.",
        "Der Übertrag aus dem Vorjahr verfällt am **30. März**. Weise die Betroffenen rechtzeitig darauf hin, statt es im April festzustellen.",
        "Ein Tag Urlaub darf nie zweimal zählen. Prüfe bei Mitarbeitern, die im Büro und auf der Baustelle geführt werden, dass der Tag nur an einer Stelle gebucht ist.",
        "Krankheit im Urlaub wird mit Bescheinigung wieder gutgeschrieben, das ist gesetzlich so und keine Kulanz.",
      ],
      frist: "Urlaubsantrag bearbeiten innerhalb von drei Arbeitstagen, Hinweis auf verfallenden Übertrag spätestens Ende Februar.",
    },
    {
      titel: "Medizinische Unterlagen und Schutzkleidung",
      sub: "die engste Tür im Haus",
      breitBild: ["uwd__verwaltung__medizinisch", "Medizinische Unterlagen: nur Eignung, keine Diagnosen."],
      punkte: [
        "Führe nur, was für die Eignung nötig ist: Untersuchung, Datum, Ergebnis in Form von geeignet oder nicht geeignet. Keine Diagnosen, keine Befunde.",
        "Sprich mit niemandem über den Inhalt, auch nicht mit der Einsatzleitung. Sie braucht die Sperre, nicht den Grund.",
        "Lege Unterlagen nie außerhalb der Anwendung ab, nicht auf dem Schreibtisch, nicht im Mailpostfach.",
        "Schutzkleidung wird mit Ausgabe und Quittung geführt. Was ausgegeben ist, gehört in die Akte, nicht in eine Erinnerung.",
      ],
      wichtig: ["Besondere Kategorien", "Gesundheitsdaten unterliegen einem besonderen Schutz. Eine Weitergabe, auch eine gut gemeinte, ist ein meldepflichtiger Vorfall. Im Zweifel: nicht weitergeben, sondern die Geschäftsführung fragen."],
    },
  ],

  grenzen: [
    "Einsätze planen oder Urlaub gegen die Planung freigeben. Die Freigabe geplanter Tage entscheidet die Einsatzleitung.",
    "Löhne berechnen oder Beträge ändern.",
    "Eine Sperre aufheben, ohne dass das Dokument wirklich vorliegt und geprüft ist.",
    "Gesundheitsdaten an andere Profile weitergeben.",
    "Dokumente außerhalb der Anwendung speichern oder versenden.",
  ],

  meldewege: [
    ["Mitarbeiter wird wegen eines Dokuments gesperrt", "Einsatzleitung, am selben Tag."],
    ["Dokument fehlt trotz zweier Aufforderungen", "Teamleitung."],
    ["Verdacht auf eine Fälschung", "Geschäftsführung, ohne den Betroffenen vorher zu beschuldigen."],
    ["Unterlagen an eine Behörde herausgeben", "erst nach Rücksprache mit der Geschäftsführung."],
  ],

  fristen: [
    ["Ablauflisten durchsehen", "wöchentlich"],
    ["Ablauf ankündigen", "spätestens vier Wochen vorher"],
    ["Eingereichtes Dokument prüfen", "innerhalb von zwei Arbeitstagen"],
    ["Sperre der Einsatzleitung melden", "am selben Tag"],
    ["Urlaubsantrag bearbeiten", "innerhalb von drei Arbeitstagen"],
    ["Hinweis auf verfallenden Übertrag", "spätestens Ende Februar"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Welches Pflichtdokument läuft in den nächsten vier Wochen ab?",
    "Wer ist seit gestern nicht mehr planbar, und weiß die Einsatzleitung es?",
    "Liegt ein eingereichtes Dokument ungeprüft?",
    "Welcher Urlaubsantrag wartet länger als drei Tage?",
    "Ist ein Dokument außerhalb der Anwendung abgelegt worden?",
  ],

  fragen: [
    "Was passiert mit der Planbarkeit eines Mitarbeiters, wenn ein Pflichtdokument abläuft?",
    "Warum wirkt ein ungeprüftes Dokument wie ein fehlendes?",
    "Worauf achtest du, wenn du einen neuen Dokumenttyp anlegst?",
    "Wann verfällt der Urlaubsübertrag, und wann weist du darauf hin?",
    "Wie stellst du sicher, dass ein Urlaubstag nicht zweimal zählt?",
    "Was darfst du zu einer medizinischen Untersuchung führen, und was nicht?",
    "Die Einsatzleitung fragt, warum jemand gesperrt ist. Was antwortest du?",
    "Wer entscheidet über Urlaub, der geplante Schichten berührt?",
    "Was tust du, bevor du Unterlagen an eine Behörde herausgibst?",
    "Was tust du bei Verdacht auf eine Fälschung?",
  ],
};
