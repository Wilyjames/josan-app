// ============================================================
//  Unterweisung — Sakra.
//  Le Sakra est un Mitarbeiter a qui une Schicht confie le Leistungsnachweis
//  (fonction 150 SA). Son heft reprend le socle du Mitarbeiter et va au fond
//  sur la seule piece dont depend la facturation du chantier.
// ============================================================
export default {
  rolle: "sakra",
  titel: "Sakra",
  ic: "⭐",
  farbe: "#B0893C",
  geraet: "Telefon",
  verantwortung: "ma",
  mission: "Als Sakra einer Schicht trägst du den Leistungsnachweis. Ohne ihn kann die Baustelle nicht abgerechnet werden, auch dann nicht, wenn jede Stunde gearbeitet und jede Stunde bestätigt wurde. Dieses Heft sagt dir, was dazu gehört.",
  gilt: "alle Mitarbeiter, die auf einer Schicht als Sakra eingeteilt sind, und jedes Team, dessen Schicht keinen Sakra hat.",
  sous: "Der Leistungsnachweis der Baustelle: aufnehmen, zuordnen, hochladen, nachbessern.",
  coverBild: "uw__antrag_ln",
  coverLegende: "Der Bereich Leistungsnachweise im Reiter Anträge.",

  daten: [
    ["Leistungsnachweise mit Baustelle, A-Nummer und Zeitraum", "Abrechnung gegenüber dem Auftraggeber."],
    ["Zuverlässigkeit (interne Kennzahl)", "ein verspäteter oder abgelehnter Nachweis wirkt darauf. Für dich nicht sichtbar."],
  ],

  pflichten: [
    {
      titel: "Was ein Sakra schuldet",
      sub: "eine Rolle, die an der Schicht hängt, nicht an der Person",
      lead: true,
      txt: "Sakra ist keine Beförderung und kein Titel, sondern eine Aufgabe für eine bestimmte Schicht: du bist derjenige, der den unterschriebenen Leistungsnachweis von der Baustelle mitbringt. In der Karte der Schicht steht, wer Sakra ist. Steht dort niemand, ist das ganze Team zuständig, und dann bringt ihn derjenige, der als erster daran denkt.",
      telBilder: [
        ["uw__schicht_ablehnen", "In der Karte steht, wer Sakra dieser Schicht ist."],
        ["uw__antrag_ln", "Der Bereich, in dem der Nachweis hochgeladen wird."],
      ],
      punkte: [
        "Lass den Nachweis auf der Baustelle unterschreiben, bevor ihr auseinandergeht. Ein Nachweis, der am nächsten Tag geholt werden muss, kostet zwei Menschen einen halben Tag.",
        "Prüfe vor dem Fotografieren, ob Datum, Uhrzeiten, Anzahl der Leute und die Unterschrift des Auftraggebers wirklich darauf stehen.",
        "Fotografiere gerade, vollständig und lesbar. Ein schiefes Foto mit abgeschnittener Ecke wird abgelehnt und muss noch einmal gemacht werden.",
      ],
    },
    {
      titel: "Hochladen und richtig zuordnen",
      sub: "die drei Angaben, ohne die der Nachweis nicht landen kann",
      txt: "Ein Nachweis ohne Zuordnung ist eine Datei, kein Nachweis. Die App braucht drei Angaben, um ihn an die richtige Baustelle zu hängen.",
      schritte: [
        { t: "Reiter Anträge öffnen", d: "dort den Bereich Leistungsnachweise." },
        { t: "Baustelle wählen", d: "genau die Baustelle der Schicht, nicht die des Nachbartags." },
        { t: "A-Nummer eintragen", d: "die Auftragsnummer des Kunden. Sie ist der Schlüssel, an dem später Nachweis und Rechnung zusammenfinden." },
        { t: "Leistungszeitraum angeben", d: "von und bis. Deckt ein Nachweis mehrere Tage ab, gilt der ganze Zeitraum." },
        { t: "Foto anhängen und senden", d: "danach steht der Nachweis als hochgeladen in deiner Liste." },
      ],
      frist: "innerhalb von 2 Werktagen nach dem Ende des Leistungszeitraums.",
      wichtig: ["Solange er fehlt, steht die Warnung", "Oben im Reiter Plan steht „Leistungsnachweis fehlt“, mit Baustelle und Datum. Diese Warnung verschwindet nicht durch Wegtippen, sondern erst, wenn die Datei bearbeitet ist. Sie ist keine Schikane, sie ist die einzige Erinnerung, die den Betrieb vor einer unbezahlten Baustelle schützt."],
    },
    {
      titel: "Wenn das LN-Management ablehnt",
      sub: "eine Ablehnung ist eine Bitte um Korrektur",
      txt: "Das LN-Management prüft jeden Nachweis. Es kann ihn ablehnen, und es muss dabei schreiben, warum. Dieser Grund steht in deiner Liste, und du bist derjenige, der nachbessert.",
      punkte: [
        "Lies den Grund, bevor du etwas neu hochlädst. Meist fehlt eine Unterschrift, eine Uhrzeit oder die richtige A-Nummer.",
        "Korrigiere und sende erneut, so schnell wie möglich. Ein zweimal abgelehnter Nachweis blockiert eine ganze Rechnung.",
        "Kannst du den Grund nicht beheben, weil der Kunde die Unterschrift verweigert oder das Papier verloren ging, melde das sofort schriftlich. Eine ehrliche Meldung ist besser als ein Nachweis, der nie kommt.",
        "Wird ein Nachweis vom LN-Management angefordert, erscheint die Anfrage in deiner Liste der Anträge, mit dem Zeitraum und dem Hinweis, ob das ganze Team zuständig ist.",
      ],
      gut: ["Wenn du dich verzettelt hast", "Ein falsch zugeordneter Nachweis ist kein Drama: das LN-Management kann ihn auf die richtige Baustelle schieben. Ein fehlender Nachweis dagegen kann von niemandem repariert werden."],
    },
    {
      titel: "Deine übrigen Pflichten als Mitarbeiter",
      sub: "sie gelten weiter, Sakra kommt nur dazu",
      txt: "Die Rolle Sakra ersetzt nichts. Alles, was für jeden Mitarbeiter gilt, gilt auch für dich.",
      telBilder: [
        ["uw__plan", "Antworten auf jede Schicht, bestätigen, ablehnen mit Grund oder „Noch unsicher“."],
        ["uw__zeiten_erfassen", "Ist-Zeiten erfassen, Abweichungen über 15 Minuten werden geprüft."],
      ],
      punkte: [
        "Jede geplante Schicht bekommt deine Antwort, spätestens 48 Stunden nach Erhalt des Plans.",
        "Ist-Zeiten am Ende der Schicht, spätestens am nächsten Tag.",
        "Tankbeleg zu jeder freigegebenen Kraftstoff-Anfrage, innerhalb von 3 Tagen.",
        "Krankmeldung vor Schichtbeginn, in der App und telefonisch.",
        "Material scannen bei Mitnahme und Rückgabe, Schaden sofort melden.",
      ],
    },
  ],

  grenzen: [
    "Einen Nachweis für eine Baustelle hochladen, auf der du nicht warst.",
    "Die Zuordnung eines Nachweises im Nachhinein selbst korrigieren, wenn er bereits angenommen wurde. Das ist Sache des LN-Managements.",
    "Einen abgelehnten Nachweis unverändert erneut senden.",
    "Nachweise anderer Baustellen ansehen oder weiterreichen.",
  ],

  meldewege: [
    ["Kunde verweigert die Unterschrift", "sofort schriftlich an das LN-Management, dazu die Einsatzleitung informieren."],
    ["Nachweis verloren oder unlesbar", "LN-Management, mit Baustelle, Datum und A-Nummer."],
    ["Frage zur A-Nummer oder zum Zeitraum", "Einsatzleitung, sie kennt den Auftrag."],
  ],

  fristen: [
    ["Leistungsnachweis hochladen", "innerhalb von 2 Werktagen nach dem Leistungszeitraum"],
    ["Abgelehnten Nachweis nachbessern", "am selben oder am nächsten Arbeitstag"],
    ["Anforderung des LN-Managements beantworten", "innerhalb eines Arbeitstages"],
    ["Schicht beantworten", "spätestens 48 Stunden nach Erhalt des Plans"],
    ["Ist-Zeiten erfassen", "am Ende der Schicht, spätestens am nächsten Tag"],
    ["Tankbeleg hochladen", "innerhalb von 3 Tagen nach dem Tanken"],
    ["Krankmeldung", "vor Schichtbeginn, App und Anruf"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Habe ich für jede beendete Schicht, auf der ich Sakra war, den Nachweis hochgeladen?",
    "Steht eine Warnung „Leistungsnachweis fehlt“ oben im Plan?",
    "Liegt eine Anforderung des LN-Managements in meinen Anträgen?",
    "Wurde einer meiner Nachweise abgelehnt, und habe ich den Grund gelesen?",
    "Sind alle Tage dieser Woche beantwortet?",
  ],

  fragen: [
    "Woran erkennst du, dass du auf einer Schicht Sakra bist?",
    "Wer ist zuständig, wenn eine Schicht keinen Sakra hat?",
    "Welche drei Angaben braucht die App, damit ein Nachweis der richtigen Baustelle zugeordnet wird?",
    "Bis wann muss der Leistungsnachweis hochgeladen sein?",
    "Was prüfst du auf dem Papier, bevor du es fotografierst?",
    "Das LN-Management lehnt deinen Nachweis ab. Was ist dein erster Schritt?",
    "Der Kunde verweigert die Unterschrift. Was tust du?",
    "Was passiert mit der Warnung im Plan, wenn du sie ignorierst?",
    "Warum ist die A-Nummer so wichtig?",
    "Welche Pflichten hast du als Sakra zusätzlich zu denen jedes Mitarbeiters, und welche entfallen dadurch?",
  ],
};
