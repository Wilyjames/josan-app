// ============================================================
//  Unterweisung — Mitarbeiter.
//  Verifie dans le code : trois reponses a une Schicht avec motif
//  obligatoire au refus, tolerance de 15 min sur les Ist-Zeiten, mois clos
//  qui aiguille vers la Klarung, difference de Tankbeleg reportee sur la
//  demande suivante, Ubertrag d'Urlaub qui meurt le 30.03.
// ============================================================
import { FERN_DATUM, FERN_TEILNEHMER } from "./teilnehmer.mjs";

export default {
  rolle: "mitarbeiter",
  titel: "Mitarbeiter",
  ic: "👷",
  farbe: "#3C6598",
  geraet: "Telefon",
  verantwortung: "ma",
  mission: "Josan Cockpit ist das Arbeitsmittel, mit dem die Einsatzleitung dich erreicht, und mit dem du meldest, was du gearbeitet hast. Dieses Heft sagt dir, was du damit tun musst, bis wann, und was passiert, wenn eine Meldung ausbleibt.",
  gilt: "alle Mitarbeiter, die von der Einsatzleitung eine Schicht bekommen.",
  sous: "Was du in der App melden musst, bis wann, und was passiert, wenn eine Meldung ausbleibt.",
  coverBild: "uw__plan",
  coverLegende: "Der Startbildschirm auf deinem Telefon: Reiter Plan.",

  // ------------------------------------------------------------
  //  11.09.2026 — LA PREUVE N'EST PAS UNE SIGNATURE, C'EST UNE LISTE.
  //  le propriétaire : « ils ont eu une Fern-Unterweisung, ici les Mitarbeiter ne
  //  peuvent pas signer, il y a juste une Bestätigung comme quoi ils ont
  //  suivi la Fern-Unterweisung. » La derniere page de CE document ne porte
  //  donc pas douze lignes vides, mais les quarante-quatre noms de ceux qui
  //  y ont participe, et une attestation datee signee par l'Unterweiser.
  //  La liste est celle qu'il a dictee, orthographe comprise.
  // ------------------------------------------------------------
  fernUnterweisung: true,
  unterweisungDatum: FERN_DATUM,
  teilnehmer: FERN_TEILNEHMER,

  daten: [
    ["Material, das du in der Hand hast", "Bestand, Rückgabe, Ersatz."],
    ["Zuverlässigkeit (interne Kennzahl)", "siehe letzten Abschnitt. Für dich nicht sichtbar, auf Nachfrage bekommst du Auskunft."],
  ],

  pflichten: [
    {
      titel: "Der Wochenplan: jede Schicht braucht deine Antwort",
      sub: "die wichtigste Pflicht in diesem Heft",
      lead: true,
      txt: "Eine geplante Schicht ist erst dann eine zugesagte Schicht, wenn du geantwortet hast. Ohne deine Antwort bleibt dein Name bei der Einsatzleitung rot, deine Stunden werden nicht gezählt, und die Einsatzleitung muss dir hinterhertelefonieren.",
      telBilder: [
        ["uw__plan", "Reiter **Plan**: zuerst die nächste Schicht, dann die ganze Woche."],
        ["uw__schicht_ablehnen", "Die Schicht im Detail, mit den drei Antworten und dem Pflichtfeld für den Grund."],
      ],
      tabelle: {
        kopf: ["Deine Antwort", "Was sie bedeutet", "Was danach passiert"],
        zeilen: [
          ["[chip:vert]bestätigt[/chip]", "Ich komme, zur genannten Zeit, an den genannten Treffpunkt.", "Dein Name wird grün, deine Stunden zählen, die Planung steht."],
          ["[chip:rouge]Ablehnen[/chip]", "Ich kann diese Schicht nicht übernehmen.", "Der **Grund ist Pflicht**. Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen."],
          ["[chip:amber]Noch unsicher[/chip]", "Ich weiß es noch nicht.", "Die Einsatzleitung sieht, dass du dich meldest, und plant vorsichtshalber weiter. Die endgültige Antwort bleibt fällig."],
        ],
      },
      schritte: [
        { t: "Woche öffnen", d: "Reiter Plan, oben die Woche wählen. Rechts stehen Zahl der Einsätze und Netto-Stunden." },
        { t: "Tag antippen", d: "die Karte zeigt Uhrzeit, Baustelle, Treffpunkt, Ansprechpartner, Sakra, Kollegen und die Liste zum Bereitlegen." },
        { t: "Antworten", d: "bestätigen, ablehnen oder „Noch unsicher“. Beim Ablehnen den Grund schreiben." },
        { t: "Prüfen", d: "der Status steht danach in der Karte. Kein Status bedeutet: nicht geantwortet." },
      ],
      frist: "Antwort spätestens 48 Stunden nach Erhalt des Plans, bei kurzfristiger Planung noch am selben Tag. Nach dem Ende einer Schicht kannst du selbst nichts mehr bestätigen, das kann dann nur noch die Einsatzleitung nachtragen.",
      gut: ["Wenn kurzfristig etwas dazwischenkommt", "In der Karte gibt es „Kann nicht, Einsatzleitung informieren“ mit Pflichtgrund. Bei einer Absage am selben Tag rufst du zusätzlich an. Eine Nachricht in der App ersetzt den Anruf nicht, wenn die Schicht in wenigen Stunden beginnt."],
    },
    {
      titel: "Deine Zeiten",
      sub: "was am Ende in den Lohn läuft",
      txt: "Geplant ist geplant, gearbeitet ist gearbeitet. Weichen deine wirklichen Zeiten von der Planung ab, meldest du sie selbst. Bestätigte Ist-Zeiten fließen in den Lohn dieses Monats.",
      telBilder: [
        ["uw__zeiten_erfassen", "„Zeiten erfassen“ in der Karte der Schicht, von und bis."],
        ["uw__stunden", "Reiter **Stunden**: Netto-Stunden je Tag, Woche und Monat, dazu Urlaubsstand und Stundenkonto."],
      ],
      punkte: [
        "Erfasse deine Zeiten am Ende der Schicht, spätestens am nächsten Tag.",
        "Eine Abweichung von mehr als **15 Minuten** gegenüber der Planung wird geprüft, die Einsatzleitung bestätigt sie.",
        "Ist der Monat bereits abgerechnet, kannst du ihn nicht mehr ändern. Die App führt dich dann in die Klärung mit der Lohnbuchhaltung, mit Pflichtgrund. Deine Korrektur geht nicht verloren, sie wird entschieden.",
        "Im Reiter Stunden stehen nur Stunden. Beträge findest du dort nicht, das ist so gewollt.",
      ],
    },
    {
      titel: "Nachweise: Leistungsnachweis und Tankbeleg",
      sub: "ohne Papier keine Abrechnung",
      txt: "Zwei Papiere entscheiden darüber, ob eine Baustelle abgerechnet werden kann und ob Kraftstoff bezahlt wird. Beide kommen von der Baustelle, und beide gehen über dein Telefon in die App.",
      telBilder: [
        ["uw__antrag_ln", "Bereich **Leistungsnachweise** im Reiter Anträge."],
        ["uw__antrag_kraftstoff", "Bereich **Kraftstoff**: Anfrage, Belege und dein Saldo."],
      ],
      punkte: [
        "**Leistungsnachweis:** zuständig ist der Sakra der Schicht. Hat die Schicht keinen Sakra, ist das ganze Team zuständig. Du fotografierst den unterschriebenen Nachweis und lädst ihn hoch, mit Baustelle, A-Nummer und Leistungszeitraum, innerhalb von 2 Werktagen nach dem Ende des Leistungszeitraums.",
        "Solange ein LN fehlt, steht die Warnung oben im Plan. Sie verschwindet erst, wenn die Datei bearbeitet ist.",
        "Das LN-Management darf ablehnen und schreibt dazu, warum. Dann korrigierst du und lädst neu hoch. Eine Ablehnung ist kein Vorwurf, sie ist eine Bitte um Korrektur.",
        "**Tankbeleg:** jede freigegebene Kraftstoff-Anfrage braucht ihren Beleg, mit dem Betrag, der darauf steht, innerhalb von 3 Tagen nach dem Tanken.",
        "Ist dein Beleg niedriger als die Summe, die du bekommen hast, bleibt die Differenz auf deinem Konto stehen und wird von der nächsten Anfrage abgezogen.",
        "Fehlt ein Beleg, erinnert dich die App. Gesperrt wird nichts automatisch, es entscheidet der Kraftstoff-Bereich.",
      ],
    },
    {
      titel: "Wenn du ausfällst",
      sub: "Urlaub, Krankheit, Absage",
      telBilder: [
        ["uw__antrag_urlaub", "Urlaub und Abwesenheit: Art, von, bis, Anmerkung, Dokument."],
        ["uw__antrag_krank", "Krankmeldung, mit Platz für die Bescheinigung."],
      ],
      tabelle: {
        kopf: ["Fall", "Was du tust", "Frist"],
        zeilen: [
          ["**Urlaub**", "Antrag im Reiter Anträge, mit von und bis. Sind schon Schichten geplant, entscheidet zusätzlich die Einsatzleitung über die Freigabe.", "in der Regel 4 Wochen vorher"],
          ["**Krankheit**", "Krankmeldung in der App **und** Anruf bei der Einsatzleitung, bevor die Schicht beginnt.", "vor Schichtbeginn"],
          ["**Bescheinigung**", "Foto der Arbeitsunfähigkeitsbescheinigung an die Krankmeldung hängen.", "spätestens am vierten Kalendertag (§ 5 EFZG)"],
          ["**Kurzfristige Absage**", "„Kann nicht, Einsatzleitung informieren“ in der Karte, mit Grund, dazu ein Anruf.", "sofort"],
          ["**Künftig nicht verfügbar**", "Verfügbarkeit im Reiter Profil melden, damit du gar nicht erst eingeplant wirst.", "sobald du es weißt"],
        ],
      },
      wichtig: ["Resturlaub", "Urlaub, den du aus dem Vorjahr mitnimmst, verfällt am **30. März**. Was bis dahin nicht genommen ist, ist weg. Stelle deinen Antrag rechtzeitig."],
      hinweis: ["Warum der Anruf zusätzlich sein muss", "Eine Krankmeldung um fünf Uhr morgens liest niemand sofort. Die Einsatzleitung braucht in der Stunde vor Schichtbeginn eine Stimme am Telefon, sonst steht die Baustelle ohne Besetzung da."],
    },
    {
      titel: "Material, Fahrzeug und Schutzausrüstung",
      sub: "was du mitnimmst, läuft auf deinen Namen",
      telBilder: [
        ["uw__material", "Reiter **Material**: was auf deinen Namen läuft."],
        ["uw__material_scan", "Scannen mit der Kamera, oder den Code von Hand eintippen."],
      ],
      punkte: [
        "Bei Mitnahme und bei Rückgabe wird der QR gescannt. Was gescannt ist, steht auf deinem Namen, bis es zurückgebucht ist.",
        "Rückgabe am Ende des Einsatzes, Schaden oder Verlust sofort melden. Ein gemeldeter Schaden ist ein Vorgang, ein verschwiegener Schaden ist ein Problem.",
        "Zu jeder Funktion gehört eine Liste der Schutzausrüstung. Sie steht in der Karte der Schicht unter „PSA & Kleidung“, zusammen mit den Sicherheitshinweisen.",
        "Bestätige „PSA vollständig“ erst, wenn sie es wirklich ist. Diese Bestätigung ist eine Aussage über deine eigene Sicherheit.",
        "Bist du als Fahrer eingeteilt, prüfe vor der Abfahrt Fahrzeug, Ladung und Papiere. Mängel meldest du, bevor du losfährst, nicht danach.",
      ],
      telBilder2: [["uw__problem_melden", "„Problem melden“ aus der Karte der Schicht heraus."]],
    },
  ],

  grenzen: [
    "Eine Schicht nachträglich bestätigen, nachdem sie vorbei ist. Das kann nur die Einsatzleitung.",
    "Den Plan anderer Teams einsehen oder verändern.",
    "Dokumente, medizinische Unterlagen oder Unterkünfte anderer Mitarbeiter ansehen.",
    "Beträge, Zuschläge oder Kosten in der App suchen. Die App zeigt dir Netto-Stunden.",
    "Für einen Kollegen antworten, auch wenn er dich darum bittet. Er antwortet unter seinem Namen, du unter deinem.",
  ],

  meldewege: [
    ["Verspätung, Treffpunkt nicht auffindbar, Fahrzeug defekt", "„Problem melden“ in der Karte der Schicht, bei Eile zusätzlich Anruf."],
    ["Material fehlt oder ist kaputt", "Reiter Material, oder Chat der Baustelle."],
  ],

  fristen: [
    ["Schicht beantworten", "spätestens 48 Stunden nach Erhalt des Plans, bei kurzfristiger Planung am selben Tag"],
    ["Ist-Zeiten erfassen", "am Ende der Schicht, spätestens am nächsten Tag"],
    ["Leistungsnachweis hochladen", "innerhalb von 2 Werktagen nach dem Leistungszeitraum"],
    ["Tankbeleg hochladen", "innerhalb von 3 Tagen nach dem Tanken"],
    ["Krankmeldung", "vor Schichtbeginn, ohne Verzug, App und Anruf"],
    ["Arbeitsunfähigkeitsbescheinigung", "spätestens am vierten Kalendertag (§ 5 EFZG)"],
    ["Urlaubsantrag", "in der Regel 4 Wochen vorher"],
    ["Material zurückgeben", "am Ende des Einsatzes, Schaden sofort"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Steht oben im Plan eine Warnung, etwa ein fehlender Leistungsnachweis oder ein fehlender Tankbeleg?",
    "Sind alle Tage dieser Woche beantwortet?",
    "Stimmen Uhrzeit und Treffpunkt der nächsten Schicht?",
    "Habe ich meine Ist-Zeiten der letzten Schicht gemeldet?",
    "Ist ein neuer Aushang da, der eine Bestätigung verlangt?",
  ],

  fragen: [
    "Was passiert, wenn du auf eine geplante Schicht gar nicht antwortest?",
    "Welche drei Antworten hast du auf eine Schicht, und welche verlangt einen Grund?",
    "Bis wann meldest du deine wirklichen Arbeitszeiten, und ab welcher Abweichung wird geprüft?",
    "Wer lädt den Leistungsnachweis hoch, und was tust du, wenn er abgelehnt wird?",
    "Was geschieht, wenn dein Tankbeleg niedriger ist als der Betrag, den du bekommen hast?",
    "Du bist krank und deine Schicht beginnt in zwei Stunden. Was tust du, in welcher Reihenfolge?",
    "Bis wann muss die Arbeitsunfähigkeitsbescheinigung vorliegen?",
    "Wann verfällt der Resturlaub aus dem Vorjahr?",
    "Du hast Material gescannt und beschädigst es auf der Baustelle. Was tust du?",
    "Darfst du einen Bildschirmausschnitt mit dem Plan deines Teams an einen Bekannten schicken? Begründe kurz.",
  ],
};
