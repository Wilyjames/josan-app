// ============================================================
//  Unterweisung — Projektmanager.
//  Un seul ecran propre (Projekte & Nachtrage) et la rentabilite en lecture.
//  Le heft porte donc sur la tracabilite d'un Nachtrag : ce qui est convenu
//  au telephone et n'entre pas dans l'app n'est jamais facture.
// ============================================================
export default {
  rolle: "projektmanager",
  titel: "Projektmanager",
  ic: "📁",
  farbe: "#4A5B8C",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Der Projektmanager führt die Aufträge und ihre Nachträge. Eine zusätzliche Leistung, die nur mündlich vereinbart wurde, wird nicht bezahlt. Dieses Heft nennt die Pflichten, die daran hängen.",
  gilt: "alle Mitarbeiter mit dem Profil Projektmanager, auch vertretungsweise.",
  sous: "Projekte führen, Nachträge festhalten, Rentabilität im Blick behalten. Schriftlich, mit A-Nummer und Zeitraum.",
  coverBild: "uwd__projektmanager__projekte",
  coverLegende: "Projekte und Nachträge: der Auftrag und alles, was dazugekommen ist.",

  daten: [
    ["Projekte mit A-Nummer, Zeitraum und Auftraggeber", "Zuordnung von Leistung, Nachweis und Rechnung."],
    ["Nachträge mit Anlass, Umfang und Freigabe", "Abrechnung zusätzlicher Leistungen."],
    ["Rentabilität je Baustelle", "Steuerung des Projekts."],
  ],

  siehtMehr: [
    "Du siehst Vertragsdaten und Konditionen der Auftraggeber.",
    "Du siehst die wirtschaftliche Lage einzelner Baustellen.",
  ],

  pflichten: [
    {
      titel: "Projekte führen",
      sub: "die A-Nummer ist der Schlüssel des ganzen Hauses",
      lead: true,
      txt: "Nachweise, Rechnungen, Tankbelege und Kosten finden über die A-Nummer und den Zeitraum zueinander. Ein Projekt ohne saubere Nummer erzeugt Arbeit in vier anderen Abteilungen.",
      breitBild: ["uwd__projektmanager__projekte", "Projekte und Nachträge mit Zeitraum und Stand."],
      punkte: [
        "Lege jedes Projekt mit A-Nummer, Auftraggeber, Zeitraum und Ansprechpartner an, bevor die erste Schicht geplant wird.",
        "Halte Änderungen des Zeitraums nach. Ein verlängerter Auftrag, der in der Anwendung endet, lässt jede spätere Zuordnung ins Leere laufen.",
        "Trage den Ansprechpartner vollständig ein, mit Telefon und Mail. Das LN-Management braucht ihn genau dann, wenn du im Urlaub bist.",
      ],
    },
    {
      titel: "Nachträge",
      sub: "was nicht schriftlich steht, wurde nicht beauftragt",
      txt: "Ein Nachtrag entsteht auf der Baustelle, oft mündlich und unter Zeitdruck. Er wird nur dann zu Geld, wenn er festgehalten, freigegeben und einem Zeitraum zugeordnet ist.",
      punkte: [
        "Erfasse jeden Nachtrag am Tag, an dem du davon erfährst, mit Anlass, Umfang und Datum.",
        "Halte fest, wer ihn beim Auftraggeber freigegeben hat, und sichere die schriftliche Bestätigung.",
        "Verbinde den Nachtrag mit der A-Nummer und dem Zeitraum, damit Nachweis und Rechnung ihn finden.",
        "Informiere die Einsatzleitung, wenn ein Nachtrag zusätzliche Schichten bedeutet, und das LN-Management, wenn er eigene Nachweise braucht.",
      ],
      frist: "Nachtrag am Tag der Kenntnis erfassen, schriftliche Freigabe des Auftraggebers innerhalb einer Woche einholen.",
    },
    {
      titel: "Rentabilität im Blick",
      sub: "früh genug, damit es noch etwas nützt",
      punkte: [
        "Sieh die Rentabilität deiner Projekte regelmäßig an, nicht erst am Ende.",
        "Fehlt Erlös, prüfe zuerst, ob Nachweis und Rechnung zugeordnet sind, bevor du von Verlust sprichst.",
        "Ein Projekt, das dauerhaft zusetzt, gehört auf den Tisch der Geschäftsführung, mit Zahlen und mit einem Vorschlag.",
      ],
    },
  ],

  grenzen: [
    "Einsätze planen. Du sagst, was der Auftrag verlangt, die Einsatzleitung plant.",
    "Nachweise annehmen oder ablehnen.",
    "Rechnungen freigeben oder Beträge ändern.",
    "Eine zusätzliche Leistung zusagen, ohne sie festzuhalten.",
    "Konditionen eines Auftraggebers außerhalb des Betriebs erwähnen.",
  ],

  meldewege: [
    ["Nachtrag bedeutet zusätzliche Schichten", "Einsatzleitung, sofort."],
    ["Nachtrag braucht eigene Nachweise", "LN-Management."],
    ["Auftraggeber verweigert eine zugesagte Freigabe", "Geschäftsführung, mit dem Schriftverkehr."],
    ["Projekt dauerhaft defizitär", "Geschäftsführung und Statistik."],
  ],

  fristen: [
    ["Projekt anlegen", "vor der ersten geplanten Schicht"],
    ["Nachtrag erfassen", "am Tag der Kenntnis"],
    ["Schriftliche Freigabe einholen", "innerhalb einer Woche"],
    ["Zeitraum aktualisieren", "sobald er sich ändert"],
    ["Rentabilität prüfen", "monatlich"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Gibt es einen Nachtrag von gestern, der noch nicht erfasst ist?",
    "Fehlt zu einem Nachtrag die schriftliche Freigabe?",
    "Läuft ein Projektzeitraum aus, obwohl weiter gearbeitet wird?",
    "Hat ein Projekt Kosten, aber noch keinen Erlös?",
  ],

  fragen: [
    "Warum ist die A-Nummer für andere Abteilungen so wichtig?",
    "Was gehört zu einem Projekt, bevor die erste Schicht geplant wird?",
    "Wann erfasst du einen Nachtrag?",
    "Was brauchst du, damit ein Nachtrag abgerechnet werden kann?",
    "Wen informierst du, wenn ein Nachtrag zusätzliche Schichten bedeutet?",
    "Was prüfst du, bevor du von einem Verlust sprichst?",
    "Was passiert mit Zuordnungen, wenn der Projektzeitraum zu früh endet?",
    "Welche Entscheidungen gehören zur Einsatzleitung und nicht zu dir?",
    "Darfst du eine zusätzliche Leistung mündlich zusagen?",
    "Was tust du, wenn der Auftraggeber eine zugesagte Freigabe verweigert?",
  ],
};
