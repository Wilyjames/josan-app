// ============================================================
//  Unterweisung — Fuhrpark.
//  Le seul profil ou un oubli engage la responsabilite du detenteur du
//  vehicule : permis non controle, TUV depasse, protocole de remise absent.
//  Le heft nomme donc les obligations legales a cote des gestes de l'app.
// ============================================================
export default {
  rolle: "fuhrpark",
  titel: "Fuhrpark",
  ic: "🚐",
  farbe: "#5B3E7A",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Der Fuhrpark verantwortet Fahrzeuge, die von Menschen auf öffentlichen Straßen bewegt werden. Ein übersehenes Datum ist hier kein Schönheitsfehler, sondern eine Haftungsfrage. Dieses Heft nennt die Pflichten, die daran hängen.",
  gilt: "alle Mitarbeiter mit dem Profil Fuhrpark, auch vertretungsweise.",
  sous: "Fahrzeuge, Fristen, Führerscheine und Übergaben. Was hier fehlt, fehlt auf der Straße.",
  coverBild: "uwd__fuhrpark__fzliste",
  coverLegende: "Die Fahrzeugliste: der Zustand des Parks auf einer Seite.",

  daten: [
    ["Fahrzeuge, Zulassung, Versicherung, Kosten", "Betrieb und Kostenrechnung."],
    ["Führerscheine der Mitarbeiter und ihre Prüfung", "Nachweis der Halterpflichten."],
    ["Übergabe-Protokolle mit Zustand und Kilometerstand", "Klärung von Schäden."],
    ["Ereignisse: Panne, Unfall, Wartung", "Instandhaltung und Versicherung."],
  ],

  siehtMehr: [
    "Du siehst Führerscheindaten, also amtliche Dokumente einzelner Mitarbeiter.",
    "Du siehst Unfälle und Schäden, die einer Person zugerechnet werden können.",
  ],

  pflichten: [
    {
      titel: "Fahrzeuge und Fristen",
      sub: "ein abgelaufenes Datum ist ein Fahrverbot",
      lead: true,
      txt: "Hauptuntersuchung, Wartung, Versicherung: jedes dieser Daten hat einen Tag, an dem es endet. Danach darf das Fahrzeug entweder nicht mehr fahren oder es fährt ohne Schutz.",
      breitBild: ["uwd__fuhrpark__fzliste", "Fahrzeugliste mit Zustand und Fristen."],
      punkte: [
        "Sieh die Fristen wöchentlich durch und plane Termine, solange noch Zeit ist. Eine Werkstatt hat selten am selben Tag frei.",
        "Ist ein Datum abgelaufen, nimm das Fahrzeug aus der Planung und sage der Einsatzleitung Bescheid. Ein Fahrzeug, das nicht fahren darf, darf auch nicht eingeplant werden.",
        "Trage jede Wartung mit Datum, Werkstatt und Kilometerstand ein, damit die nächste Frist auf einer Tatsache beruht.",
      ],
      breitBild2: ["uwd__fuhrpark__fzwartung", "TÜV und Wartung: die Termine, die niemand vergessen darf."],
      frist: "Fristen wöchentlich prüfen, Termin spätestens vier Wochen vor Ablauf vereinbaren.",
    },
    {
      titel: "Führerscheine",
      sub: "eine Pflicht des Halters, keine Formsache",
      txt: "Der Betrieb überlässt Fahrzeuge nur Menschen, die eine gültige Fahrerlaubnis haben. Wer das nicht prüft, haftet mit, wenn etwas passiert.",
      breitBild: ["uwd__fuhrpark__fzfuehrerschein", "Führerscheine: wer welche Klasse hat, und wann zuletzt geprüft wurde."],
      punkte: [
        "Prüfe den Führerschein im Original, bevor jemand zum ersten Mal ein Fahrzeug bekommt, und danach in regelmäßigem Abstand.",
        "Halte jede Prüfung mit Datum fest. Eine Prüfung, die nicht dokumentiert ist, gilt als nicht erfolgt.",
        "Achte auf Klasse und Befristung, nicht nur auf das Vorhandensein einer Karte.",
        "Wird ein Führerschein entzogen oder abgegeben, wird das Fahrzeug sofort entzogen, und die Einsatzleitung erfährt es am selben Tag.",
      ],
      wichtig: ["Im Zweifel fährt niemand", "Solange eine Fahrerlaubnis nicht nachgewiesen ist, wird kein Fahrzeug übergeben. Das ist keine Härte gegen den Mitarbeiter, sondern der Schutz aller Beteiligten."],
    },
    {
      titel: "Übergabe und Rückgabe",
      sub: "das Protokoll entscheidet später, wer den Schaden trägt",
      breitBild: ["uwd__fuhrpark__fzprotokoll", "Übergabe-Protokolle mit Zustand und Kilometerstand."],
      punkte: [
        "Nimm bei jeder Übergabe und jeder Rückgabe ein Protokoll auf, mit Kilometerstand, Zustand und Fotos vorhandener Schäden.",
        "Ohne Protokoll gibt es später nur zwei Erinnerungen und keinen Beweis.",
        "Prüfe bei der Rückgabe gegen das letzte Protokoll, nicht gegen dein Gedächtnis.",
        "Ein neuer Schaden wird als Ereignis erfasst, mit Datum und Beschreibung, bevor über Verantwortung gesprochen wird.",
      ],
    },
    {
      titel: "Ereignisse, Versicherung, Kosten",
      sub: "melden, bevor es teuer wird",
      punkte: [
        "Unfälle meldest du der Versicherung unverzüglich, und du hältst den Vorgang in der Anwendung fest.",
        "Pannen und Reparaturen gehören als Ereignis erfasst, auch die kleinen. Sie erklären später, warum ein Fahrzeug teuer ist.",
        "Kosten trägst du zeitnah ein, damit die Statistik einer Baustelle nicht zwei Monate später einbricht.",
        "Ein Fahrzeug, das ohne Erklärung viel verbraucht, meldest du dem Kraftstoff-Bereich, damit beide Seiten dieselbe Sache anschauen.",
      ],
    },
  ],

  grenzen: [
    "Kraftstoff-Beträge freigeben oder Tankbelege bewerten.",
    "Einsätze planen oder Fahrer zuweisen. Du sagst, welches Fahrzeug verfügbar ist, die Einsatzleitung plant.",
    "Ein Fahrzeug trotz abgelaufener Frist freigeben, auch nicht für eine einzige Fahrt.",
    "Über die Schuld an einem Schaden entscheiden, bevor der Vorgang aufgenommen ist.",
    "Führerscheindaten für etwas anderes verwenden als für die Prüfung der Fahrberechtigung.",
  ],

  meldewege: [
    ["Fahrzeug fällt aus", "Einsatzleitung, sofort, mit Datum und voraussichtlicher Dauer."],
    ["Führerschein fehlt oder ist entzogen", "Einsatzleitung und Verwaltung, am selben Tag."],
    ["Unfall mit Personenschaden", "sofort telefonisch an die Geschäftsführung, danach schriftlich."],
    ["Auffälliger Verbrauch", "Kraftstoff-Bereich."],
  ],

  fristen: [
    ["Fristen der Fahrzeuge prüfen", "wöchentlich"],
    ["Werkstatttermin vereinbaren", "spätestens vier Wochen vor Ablauf"],
    ["Führerschein prüfen", "vor der ersten Übergabe, danach regelmäßig, jede Prüfung dokumentiert"],
    ["Übergabe-Protokoll aufnehmen", "bei jeder Übergabe und jeder Rückgabe"],
    ["Unfall melden", "unverzüglich"],
    ["Kosten eintragen", "im Monat des Anfalls"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Läuft in den nächsten vier Wochen eine Frist ab?",
    "Ist ein Fahrzeug eingeplant, das nicht fahren darf?",
    "Fehlt zu einer Übergabe von gestern das Protokoll?",
    "Ist ein Ereignis gemeldet worden, das noch niemand erfasst hat?",
    "Steht eine Führerscheinprüfung an?",
  ],

  fragen: [
    "Was tust du, wenn die Hauptuntersuchung eines eingeplanten Fahrzeugs abgelaufen ist?",
    "Warum genügt es nicht, den Führerschein einmal gesehen zu haben?",
    "Was gehört in ein Übergabe-Protokoll?",
    "Ein Mitarbeiter gibt ein Fahrzeug mit einem neuen Kratzer zurück. Wie gehst du vor?",
    "Wem meldest du den Entzug einer Fahrerlaubnis, und wie schnell?",
    "Warum werden auch kleine Reparaturen als Ereignis erfasst?",
    "Welche Entscheidungen gehören zum Kraftstoff-Bereich und nicht zu dir?",
    "Wann darf ein Fahrzeug trotz abgelaufener Frist eine einzige Fahrt machen?",
    "Wofür darfst du Führerscheindaten verwenden, und wofür nicht?",
    "Was meldest du der Einsatzleitung, wenn ein Fahrzeug ausfällt?",
  ],
};
