// ============================================================
//  Unterweisung — LN-Management.
//  Wortlaut : chaque Baustelle doit avoir un LN et un Rechnung zugeordnet ;
//  le LN-Manager verifie, accepte (le chantier se coche) ou refuse EN
//  ECRIVANT POURQUOI ; il peut reclamer au Sakra ; la Zuordnung se fait par
//  Baustelle, par A-Nummer et par Leistungszeitraum ; il recoit aussi les
//  Tankbelege et gere les fichiers (archiver, supprimer).
// ============================================================
export default {
  rolle: "lnb",
  titel: "LN-Management",
  ic: "✅",
  farbe: "#3E7A4C",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Das LN-Management entscheidet, ob eine geleistete Arbeit auch eine abrechenbare Arbeit ist. Jede Baustelle braucht ihren Leistungsnachweis und ihre Rechnung. Fehlt der Nachweis, hat der Betrieb gearbeitet und wird nicht bezahlt.",
  gilt: "alle Mitarbeiter mit dem Profil LN-Management, auch vertretungsweise.",
  sous: "Nachweise prüfen, zuordnen, anfordern. Und jede Ablehnung so schreiben, dass sie ohne Rückfrage verstanden wird.",
  coverBild: "uwd__lnb__ln",
  coverLegende: "Leistungsnachweise: welche Baustelle hat ihren Nachweis, welche nicht.",

  daten: [
    ["Leistungsnachweise mit Baustelle, A-Nummer und Zeitraum", "Abrechnung gegenüber dem Auftraggeber."],
    ["Ablehnungen und ihre Gründe", "Nachbesserung, Nachweis der Prüfung."],
    ["Tankbelege und andere eingehende Dateien", "Ordnung im Speicher, Zuordnung zur Baustelle."],
  ],

  siehtMehr: [
    "Du siehst Unterlagen der Auftraggeber, teils mit Namen und Unterschriften Dritter.",
    "Du siehst, wer wann welchen Nachweis geliefert hat, und wer säumig ist.",
  ],

  pflichten: [
    {
      titel: "Prüfen und entscheiden",
      sub: "annehmen heißt bestätigen, dass abgerechnet werden darf",
      lead: true,
      txt: "Ein angenommener Nachweis hakt die Baustelle ab. Alles, was danach an dieser Stelle fehlt, fällt niemandem mehr auf. Deshalb ist die Prüfung der eigentliche Kern dieses Profils.",
      breitBild: ["uwd__lnb__ln", "Der Bereich Leistungsnachweise mit offenen und erledigten Baustellen."],
      punkte: [
        "Prüfe Datum, Zeitraum, Anzahl der Leute, Baustelle und Unterschrift, bevor du annimmst.",
        "Nimm nichts an, was du nicht lesen kannst. Ein unscharfes Foto ist kein Nachweis, sondern ein Versprechen.",
        "Lehnst du ab, schreibe den Grund in einem Satz, den der Sakra ohne dich versteht: was fehlt, und was er tun soll.",
        "Eine Ablehnung ist keine Strafe. Sie wirkt allerdings auf die Zuverlässigkeit des Mitarbeiters, also lehne nur ab, wenn wirklich etwas fehlt.",
      ],
      frist: "eingegangenen Nachweis innerhalb von zwei Arbeitstagen prüfen.",
    },
    {
      titel: "Zuordnen",
      sub: "drei Wege zur richtigen Baustelle",
      txt: "Ein Nachweis, der an der falschen Baustelle hängt, ist so schädlich wie ein fehlender: die eine Baustelle gilt als erledigt, die andere bleibt offen.",
      tabelle: {
        kopf: ["Weg", "Wann er passt"],
        zeilen: [
          ["**Direkt an die Baustelle**", "ein Nachweis, ein Tag, ein Kasten."],
          ["**Über die A-Nummer**", "der Auftrag zieht sich über mehrere Baustellen desselben Kunden."],
          ["**Über den Leistungszeitraum**", "ein Nachweis deckt mehrere Tage ab, von und bis."],
        ],
      },
      punkte: [
        "Hat der Sakra falsch zugeordnet, korrigiere die Zuordnung, statt den Nachweis abzulehnen. Der Mann war auf der Baustelle, nur das Feld war falsch.",
        "Nimm den Vorschlag der Anwendung an oder ordne von Hand zu, aber lass nichts unzugeordnet liegen.",
        "Rechnung und Nachweis gehören an denselben Kasten. Prüfe bei der Zuordnung der Rechnung, ob der Nachweis schon da ist.",
      ],
    },
    {
      titel: "Anfordern und nachhalten",
      sub: "ein fehlender Nachweis wird eingefordert, nicht abgewartet",
      punkte: [
        "Fordere fehlende Nachweise beim Sakra der Schicht an. Hat die Schicht keinen Sakra, geht die Anforderung an das ganze Team.",
        "Die Anforderung läuft über die Anwendung, damit sie datiert ist und in der Liste des Mitarbeiters erscheint.",
        "Bleibt sie zweimal ohne Antwort, informierst du die Einsatzleitung und die Teamleitung.",
        "Bei jeder Baustelle ohne Nachweis stehen dir Ansprechpartner, Telefon und Mail des Auftraggebers zur Verfügung. Nutze sie, bevor eine Rechnung platzt.",
      ],
      frist: "erste Anforderung, sobald der Nachweis zwei Werktage überfällig ist, danach wöchentlich.",
    },
    {
      titel: "Dateien und Speicher",
      sub: "Ordnung, weil später jemand suchen wird",
      breitBild: ["uwd__lnb__speicher", "Speicher: die Dateien des Hauses und ihr Platz."],
      punkte: [
        "Bearbeitete Dateien werden archiviert, nicht gesammelt.",
        "Lösche nur, was bearbeitet und zugeordnet ist, und nie, wenn eine Rechnung noch offen ist.",
        "Auch Tankbelege laufen hier ein. Ordne sie zu oder gib sie an den Kraftstoff-Bereich weiter, statt sie liegen zu lassen.",
      ],
      wichtig: ["Löschen ist endgültig", "Eine gelöschte Datei kommt nicht zurück, und ein gelöschter Nachweis ist eine Rechnung, die niemand mehr belegen kann. Im Zweifel archivieren."],
    },
  ],

  grenzen: [
    "Einen Nachweis selbst erstellen oder ergänzen. Er kommt von der Baustelle, mit der Unterschrift des Auftraggebers.",
    "Zeiten, Löhne oder Planungen ändern.",
    "Kraftstoff-Beträge freigeben.",
    "Einen Nachweis annehmen, den du nicht lesen kannst, um eine Frist zu halten.",
    "Im Wochenplan etwas anderes ändern als das Häkchen für Nachweis und Rechnung.",
  ],

  meldewege: [
    ["Nachweis kommt trotz zweier Anforderungen nicht", "Einsatzleitung und Teamleitung."],
    ["Auftraggeber bestreitet die Leistung", "sofort Geschäftsführung, mit Vorgang und Unterlagen."],
    ["Rechnung ohne passenden Nachweis", "Statistik und Geschäftsführung, bevor der Monat schließt."],
    ["Tankbeleg im Eingang", "Kraftstoff-Bereich."],
  ],

  fristen: [
    ["Eingegangenen Nachweis prüfen", "innerhalb von zwei Arbeitstagen"],
    ["Ablehnung begründen", "im selben Vorgang, in einem Satz"],
    ["Fehlenden Nachweis anfordern", "ab zwei Werktagen Verzug, danach wöchentlich"],
    ["Nachweis zuordnen", "am Tag der Annahme"],
    ["Dateien archivieren", "nach Bearbeitung"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Welche Nachweise sind eingegangen und noch nicht geprüft?",
    "Welche Baustelle der Vorwoche hat noch keinen Nachweis?",
    "Welche Anforderung ist zweimal ohne Antwort geblieben?",
    "Liegt ein Nachweis ohne Zuordnung?",
    "Schließt in dieser Woche ein Monat, in dem noch etwas offen ist?",
  ],

  fragen: [
    "Was bedeutet es für die Baustelle, wenn du einen Nachweis annimmst?",
    "Was gehört in eine Ablehnung, damit der Sakra sie ohne Rückfrage versteht?",
    "Welche drei Wege gibt es, einen Nachweis einer Baustelle zuzuordnen?",
    "Der Sakra hat den richtigen Nachweis falsch zugeordnet. Ablehnen oder korrigieren?",
    "Ab wann forderst du einen fehlenden Nachweis an, und über welchen Weg?",
    "Was tust du, wenn eine Anforderung zweimal unbeantwortet bleibt?",
    "Wann darf eine Datei gelöscht werden, und wann nicht?",
    "Was tust du mit einem Tankbeleg, der bei dir eingeht?",
    "Warum darfst du einen unlesbaren Nachweis nicht annehmen, auch wenn die Frist drängt?",
    "Was darfst du im Wochenplan ändern?",
  ],
};
