// ============================================================
//  Unterweisung — Geschäftsführung.
//  Elle voit tout : chiffres de toutes les Abteilungen, rapports, verlauf,
//  notation. Le heft porte donc surtout sur la retenue et sur la decision
//  ecrite, plus que sur des gestes.
// ============================================================
export default {
  rolle: "chefin",
  titel: "Geschäftsführung",
  ic: "💼",
  farbe: "#7A2F3E",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Geschäftsführung sieht in dieser Anwendung alles: jede Zahl, jede Entscheidung, jeden Menschen. Wer alles sieht, trägt zwei Pflichten zugleich, die Pflicht zu entscheiden und die Pflicht zu schweigen. Dieses Heft nennt beide.",
  gilt: "die Geschäftsführung und jede Person, die dieses Profil vertretungsweise führt.",
  sous: "Zahlen lesen, Entscheidungen treffen, sie schriftlich hinterlassen. Und mit dem Blick auf alles verantwortlich umgehen.",
  coverBild: "uwd__chefin__gfcockpit",
  coverLegende: "Das Zahlen-Cockpit: der Betrieb auf einem Bildschirm.",

  daten: [
    ["Kennzahlen aller Abteilungen, Erlöse und Kosten je Baustelle", "Steuerung des Betriebs."],
    ["Berichte, die aus den Abteilungen hochlaufen", "Entscheidungsgrundlage."],
    ["Zuverlässigkeit und Stellungnahmen einzelner Mitarbeiter", "Personalentscheidungen, im Einzelfall."],
    ["Verlauf: wer hat was wann getan", "Kontrolle und Nachvollziehbarkeit."],
  ],

  siehtMehr: [
    "Du siehst Löhne, Stundensätze und Kosten, also die wirtschaftliche Lage jedes Einzelnen.",
    "Du siehst medizinische Hinweise, Sperren und Dokumente aus der Personalakte.",
    "Du siehst den vollständigen Verlauf, also auch Fehler einzelner Mitarbeiter.",
  ],

  pflichten: [
    {
      titel: "Zahlen lesen, bevor du entscheidest",
      sub: "eine Kennzahl ohne Herkunft ist ein Gerücht",
      lead: true,
      txt: "Das Zahlen-Cockpit rechnet aus dem, was die Abteilungen eintragen. Eine Zahl ist deshalb immer auch eine Aussage über die Sorgfalt derjenigen, die sie erzeugt haben.",
      breitBild: ["uwd__chefin__gfcockpit", "Zahlen-Cockpit: Stunden, Kosten, Erlöse, offene Punkte."],
      punkte: [
        "Prüfe bei einer auffälligen Zahl zuerst, ob die Grundlage vollständig ist: fehlende Nachweise, nicht zugeordnete Rechnungen und offene Bestätigungen verzerren jede Auswertung.",
        "Vergleiche nicht zwei Zeiträume, von denen einer noch nicht abgeschlossen ist.",
        "Frage die Abteilung, bevor du aus einer Zahl eine Maßnahme machst. Der schnellste Weg zu einer falschen Entscheidung ist eine richtige Zahl ohne Zusammenhang.",
      ],
    },
    {
      titel: "Berichte und Überwachung",
      sub: "was aus den Abteilungen hochkommt",
      breitBild: ["uwd__chefin__berichte", "Berichte aus allen Abteilungen."],
      punkte: [
        "Ein Bericht, den niemand liest, hört auf zu erscheinen. Gib Rückmeldung, auch kurz.",
        "Aufgaben, die du zuweist, brauchen ein Ziel und ein Datum. Die Antwort der Abteilung ist ihre Planung, nicht ihr Einverständnis.",
        "Verfolge zugewiesene Aufgaben über die Überwachung, nicht über Nachfragen im Flur. Der schriftliche Weg ist der, der später noch nachvollziehbar ist.",
      ],
      breitBild2: ["uwd__chefin__ueberwachung", "Überwachung: Fortschritt der zugewiesenen Aufgaben."],
    },
    {
      titel: "Entscheidungen über Menschen",
      sub: "die einzige Stelle, an der eine Kennzahl zu einer Folge wird",
      txt: "Die Zuverlässigkeits-Kennzahl ist eine Hilfe, kein Urteil. Sie beschreibt Ereignisse, sie kennt keine Umstände.",
      punkte: [
        "Triff keine Personalentscheidung allein aufgrund einer Zahl. Lies den Fall, lies die Darstellung des Betroffenen.",
        "Eine Entscheidung zur Schuldfrage ist umkehrbar. Nimm sie zurück, wenn sich die Grundlage als falsch erweist, und dann fällt auch der Abzug weg.",
        "Änderst du das Barem, gilt die Änderung nur für die Zukunft. Bereits eingetragene Ereignisse behalten ihren Wert, damit niemandes Vergangenheit umgeschrieben wird.",
        "Was du über Gesundheit, Herkunft oder finanzielle Lage eines Mitarbeiters siehst, bleibt bei dir. Auch gegenüber anderen Führungskräften, wenn sie es für ihre Aufgabe nicht brauchen.",
      ],
      wichtig: ["Der Blick auf alles ist kein Freibrief", "Jeder Aufruf ist protokolliert, auch deiner. Sieh nur an, was eine Entscheidung braucht. Neugier hinterlässt in dieser Anwendung dieselbe Spur wie Arbeit."],
    },
    {
      titel: "Zugänge und Rollen",
      sub: "gemeinsam mit dem Administrator",
      punkte: [
        "Ein Zugang wird eingerichtet, wenn jemand anfängt, und gesperrt am Tag, an dem er aufhört. Nicht später.",
        "Ein Profil bekommt die Rechte seiner Aufgabe, nicht die seines Vertrauens.",
        "Eine Rechteänderung wird begründet und bleibt im Verlauf sichtbar.",
        "Geteilte Zugänge gibt es nicht. Wer vertritt, arbeitet unter seinem eigenen Namen.",
      ],
    },
  ],

  grenzen: [
    "Zahlen einer Abteilung selbst korrigieren, statt die Korrektur dort veranlassen zu lassen.",
    "Löhne oder Zeiten eines abgeschlossenen Monats ändern. Das läuft über die Klärung der Lohnbuchhaltung.",
    "Nachweise annehmen oder ablehnen, Kraftstoff freigeben, Dokumente prüfen. Jede dieser Handlungen hat ihr Profil und ihre Spur.",
    "Personenbezogene Angaben aus der Anwendung außerhalb des Betriebs verwenden.",
  ],

  meldewege: [
    ["Verdacht auf einen systematischen Fehler in den Zahlen", "Statistiker und Administrator, gemeinsam."],
    ["Eine Abteilung schafft ihre Arbeit dauerhaft nicht", "Teamleiter, mit einer Aufgabe und einem Datum."],
    ["Anfrage einer Behörde oder eines Auftraggebers zu Daten", "Verwaltung, und vor jeder Herausgabe prüfen, was verlangt wird."],
  ],

  fristen: [
    ["Zahlen-Cockpit durchsehen", "wöchentlich, und vor jeder Entscheidung"],
    ["Bericht beantworten", "innerhalb einer Woche"],
    ["Zugang eines ausscheidenden Mitarbeiters sperren", "am letzten Arbeitstag"],
    ["Entscheidung zur Schuldfrage", "erst nach Anhörung des Betroffenen"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Welche Zahl hat sich verändert, und kenne ich den Grund?",
    "Welche zugewiesene Aufgabe ist überfällig?",
    "Gibt es eine Entscheidung, die auf mich wartet?",
    "Ist ein Zugang offen, der geschlossen gehört?",
  ],

  fragen: [
    "Was prüfst du, bevor du aus einer auffälligen Kennzahl eine Maßnahme machst?",
    "Warum darf eine Personalentscheidung nicht allein auf der Zuverlässigkeits-Kennzahl beruhen?",
    "Was geschieht mit bereits eingetragenen Ereignissen, wenn das Barem geändert wird?",
    "Wann wird der Zugang eines ausscheidenden Mitarbeiters gesperrt?",
    "Warum ist ein geteilter Zugang auch für eine Vertretung ausgeschlossen?",
    "Welche Spur hinterlässt dein eigener Blick in die Anwendung?",
    "Was tust du, wenn eine Zahl einer Abteilung offensichtlich falsch ist?",
    "Wem gegenüber darfst du medizinische Hinweise aus der Personalakte erwähnen?",
    "Wie verfolgst du eine zugewiesene Aufgabe nach?",
    "Eine Entscheidung zur Schuldfrage erweist sich als falsch. Was ist möglich?",
  ],
};
