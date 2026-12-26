// ============================================================
//  Handbuch Mitarbeiter — deutsche Ausgabe.
//  Gleicher Inhalt wie die französische Fassung, mit den deutschen
//  Bildschirmen: die Aufnahmen tragen das Kürzel « __de ».
// ============================================================

export default {
  id: "mitarbeiter-de",
  lang: "de",
  rolle: "ma",
  ic: "👷",
  titel: "Mitarbeiter",
  farbe: "#3C6598",
  fenster: false,
  mission: "Wochenplan einsehen, Schichten bestätigen, Anträge stellen und Nachweise hochladen — über sechs Reiter auf dem Telefon.",
  intro: "Das Profil Mitarbeiter gibt Zugang zum eigenen Wochenplan, zu den Bestätigungen der Schichten, zu den Anträgen (Kraftstoff, Urlaub, Krankmeldung, Vorschuss, Tausch) und zum Hochladen der Nachweise. Es ist für das Telefon gebaut und funktioniert ohne Netz: Eingaben werden gespeichert und übertragen, sobald die Verbindung zurück ist.",

  darf: [
    "Die geplante Woche einsehen: Uhrzeit, Baustelle, Treffpunkt, Ansprechpartner, Kolleginnen und Kollegen, Funktion.",
    "Auf jede Schicht antworten: **bestätigen**, **ablehnen** oder **pendeln** — Tag für Tag.",
    "Verfügbarkeit, Nichtverfügbarkeit und den Wunsch nach zusätzlicher Arbeit melden.",
    "Eine Kraftstoff-Anfrage stellen, mit begründeten Umwegen und Zielen für Hin- und Rückfahrt.",
    "Tankbelege, Leistungsnachweise (als Sakra benannt) und eigene Nachweise hochladen.",
    "Urlaubsantrag, Krankmeldung, Vorschuss oder Schicht-Tausch beantragen.",
    "Mit dem Team der Baustelle und mit der Disposition schreiben.",
    "Die eigenen Netto-Stunden, den Urlaubsstand und das Material in eigener Hand einsehen.",
  ],
  darfNicht: [
    "Beträge einsehen: Bruttolohn, Zuschläge oder Kosten erscheinen nicht in der App.",
    "Die eigene Zuverlässigkeitsnote einsehen.",
    "Den Plan anderer Teams einsehen.",
    "Dossiers, medizinische Unterlagen oder Unterkünfte anderer Mitarbeiter einsehen.",
    "Eine Schicht nach ihrem Ende bestätigen: rückwirkend kann das nur die Einsatzleitung.",
  ],
  rolleNote: "Die App zeigt **Netto-Stunden**, niemals einen Betrag. Fragen zum Lohn gehen an die Lohnbuchhaltung, über den Kanal Mitteilungen.",

  cockpit: {
    bild: "ma__plan__de",
    legende: "Reiter **Plan**: der Startbildschirm der App.",
    txt: "Die App hat sechs Reiter, unten am Bildschirmrand. Der Reiter **Plan** zeigt zuerst die nächste Schicht, dann die sieben Tage der Woche mit allem, was für die Abfahrt nötig ist.",
    reperes: [
      { x: 89, y: 7.3, titre: "Benachrichtigungen", txt: "neue Schicht, geänderte Uhrzeit, abgelehnter LN, fehlender Nachweis. Ein Tipp öffnet den passenden Bildschirm." },
      { x: 25, y: 15, titre: "Warnungen", txt: "was fehlt — hier zwei **Leistungsnachweise**. Die Warnung bleibt, bis die Datei bearbeitet ist." },
      { x: 23.5, y: 22.5, titre: "Wochenwahl", txt: "Pfeile und Liste der Wochen. Rechts: Zahl der Einsätze und die Netto-Stunden der Woche." },
      { x: 50, y: 30, titre: "Nächste Schicht", txt: "verbleibende Zeit, Baustelle, Funktion und die Liste zum **Bereitlegen** (PSA, Ausweise)." },
      { x: 18, y: 79.6, titre: "Antwort auf die Schicht", txt: "[chip:vert]bestätigt[/chip] oder [chip:rouge]Ablehnen[/chip] je Tag. Ohne Antwort bleibt der Name bei der Einsatzleitung rot." },
      { x: 30, y: 97, titre: "Reiter", txt: "Plan, Stunden, Chat, Material, Anträge, Profil. Die Punkte zeigen, was offen ist." },
    ],
    apres: [
      "Steht oben eine Warnung (LN oder Tankbeleg fehlt)?",
      "Stimmen Uhrzeit und Baustelle der nächsten Schicht?",
      "Welche Tage der Woche sind noch ohne Antwort?",
    ],
  },

  navTxt: "Sechs Reiter, dauerhaft am unteren Bildschirmrand. Rote Punkte zeigen, was noch offen ist.",
  navigation: [
    {
      grp: "Reiter", vues: [
        { label: "Plan", txt: "geplante Woche, nächste Schicht, Bestätigungen, Ist-Zeiten, Problem melden." },
        { label: "Stunden", txt: "Netto-Stunden je Tag, Woche oder Monat; Urlaubsstand und Stundenkonto." },
        { label: "Chat", txt: "ein Faden je Baustelle mit den geplanten Kolleginnen und Kollegen, Kanal Disposition, Schwarzes Brett." },
        { label: "Material", txt: "Teile in eigener Hand, QR-Scan für Mitnahme und Rückgabe, Verlauf." },
        { label: "Anträge", txt: "Kraftstoff, LN, Urlaub, Krankmeldung, Gespräch, Schicht-Tausch, Vorschuss, Check-in." },
        { label: "Profil", txt: "Foto, Adresse, Nachweise, Sprache, Verfügbarkeit, Push-Benachrichtigungen." },
      ],
    },
  ],

  arbeitstag: [
    { h: "Am Vorabend", titre: "Schicht prüfen", txt: "Reiter **Plan**. Die obere Karte nennt die Uhrzeit und die Liste **Bereitlegen**: Warnkleidung, S3-Schuhe, Ausweise. Eine .ics-Datei lässt sich in den Kalender des Telefons laden, oder eine Browser-Erinnerung setzen." },
    { h: "Abfahrt", titre: "Route und Kontakt", txt: "Auf der Schicht des Tages: **🗺 Route** öffnet den Weg zum Treffpunkt, **📞 Ansprechpartner** wählt die Nummer des Kundenkontakts." },
    { h: "Ankunft", titre: "Check-in", txt: "Reiter **Anträge** → **📍 Check-in — Ich bin vor Ort**. Der Zeitstempel gilt als Anwesenheitsnachweis." },
    { h: "Während der Schicht", titre: "Melden", txt: "**⚠ Problem auf dieser Baustelle melden** schickt eine Meldung an die Einsatzleitung, mit Baustelle und Tag. **✋ Kann nicht** meldet, dass die Schicht nicht gehalten werden kann." },
    { h: "Schichtende", titre: "Ist-Zeiten", txt: "**Zeiten erfassen**, wenn die tatsächliche Zeit von der geplanten abweicht. Eine Abweichung über ±15 Minuten geht zur Freigabe an die Einsatzleitung, bevor sie in den Lohn einfließt." },
    { h: "Am Abend", titre: "Nachweise", txt: "**Leistungsnachweis** hochladen, wenn die Funktion Sakra vergeben wurde, und den **Tankbeleg**, wenn Kraftstoff vorgestreckt wurde. Die Warnung bleibt, solange eine Datei fehlt." },
    { h: "Wenn der Plan kommt", titre: "Bestätigungen", txt: "Sobald der Plan der nächsten Woche da ist, jeden Tag beantworten. Ein Tag ohne Antwort zählt nicht in den Stunden." },
  ],

  bereiche: [
    {
      id: "plan", titel: "Plan",
      bild: "ma__plan__voll__de",
      legende: "Die ganze Woche, eine Karte je Schicht.",
      sehen: "Die App öffnet direkt auf dem Plan. Oben: Wochenwahl, nächste Schicht mit Countdown, darunter je eine Zeile für fehlende Nachweise und für Josan (antippen klappt sie auf, **Einklappen** schließt sie wieder), dann die Gruppe **Erinnerungen & Anfahrt** (Wecker, Push, Fahrzeug und Startpunkt) und die freien Tage. Unten: eine Spalte je Tag, eine Karte je Schicht.",
      tun: [
        "Auf jede Schicht antworten (**bestätigen** oder **Ablehnen**), für jeden Tag getrennt.",
        "Die tatsächlichen Zeiten erfassen (**Zeiten erfassen**).",
        "Den Leistungsnachweis hochladen (**hochladen**) oder in der App erfassen (`digital erfasst`).",
        "Ein Problem auf der Baustelle oder eine Verhinderung melden (**⚠ Problem melden**, **✋ Kann nicht**).",
        "Die Route öffnen (**🗺 Route**) oder den Kundenkontakt anrufen (**📞 Ansprechpartner**).",
        "Die Blätter **🦺 PSA & Kleidung** und **🛡 Sicherheit** der Baustelle lesen.",
        "Die Schicht in den Kalender des Telefons laden (**Erinnerungen & Anfahrt** › **Wecker laden (.ics)**), mit Erinnerungen 3 Tage, 1 Tag und 2 Stunden vorher.",
      ],
      status: [
        ["[chip:vert]bestätigt[/chip]", "Antwort gespeichert. Der Name wird bei der Einsatzleitung grün, die Stunden zählen."],
        ["[chip:rouge]ohne Antwort[/chip]", "keine Antwort gespeichert. Der Name bleibt rot, die Stunden zählen nicht."],
        ["[chip:ambre]pendeln[/chip]", "Antwort aufgeschoben. Die Einsatzleitung weiß es und fragt nach."],
        ["[chip:gris]storniert[/chip]", "Schicht abgesagt. Nichts zu tun, keine Stunden."],
        ["[chip:ambre]Ausfallschicht[/chip]", "Schicht nicht durchgeführt. Bezahlt oder unbezahlt, je nach Entscheidung der Einsatzleitung."],
        ["[chip:rouge]kritisch[/chip]", "Baustelle als heikel gemeldet. Vor der Abfahrt das Sicherheitsblatt lesen."],
      ],
      danach: [
        "Die Antwort ändert sofort die Farbe des Namens im Wochenplan der Einsatzleitung.",
        "Die Stunden der Schicht gehen in die Wochensumme und in die Grundlage der Lohnrechnung ein.",
        "Eine Ablehnung geht mit dem eingegebenen Grund an die Einsatzleitung.",
        "Ändert sich Uhrzeit oder Ort nach der Bestätigung, verfällt diese und es wird erneut gefragt.",
      ],
      att: "Eine beendete Schicht kann der Mitarbeiter nicht mehr bestätigen. Rückwirkend bestätigen kann nur die Einsatzleitung.",
    },
    {
      id: "stunden", titel: "Stunden",
      bild: "ma__stunden__voll__de",
      legende: "Netto-Stunden, nach Tag, Woche oder Monat.",
      sehen: "Netto-Stunden ohne Pausen, Zahl der Einsätze, Verlauf je Woche, Auslastungskurve, und der Urlaubsstand: Jahresanspruch, genommene Tage, Rest.",
      tun: [
        "Zwischen **Tag**, **Woche** und **Monat** wechseln.",
        "Die Auslastung einer Woche mit der anderen vergleichen.",
        "Den Urlaubsstand prüfen, bevor ein Antrag gestellt wird.",
      ],
      status: [
        ["**Netto-Stunden**", "tatsächlich gearbeitete Stunden, Pausen abgezogen."],
        ["**Stundenkonto**", "Abstand zwischen geleisteten Stunden und dem Wochensoll."],
        ["**Resturlaub**", "verbleibender Urlaub. Der Übertrag aus dem Vorjahr verfällt am 30. März."],
      ],
      danach: [
        "Ausfallschichten und unbezahlte Ausfälle zählen nicht in der Summe.",
        "Eine nicht bestätigte oder nicht als `durchgeführt` festgestellte Schicht erscheint noch nicht.",
      ],
    },
    {
      id: "chat", titel: "Chat",
      bild: "ma__chat__voll__de",
      legende: "Ein Faden je Baustelle, nur für die geplanten Personen.",
      sehen: "Drei Bereiche: **👥 Einsätze** (ein Faden je Baustelle, aktiv oder archiviert), **Disposition** (Kanal zum Büro), **📌 Schwarzes Brett** (Aushänge mit Lesebestätigung).",
      tun: [
        "An die Gruppe der Baustelle schreiben, oder privat an eine Person, die auf derselben Schicht geplant ist.",
        "Einen Aushang bestätigen (**gelesen & verstanden ✓**).",
        "Die Disposition erreichen für alles, was kein förmlicher Antrag ist.",
      ],
      status: [
        ["[chip:vert]AKTIV[/chip]", "Baustelle läuft, Schreiben möglich."],
        ["[chip:gris]ARCHIVIERT[/chip]", "Baustelle beendet, der Faden bleibt lesbar."],
      ],
      danach: [
        "Der Faden entsteht bei der Planung und wird beim Abschluss der Baustelle archiviert.",
        "Fäden von Teams, zu denen man nicht gehört, sind nicht zugänglich.",
        "Die Gespräche einer Baustelle gehören zu ihrem Dossier.",
      ],
    },
    {
      id: "material", titel: "Material",
      bild: "ma__material__voll__de",
      legende: "Verfolgung per QR: Scan bei Mitnahme und bei Rückgabe.",
      sehen: "Zähler (offene Positionen, Teile in eigener Hand, betroffene Baustellen, Rückgaben in Prüfung), die Liste **NOCH BEI MIR** und der Verlauf der Bewegungen.",
      tun: [
        "Einen QR scannen, um ein Teil mitzunehmen oder zurückzugeben (**📷 QR-Code scannen**).",
        "Eine Rückgabe melden. **Ein Foto ist Pflicht.**",
        "Den Verlauf von Mitnahmen, Rückgaben und laufenden Prüfungen einsehen.",
      ],
      status: [
        ["[chip:lilas]bei mir[/chip]", "Teil in der Verantwortung des Mitarbeiters."],
        ["[chip:ambre]Rückgabe wird geprüft[/chip]", "Rückgabe gemeldet, wird von der Materialwirtschaft geprüft."],
        ["[chip:vert]zurückgebracht[/chip]", "Rückgabe bestätigt, Bestand aktualisiert."],
      ],
      danach: [
        "Die gemeldete Rückgabe geht an die Materialwirtschaft, die sie anhand des Fotos bestätigt.",
        "Eine zweite Rückgabe derselben Einheit wird von der App abgelehnt.",
        "Eine beendete Schicht mit nicht zurückgegebenem Material löst eine Erinnerung « Rückgabe überfällig » aus.",
      ],
    },
    {
      id: "antr", titel: "Anträge",
      bild: "ma__antr__de",
      legende: "Acht Antragsarten, mit Verfolgung ihres Status.",
      sehen: "Acht Einträge: **⛽ Kraftstoff**, **⭐ Leistungsnachweise** (wenn die Funktion Sakra vergeben wurde), **🏖 Urlaub**, **🤒 Krankmeldung**, **💬 Gespräch**, **🔄 Schicht-Tausch**, **💶 Vorschuss**, **📍 Check-in**. Darunter der Verlauf der Anträge mit ihrem Status.",
      tun: [
        "Einen Antrag stellen, bei Bedarf mit Anhang (Bescheinigung, Nachweis).",
        "Den Status jedes Antrags verfolgen und den Grund einer Ablehnung lesen.",
        "Bei Ankunft auf der Baustelle den Check-in machen.",
      ],
      status: [
        ["[chip:bleu]eingereicht[/chip]", "Antrag gestellt, Entscheidung offen."],
        ["[chip:ambre]in Prüfung[/chip]", "Antrag in Bearbeitung."],
        ["[chip:vert]genehmigt[/chip]", "Antrag angenommen."],
        ["[chip:rouge]abgelehnt[/chip]", "Antrag abgelehnt. Der Grund erscheint in der Sprache des Mitarbeiters."],
      ],
      danach: [
        "Eine **Krankmeldung** geht mit Priorität [chip:rouge]kritisch[/chip] an die Einsatzleitung.",
        "Ein **Urlaubsantrag** geht an die Verwaltung, die Lohnbuchhaltung, den Teamleiter und die Geschäftsführung.",
        "Genehmigter Urlaub aktualisiert den Stand und macht die Person für die Planung nicht verfügbar.",
        "Der Anhang wird automatisch im Dossier der Person im Datencenter abgelegt.",
      ],
    },
    {
      id: "profil", titel: "Profil",
      bild: "ma__profil__voll__de",
      legende: "Daten, die der Mitarbeiter selbst pflegt.",
      sehen: "Foto, Startadresse, Telefon, Nachweise mit Ablaufdatum, Sprache, Notfallkontakt, Verfügbarkeitskalender über drei Wochen, Einschalten der Push-Benachrichtigungen.",
      tun: [
        "Die **Startadresse** pflegen — sie dient der Kraftstoff-Rechnung, den Fahrgemeinschaften und der Zuteilung der Unterkünfte.",
        "**Nachweise** (Sehtest, Tauglichkeit) mit ihrem Ablaufdatum hochladen.",
        "Die Verfügbarkeit setzen: ✓ frei, ✚ möchte gern zusätzlich arbeiten, ✕ nicht verfügbar.",
        "Die Sprache der App wählen — sie bestimmt auch die Sprache der Benachrichtigungen.",
        "Den Notfallkontakt hinterlegen; ihn sehen nur Geschäftsführung, Einsatzleitung und Administrator.",
        "Push-Benachrichtigungen einschalten.",
      ],
      status: [
        ["✓", "freier Tag."],
        ["✚", "Wunsch nach zusätzlicher Arbeit an diesem Tag."],
        ["✕", "gemeldete Nichtverfügbarkeit."],
      ],
      danach: [
        "Die gemeldete Verfügbarkeit sieht die Disposition direkt bei der Planung.",
        "Ein Nachweis mit Ablaufdatum löst 30 Tage vorher eine automatische Warnung bei der Verwaltung aus.",
        "Ein abgelaufener Nachweis sperrt nur, wenn die Sperre dafür eingeschaltet ist. Sonst ist er eine Erinnerung.",
      ],
      att: "Der Verfügbarkeitskalender ersetzt keinen Urlaubsantrag. Das ✕ ist eine Meldung; nur ein genehmigter Antrag setzt Urlaub.",
    },
  ],

  procedures: [
    {
      num: "M1", titre: "Auf den Wochenplan antworten",
      ziel: "Für jede angebotene Schicht eine Antwort hinterlegen.",
      voraussetzung: "Benachrichtigung über eine neue Schicht, oder die Woche ist im Reiter Plan sichtbar.",
      etapes: [
        { t: "Reiter **Plan** öffnen und die Woche wählen.", d: "Wochenwahl `KW 32 · 03.08-09.08.26` und die Pfeile ‹ › oben." },
        { t: "Die Karte jedes Tages lesen.", d: "Uhrzeit, Baustelle, Funktion (100 SI, 300 SAS …), Treffpunkt, Ansprechpartner, Kollegen, benannter Sakra." },
        { t: "Tag für Tag antworten.", d: "**✓ bestätigt** bei Annahme, sonst **✕ Ablehnen**. Ein Grund wird abgefragt und mit der Ablehnung übermittelt.", bild: "ma__plan__de" },
        { t: "Prüfen, dass kein Tag ohne Antwort bleibt.", d: "Ein Tag ohne Antwort bleibt bei der Einsatzleitung rot, und seine Stunden zählen nicht." },
      ],
      systemreaktion: [
        "Der Name wechselt im Wochenplan von rot auf grün.",
        "Die Stunden der Schicht gehen in die Wochensumme und in die Grundlage der Lohnrechnung ein.",
        "Die Einsatzleitung wird über jede Ablehnung samt Grund benachrichtigt.",
        "Der Chat-Faden der Baustelle wird zugänglich.",
      ],
      betroffen: [
        ["Einsatzleitung", "Zähler der fehlenden Bestätigungen, Farbe des Namens, Erinnerungen"],
        ["Lohn", "die Stunden werden nach der Durchführung zahlbar"],
        ["Kraftstoff", "eine Kraftstoff-Anfrage ist nur auf einer zugeteilten Schicht möglich"],
        ["Fahrgemeinschaft, Unterkunft", "der Bedarf wird aus den zugeteilten Schichten erkannt"],
      ],
      wichtig: "Ändert sich Uhrzeit oder Ort nach der Bestätigung, verfällt diese. Es wird erneut um eine Antwort gebeten.",
      ergebnis: "Alle Tage der Woche tragen eine Antwort, und der Stundenzähler oben rechts stimmt mit dem Plan überein.",
    },
    {
      num: "M2", titre: "Eine Kraftstoff-Anfrage stellen",
      ziel: "Einen Vorschuss für die Fahrt erhalten.",
      voraussetzung: "Startadresse im **Profil** aktuell, und die betreffende Schicht im Plan sichtbar (oder Fahrt ohne Schicht).",
      etapes: [
        { t: "Reiter **Anträge** → **⛽ Kraftstoff**.", d: "Ein Assistent in mehreren Schritten öffnet sich." },
        { t: "Die betreffende Schicht wählen.", d: "Oder « Besondere Fahrt » für eine Fahrt ohne Schicht.", bild: "ma__antr__de" },
        { t: "Die Fahrt eingeben.", d: "Startadresse, Umwege **mit Pflicht-Grund**, Ziele für Hin- und Rückfahrt." },
        { t: "Das Fahrzeug angeben.", d: "**Auto** oder **Bus**. Der zugrunde gelegte Verbrauch unterscheidet sich und wird vom Kraftstoff-Verantwortlichen eingestellt." },
        { t: "Die Anfrage senden.", d: "Die App zeigt eine Schätzung in Kilometern und Litern. Den endgültigen Betrag setzt der Kraftstoff-Verantwortliche." },
      ],
      systemreaktion: [
        "Der Kraftstoff-Verantwortliche erhält die Anfrage mit dem Detail der Fahrt.",
        "Bei Genehmigung entsteht eine Transaktion, und die Kraftstoff-Tabelle der Baustelle wird aktualisiert.",
        "Die Entscheidung geht an den Antragsteller, bei Ablehnung mit Grund.",
      ],
      betroffen: [
        ["Kraftstoff", "Warteschlange der Anfragen, vorgeschlagener und bewilligter Betrag"],
        ["Statistik", "Kraftstoffkosten der Baustelle"],
        ["Fahrgemeinschaft", "eine gemeinsame Fahrt kann mehrere Anfragen ersetzen"],
      ],
      wichtig: "Ein Umweg ohne Grund wird nicht angenommen. Der Grund muss den wirklichen Anlass nennen: Umleitung, Kollegen abholen, Material transportieren.",
      ergebnis: "Die Anfrage steht im Verlauf zuerst auf [chip:bleu]eingereicht[/chip], dann auf [chip:vert]genehmigt[/chip] mit dem bewilligten Betrag.",
    },
    {
      num: "M3", titre: "Einen Tankbeleg hochladen",
      ziel: "Den vorgestreckten Kraftstoff nachweisen.",
      voraussetzung: "Genehmigte Kraftstoff-Transaktion und Beleg der Tankstelle.",
      etapes: [
        { t: "Reiter **Anträge** → die betreffende Transaktion.", d: "Die Transaktion nennt den vorgestreckten Betrag." },
        { t: "Den Beleg fotografieren und die Summe eintragen.", d: "Die automatische Erkennung schlägt einen Betrag vor. Dieser Betrag muss geprüft werden: er wird nicht ungeprüft übernommen." },
        { t: "Senden.", d: "Der Nachweis wird im Datencenter abgelegt (Kategorie Tankbelege) und der Transaktion sowie der Baustelle zugeordnet." },
      ],
      systemreaktion: [
        "Ein Betrag unter dem Vorschuss erzeugt eine Schuld auf dem Konto des Mitarbeiters, der darüber informiert wird.",
        "Ein höherer Betrag erzeugt weder Schuld noch Guthaben.",
        "Eine spätere Korrektur betrifft nur die Differenz zum bereits erfassten Betrag.",
      ],
      betroffen: [
        ["Kraftstoff", "Warteschlange der Belege, Kontostand"],
        ["Lohn", "Einbehalt nur, wenn der Kraftstoff-Verantwortliche ihn aktiviert hat"],
        ["Datencenter", "Ablage und Zuordnung des Nachweises"],
      ],
      wichtig: "Ein Einbehalt wird vor der Lohnabrechnung angekündigt. Bei Uneinigkeit öffnet sich das Gespräch direkt auf der Transaktion.",
      ergebnis: "Die Transaktion trägt ihren Beleg, und die Warnung « Tankbeleg fehlt » verschwindet vom Bildschirm Plan.",
    },
    {
      num: "M4", titre: "Einen Leistungsnachweis hochladen (Funktion Sakra)",
      ziel: "Den Nachweis liefern, ohne den die Baustelle nicht abgerechnet werden kann.",
      voraussetzung: "Funktion **150 SA** auf der Schicht vergeben, erkennbar am ⭐ auf der Karte des Tages.",
      etapes: [
        { t: "Auf der betreffenden Schicht, Zeile **📄 LN**.", d: "Die Zeile zeigt `fehlt`, solange nichts hochgeladen ist.", bild: "ma__plan__de" },
        { t: "**hochladen** oder **digital erfasst** wählen.", d: "Foto des unterschriebenen Dokuments, oder Eingabe direkt in der App." },
        { t: "Senden.", d: "Das LN-Management erhält die Datei." },
      ],
      systemreaktion: [
        "Die Datei wird im Datencenter abgelegt und der Baustelle sowie dem Tag zugeordnet.",
        "Die Baustelle verlässt die Warteschlange « ohne LN » des LN-Managements.",
        "Der Haken LN wird bei der Annahme durch das LN-Management gesetzt, nicht beim Hochladen.",
      ],
      betroffen: [
        ["LN-Management", "Prüf-Warteschlange, Status der Baustelle"],
        ["Statistik", "die Stunden werden abrechenbar"],
        ["Teamleiter", "Eskalation bei der zweiten Ablehnung desselben Dokuments"],
      ],
      wichtig: "Bei einer Ablehnung wird der Grund in der Sprache des Mitarbeiters übermittelt. Das korrigierte Dokument muss erneut hochgeladen werden.",
      ergebnis: "Die Zeile LN wechselt von `fehlt` auf angenommen, und die Warnung verschwindet.",
    },
    {
      num: "M5", titre: "Eine Krankmeldung abgeben",
      ziel: "Die Einsatzleitung so früh informieren, dass ein Ersatz organisiert werden kann.",
      voraussetzung: "Keine. Die Meldung wird mit höchster Priorität behandelt.",
      etapes: [
        { t: "Reiter **Anträge** → **🤒 Krankmeldung**.", d: "Den Zeitraum angeben." },
        { t: "Die Bescheinigung anhängen, wenn sie vorliegt.", d: "Sonst kann sie später nachgereicht werden. Die Meldung darf deswegen nicht warten." },
        { t: "Senden.", d: "Eine Bestätigung erscheint." },
      ],
      systemreaktion: [
        "Die Einsatzleitung wird mit Priorität [chip:rouge]kritisch[/chip] benachrichtigt.",
        "Die Schichten des Zeitraums werden als Konflikt mit der Abwesenheit markiert.",
        "Die angehängte Bescheinigung wird im Dossier der Person im Datencenter abgelegt.",
      ],
      betroffen: [
        ["Einsatzleitung", "Organisation des Ersatzes"],
        ["Verwaltung", "Dossier und Abwesenheiten"],
        ["Lohn", "Behandlung der Abwesenheit"],
      ],
      wichtig: "Die Meldung kommt vor der Bescheinigung. Eine späte Meldung verzögert die Suche nach Ersatz.",
      ergebnis: "Der Antrag steht auf [chip:bleu]eingereicht[/chip], die Entscheidung kommt am selben Tag.",
    },
    {
      num: "M6", titre: "Material zurückgeben",
      ziel: "Die Rückgabe eines Teils erfassen und den Zähler der Teile in eigener Hand senken.",
      voraussetzung: "Teil vorhanden und QR lesbar.",
      etapes: [
        { t: "Reiter **Material** → **📷 QR-Code scannen**.", d: "Oder das Teil in der Liste **NOCH BEI MIR** wählen.", bild: "ma__material__de" },
        { t: "Das zurückgegebene Teil fotografieren.", d: "Das Foto ist Pflicht: es erlaubt der Materialwirtschaft die Bestätigung ohne weiteren Kontakt." },
        { t: "Senden.", d: "Der Status wechselt auf `Rückgabe wird geprüft`." },
      ],
      systemreaktion: [
        "Die Materialwirtschaft wird benachrichtigt und hat das Foto.",
        "Der Bestand wird nach der Bestätigung aktualisiert, nicht schon bei der Meldung.",
        "Eine zweite Rückgabe derselben Einheit wird abgelehnt.",
      ],
      betroffen: [
        ["Materialwirtschaft", "Warteschlange der Rückgaben, Bestand, Schwellen"],
        ["Einsatzleitung", "geplantes Material der Baustelle"],
      ],
      ergebnis: "Das Teil verlässt die Liste **NOCH BEI MIR** und steht im Verlauf auf [chip:vert]zurückgebracht[/chip].",
    },
  ],

  hintergrund: [
    {
      titre: "Bestätigung einer Schicht",
      txt: "Die Bestätigung entscheidet darüber, ob die Stunden zählen, und öffnet die daran hängenden Funktionen.",
      chaine: [
        { t: "Bestätigung" }, { t: "Name grün", s: "Wochenplan" }, { t: "Stunden", s: "gezählt" },
        { t: "Chat", s: "offen" }, { t: "Fahrgemeinschaft", s: "Erkennung" }, { t: "Lohn", s: "Grundlage" },
      ],
      geprueft: [
        "die Schicht ist nicht beendet (danach kann nur die Einsatzleitung bestätigen)",
        "keine gemeldete Abwesenheit steht diesem Tag entgegen",
        "Uhrzeit und Ort entsprechen denen, auf die sich die Bestätigung bezieht",
      ],
    },
    {
      titre: "Tankbeleg unter dem ausgezahlten Betrag",
      txt: "Die Differenz wird erfasst, gemeldet, und nur einbehalten, wenn der Kraftstoff-Verantwortliche die Aufrechnung aktiviert hat.",
      chaine: [
        { t: "Beleg < ausgezahlt" }, { t: "Schuld", s: "auf dem Konto" }, { t: "Meldung", s: "vor dem Lohn" },
        { t: "Aufrechnung", s: "wenn aktiviert" }, { t: "Nächste Anfrage", s: "geringerer Betrag" },
      ],
      geprueft: ["eine Korrektur betrifft nur die Differenz", "die Meldung kommt vor der Wirkung auf den Lohn"],
    },
    {
      titre: "Hochladen eines Leistungsnachweises",
      txt: "Ohne angenommenen LN ist die Baustelle nicht abrechenbar — und die geleisteten Stunden ebenso wenig.",
      chaine: [
        { t: "LN hochgeladen" }, { t: "Datencenter", s: "Ablage" }, { t: "LN-Management", s: "Prüfung" },
        { t: "Haken LN", s: "bei Annahme" }, { t: "Rechnung", s: "möglich" }, { t: "Statistik", s: "Erlöse" },
      ],
      geprueft: ["Zuordnung zu Baustelle und Tag", "Übermittlung des Ablehnungsgrunds in der Sprache des Mitarbeiters"],
    },
  ],

  zusammen: [
    ["**Einsatzleitung**", "Planung und Bestätigungen, Feststellung der Durchführung, Freigabe der Ist-Zeiten, Bearbeitung der Probleme auf der Baustelle."],
    ["**Kraftstoff**", "Anfragen, Belege, Kontostand. Zu jeder Transaktion ist ein Gespräch möglich."],
    ["**LN-Management**", "Prüfung der Leistungsnachweise. Der Ablehnungsgrund kommt in der Sprache des Mitarbeiters."],
    ["**Materialwirtschaft**", "Ausgabe und Rückgabe des Materials, Bestätigung anhand des Fotos."],
    ["**Verwaltung**", "Dokumente, Nachweise, Urlaub. Der Mitarbeiter sieht seine Stände, die Verwaltung sein Dossier."],
    ["**Lohnbuchhaltung**", "Lohnrechnung aus den freigegebenen Stunden. Lohnfragen laufen über Mitteilungen."],
    ["**Fuhrpark**", "Zuteilung eines Fahrzeugs und die damit verbundene Verantwortung: Zustand, Kraftstoff, Protokoll."],
  ],

  voisins: [
    { ic: "🧭", titre: "Einsatzleitung", txt: "Planung und Bestätigungen", href: "einsatzleiter.html" },
    { ic: "⛽", titre: "Kraftstoff", txt: "Bearbeitung der Anfragen", href: "kraftstoff.html" },
    { ic: "✅", titre: "LN-Management", txt: "Prüfung der Leistungsnachweise", href: "lnb.html" },
    { ic: "📦", titre: "Materialwirtschaft", txt: "Ausgabe und Rückgabe des Materials", href: "material.html" },
  ],

  notifs: {
    empfangen: [
      ["Neue Schicht angeboten", "Plan öffnen und antworten: bestätigen, ablehnen oder pendeln."],
      ["Schicht geändert", "Uhrzeit oder Ort hat sich geändert; die Bestätigung ist verfallen, eine neue Antwort wird erwartet."],
      ["Schicht storniert oder in Ausfall", "nichts zu tun. Den Tag neu einteilen."],
      ["Erinnerung an eine Bestätigung", "ein Tag der Woche ist ohne Antwort geblieben."],
      ["Entscheidung zu einem Antrag", "Genehmigung oder Ablehnung, mit Grund."],
      ["Leistungsnachweis abgelehnt", "korrigieren und erneut hochladen; der Grund kommt in der eigenen Sprache."],
      ["Tankbeleg fehlt (3, 7, 14 Tage)", "den Beleg hochladen. Es wird nichts gesperrt."],
      ["Kraftstoff-Einbehalt angekündigt", "eine Differenz wird von der nächsten Anfrage abgezogen."],
      ["Fahrzeug zugeteilt", "Übernahme von Zustand, Kraftstoff und Protokoll."],
      ["Material-Rückgabe erwartet", "nach Ende der Baustelle ist noch Material in eigener Hand."],
      ["Stellungnahme gefragt", "vor dem Abschluss des Vorgangs wird eine Stellungnahme erwartet."],
    ],
    ausgeloest: [
      ["Ablehnung einer Schicht", "Einsatzleitung, mit Grund"],
      ["Krankmeldung", "Einsatzleitung, Priorität kritisch"],
      ["Urlaubsantrag", "Verwaltung, Lohn, Teamleiter, Geschäftsführung"],
      ["Kraftstoff-Anfrage", "Kraftstoff-Verantwortlicher"],
      ["Hochladen eines LN", "LN-Management"],
      ["Material-Rückgabe", "Materialwirtschaft"],
      ["Meldung eines Problems auf der Baustelle", "Einsatzleitung"],
    ],
  },

  aufgabenTxt: "Das Profil Mitarbeiter hat keinen Bildschirm « Meine Aufgaben ». Was offen ist, zeigt das Warnband oben im Reiter Plan und die Punkte auf den Reitern.",
  verlaufTxt: "Die Handlungen des Mitarbeiters werden im Verlauf festgehalten: Bestätigungen, Ablehnungen, hochgeladene LN, Material-Rückgaben. Der globale Verlauf ist diesem Profil nicht zugänglich; jede Handlung wird dort dennoch ihrem Urheber zugeordnet.",

  fehler: [
    {
      titre: "Stunden fehlen im Reiter Stunden",
      erkennen: "Die Wochensumme liegt unter den geplanten Stunden, und eine Schicht trägt keine Bestätigung.",
      loesen: "Den Plan auf der betreffenden Woche öffnen und die Schicht bestätigen. Ist sie schon beendet, die Einsatzleitung um eine rückwirkende Bestätigung bitten.",
      danach: "Die Stunden kommen mit der Bestätigung hinzu, und die Grundlage der Lohnrechnung wird aktualisiert.",
    },
    {
      titre: "Bestätigung verschwunden",
      erkennen: "Eine bereits bestätigte Schicht fragt erneut nach einer Antwort, meist nach der Meldung « Schicht geändert ».",
      loesen: "Uhrzeit oder Ort hat sich geändert. Die Karte des Tages neu lesen und erneut bestätigen.",
      danach: "Die neue Bestätigung geht raus, und die Stunden werden auf die neue Uhrzeit gerechnet.",
    },
    {
      titre: "Warnung oben im Plan bleibt stehen",
      erkennen: "Das Band « LEISTUNGSNACHWEIS FEHLT » oder « Tankbeleg fehlt » bleibt nach einem Hochladen sichtbar.",
      loesen: "Das Band nennt alle betroffenen Schichten, auch aus anderen Wochen. Es verschwindet erst, wenn alle bearbeitet sind. Ein hochgeladener, aber noch nicht geprüfter LN löscht die Warnung nicht.",
      danach: "Das Band verschwindet, sobald alle Dateien hochgeladen und angenommen sind.",
    },
    {
      titre: "Planung an einem Tag mit ✕",
      erkennen: "Eine Schicht erscheint an einem Tag, der im Verfügbarkeitskalender mit ✕ markiert ist.",
      loesen: "Der Verfügbarkeitskalender ist eine Meldung, kein Urlaub. Die Schicht mit Grund ablehnen, oder einen Urlaubsantrag stellen, wenn es sich um eine Abwesenheit handelt.",
      danach: "Der Name bleibt rot, solange keine Antwort erfasst ist — genau das erwartet die Einsatzleitung als Signal.",
    },
    {
      titre: "Material-Zähler sinkt nach der Rückgabe nicht",
      erkennen: "Der Zähler « Teile bei dir » bleibt gleich.",
      loesen: "Den Verlauf prüfen: die Zeile steht wahrscheinlich auf `Rückgabe wird geprüft`. Der Bestand wird erst nach der Bestätigung aktualisiert. Fehlt die Zeile, den QR erneut scannen und die Rückgabe mit Foto melden.",
      danach: "Nach der Bestätigung steht das Teil auf zurückgebracht, und der Zähler sinkt.",
    },
  ],

  checkliste: {
    morgens: [
      "**Plan** öffnen und Uhrzeit und Baustelle der nächsten Schicht prüfen.",
      "Die Liste **Bereitlegen** lesen: PSA, Schuhe, Ausweise.",
      "Das Warnband prüfen (LN oder Tankbeleg offen).",
      "Auf die Tage der Woche antworten, die ohne Antwort geblieben sind.",
      "Die Benachrichtigungen ansehen.",
    ],
    abends: [
      "Den Check-in machen, falls noch nicht geschehen.",
      "Die Ist-Zeiten erfassen, wenn die Abweichung über 15 Minuten liegt.",
      "Den Leistungsnachweis hochladen, wenn die Funktion Sakra vergeben wurde.",
      "Den Tankbeleg des Tages hochladen.",
      "Material mit Foto zurückgeben, oder die Liste der Teile in eigener Hand prüfen.",
    ],
  },

  quickref: [
    ["Eine Schicht bestätigen", "Plan → Karte des Tages → ✓ bestätigt", "je Tag getrennt"],
    ["Eine Schicht ablehnen", "Plan → Karte des Tages → ✕ Ablehnen", "der Grund geht mit"],
    ["Die eigenen Stunden sehen", "Stunden → Tag / Woche / Monat", "Netto-Stunden, Pausen abgezogen"],
    ["Kraftstoff beantragen", "Anträge → ⛽ Kraftstoff", "Pflicht-Grund für jeden Umweg"],
    ["Einen Tankbeleg hochladen", "Anträge → Transaktion", "den erkannten Betrag prüfen"],
    ["Einen LN hochladen", "Plan → Zeile 📄 LN → hochladen", "oder direkt erfassen (`digital erfasst`)"],
    ["Eine Krankmeldung abgeben", "Anträge → 🤒 Krankmeldung", "zuerst melden, Bescheinigung später"],
    ["Urlaub beantragen", "Anträge → 🏖 Urlaub", "den Stand in Stunden prüfen"],
    ["Die Adresse ändern", "Profil → Meine Daten", "sie dient der Kraftstoff-Rechnung"],
    ["Nichtverfügbarkeit melden", "Profil → Meine Verfügbarkeit", "Meldung, kein Urlaub"],
    ["Material zurückgeben", "Material → QR-Scan + Foto", "Foto ist Pflicht"],
    ["Dem Team schreiben", "Chat → Faden der Baustelle", "nur die Kollegen der Baustelle"],
    ["Die Sprache wechseln", "Profil → Sprache", "die Benachrichtigungen folgen dieser Einstellung"],
  ],

  faq: [
    ["Warum wird kein Betrag angezeigt?", "Das Profil Mitarbeiter zeigt Netto-Stunden. Beträge (brutto, Zuschläge) erscheinen nicht in der App. Lohnfragen gehen über den Kanal Disposition an die Lohnbuchhaltung."],
    ["Kann man einzelne Tage annehmen und andere ablehnen?", "Ja. Jeder Tag wird für sich behandelt. Mit **pendeln** lässt sich eine Antwort auch aufschieben."],
    ["Reicht eine Antwort über WhatsApp?", "Nein. Eine WhatsApp-Rückmeldung muss von der Einsatzleitung geprüft und erfasst werden, bevor sie zählt. Die Antwort in der App wird sofort gespeichert."],
    ["Was passiert ohne Antwort?", "Der Name bleibt rot, die Stunden zählen nicht, und es kommen Erinnerungen. Die Einsatzleitung kann eine andere Person einplanen."],
    ["Kann eine beendete Schicht noch bestätigt werden?", "Nein. Rückwirkend bestätigen kann nur die Einsatzleitung."],
    ["Was wird aus Eingaben ohne Netz?", "Sie bleiben in einer Warteschlange und werden übertragen, sobald die Verbindung zurück ist. Eine zweite Eingabe würde ein Duplikat erzeugen."],
    ["Wer sieht den Notfallkontakt?", "Geschäftsführung, Einsatzleitung und Administrator."],
    ["Was ist ein Sakra?", "Der auf einer Schicht benannte Mitarbeiter, der den Leistungsnachweis liefert (Funktion **150 SA**). Ein ⭐ zeigt es auf der Karte des Tages. Ist kein Sakra benannt, liegt die Verantwortung beim ganzen Team."],
    ["Warum ist der Resturlaub ohne Antrag gesunken?", "Der Übertrag aus dem Vorjahr verfällt am 30. März. Der Vorgang steht mit Datum im Verlauf der Verwaltung."],
  ],

  glossar: [
    ["**Bereitlegen**", "Liste der Ausrüstung und Papiere, die vor der Abfahrt bereitzulegen sind."],
    ["**Treffpunkt**", "der vereinbarte Treffpunkt auf der Baustelle."],
    ["**Ansprechpartner**", "der Kundenkontakt auf der Baustelle: Name, Telefon, E-Mail."],
    ["**pendeln**", "aufgeschobene Antwort auf ein Schicht-Angebot."],
    ["**Ist-Zeiten**", "die tatsächlich geleisteten Zeiten, im Gegensatz zur geplanten Uhrzeit."],
    ["**Ausfallschicht**", "nicht durchgeführte Schicht, bezahlt oder unbezahlt je nach Entscheidung."],
    ["**Schwarzes Brett**", "Aushänge für alle, mit Lesebestätigung."],
  ],

  veux: [
    { q: "Auf den Wochenplan antworten", ou: "§ 8 · Ablauf M1" },
    { q: "Einen Tag ablehnen, ohne die Woche abzulehnen", ou: "§ 8 · Ablauf M1" },
    { q: "Kraftstoff beantragen", ou: "§ 8 · Ablauf M2" },
    { q: "Einen Tankbeleg hochladen", ou: "§ 8 · Ablauf M3" },
    { q: "Einen Leistungsnachweis hochladen", ou: "§ 8 · Ablauf M4" },
    { q: "Eine Krankmeldung abgeben", ou: "§ 8 · Ablauf M5" },
    { q: "Material zurückgeben", ou: "§ 8 · Ablauf M6" },
    { q: "Urlaub beantragen und den Stand sehen", ou: "§ 7 · Stunden, Anträge" },
    { q: "Nichtverfügbarkeit melden", ou: "§ 7 · Profil" },
    { q: "Die Startadresse ändern", ou: "§ 7 · Profil" },
    { q: "Fehlende Stunden verstehen", ou: "§ 12 · häufige Fehler" },
    { q: "Die Sprache der App wechseln", ou: "§ 7 · Profil" },
  ],

  quickstart: {
    intro: "Die App hat sechs Reiter. Drei Handlungen entscheiden über den Rest: auf die Schichten **antworten**, die Nachweise **hochladen** (LN, Tankbeleg), Probleme **melden**.",
    bereiche: [
      ["**Plan**", "geplante Woche, Bestätigungen, nächste Schicht"],
      ["**Stunden**", "Netto-Stunden und Resturlaub"],
      ["**Chat**", "Team der Baustelle und Kanal Disposition"],
      ["**Material**", "Teile in eigener Hand"],
      ["**Anträge**", "Kraftstoff, LN, Urlaub, Krankmeldung, Check-in"],
      ["**Profil**", "Adresse, Nachweise, Verfügbarkeit, Sprache"],
    ],
    morgens: [
      "Die nächste Schicht prüfen: Uhrzeit, Baustelle, Treffpunkt.",
      "Die Liste **Bereitlegen** vor der Abfahrt lesen.",
      "Auf die Tage ohne Antwort antworten.",
      "Das Warnband prüfen.",
      "Die Benachrichtigungen ansehen.",
    ],
    endeTitel: "Am Ende der Schicht",
    ende: [
      "Check-in bei der Ankunft gemacht (Anträge → 📍).",
      "Ist-Zeiten erfasst, wenn die Abweichung über 15 Minuten liegt.",
      "Leistungsnachweis hochgeladen, wenn die Funktion Sakra vergeben wurde.",
      "Tankbeleg fotografiert und gesendet.",
      "Material mit Foto zurückgegeben, oder die Liste der Teile geprüft.",
    ],
    regeln: [
      "Eine nicht bestätigte Schicht zählt nicht in den Stunden.",
      "Ein Umweg ohne Grund führt zur Ablehnung der Kraftstoff-Anfrage.",
      "Für jede Material-Rückgabe ist ein Foto Pflicht.",
      "Die Krankmeldung kommt vor der Bescheinigung.",
      "Eine Eingabe ohne Netz darf nicht wiederholt werden.",
    ],
    wenn: [
      ["Stunden fehlen", "Schicht nicht bestätigt: den Haken im Plan prüfen"],
      ["Bestätigung verschwunden", "Uhrzeit geändert: die Karte neu lesen und erneut bestätigen"],
      ["Warnung bleibt stehen", "mehrere Schichten sind genannt, manchmal aus anderen Wochen"],
      ["Planung an einem Tag mit ✕", "✕ ist eine Meldung: die Schicht ablehnen oder einen Antrag stellen"],
      ["Kein Netz", "normal eingeben; die Warteschlange überträgt, sobald das Netz zurück ist"],
      ["Lohnfrage", "Chat → Disposition → Lohnbuchhaltung"],
    ],
  },
};
