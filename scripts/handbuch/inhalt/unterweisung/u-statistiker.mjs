// ============================================================
//  Unterweisung — Statistiker.
//  Wortlaut : tous les couts remontent avec un VORSCHLAG de Zuordnung, il
//  accepte ou zuordnet manuellement ; la rentabilite par chantier se calcule
//  sur cette base ; un chantier deficitaire doit etre analyse et l'app doit
//  lui proposer des mesures.
// ============================================================
export default {
  rolle: "statistiker",
  titel: "Statistiker",
  ic: "📊",
  farbe: "#7A4E2E",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Der Statistiker sagt dem Haus, welche Baustelle trägt und welche zusetzt. Seine Zahlen werden zu Entscheidungen über Aufträge und Menschen, deshalb hängt an jeder Zuordnung mehr als eine Zeile.",
  gilt: "alle Mitarbeiter mit dem Profil Statistiker, auch vertretungsweise.",
  sous: "Kosten zuordnen, Rentabilität rechnen, Defizite erklären. Und nie eine Zahl liefern, deren Grundlage unvollständig ist.",
  coverBild: "uwd__statistiker__rentab",
  coverLegende: "Rentabilität je Baustelle: was hereinkommt, was hinausgeht.",

  daten: [
    ["Kosten aus allen Abteilungen mit Zuordnungsvorschlag", "Kostenrechnung je Baustelle."],
    ["Erlöse aus Rechnungen und A-Nummern", "Rentabilität."],
    ["Löhne und Stunden je Baustelle", "vollständige Kostenbasis."],
    ["eigene erfasste Kostenpositionen", "was sonst nirgends auftaucht."],
  ],

  siehtMehr: [
    "Du siehst Lohnkosten, also indirekt die Bezahlung einzelner Menschen.",
    "Du siehst, welche Baustelle Verlust macht, und damit oft, welche Entscheidung falsch war.",
  ],

  pflichten: [
    {
      titel: "Kosten zuordnen",
      sub: "der Vorschlag ist eine Vermutung, die Zuordnung ist deine Aussage",
      lead: true,
      txt: "Die Anwendung schlägt vor, welcher Baustelle ein Kostenposten gehört. Der Vorschlag stammt aus Regeln, nicht aus Kenntnis des Tages. Deine Bestätigung macht daraus eine Tatsache, auf die andere sich verlassen.",
      breitBild: ["uwd__statistiker__statzuord", "Kosten-Zuordnung mit Vorschlägen aus den Abteilungen."],
      punkte: [
        "Prüfe jeden Vorschlag gegen den Wochenplan, bevor du ihn annimmst.",
        "Bleibt ein Posten ohne klare Baustelle, ordne pauschal zu und halte fest, warum. Eine erklärte Pauschale ist besser als eine erfundene Genauigkeit.",
        "Lass nichts unzugeordnet liegen. Ein nicht zugeordneter Posten fehlt in jeder Auswertung und taucht später als Überraschung auf.",
      ],
      frist: "Vorschläge wöchentlich abarbeiten, spätestens vor dem Monatsschluss.",
    },
    {
      titel: "Rentabilität",
      sub: "eine Zahl, die nur mit vollständiger Grundlage gilt",
      breitBild: ["uwd__statistiker__rentab", "Rentabilität je Baustelle."],
      punkte: [
        "Prüfe vor jeder Auswertung, ob Nachweise und Rechnungen der Baustelle vorliegen. Ohne Erlös sieht jede Baustelle defizitär aus.",
        "Nenne bei jeder Zahl den Zeitraum und den Stand. Eine Zahl ohne Stichtag wird falsch zitiert.",
        "Vergleiche keine abgeschlossene mit einer laufenden Baustelle.",
      ],
    },
    {
      titel: "Defizite erklären",
      sub: "eine Analyse endet mit einem Vorschlag, nicht mit einem Schuldigen",
      breitBild: ["uwd__statistiker__defizit", "Defizit-Analyse mit möglichen Maßnahmen."],
      punkte: [
        "Suche zuerst die Ursache in der Datenlage: fehlender Nachweis, falsch zugeordneter Beleg, offener Rechnungsposten.",
        "Erst wenn die Grundlage stimmt, ist ein Defizit ein wirtschaftliches Problem.",
        "Schlage Maßnahmen vor, die jemand umsetzen kann, und nenne dazu die Abteilung, die sie umsetzen müsste.",
        "Beschreibe die Wirkung in Zahlen, nicht in Adjektiven.",
      ],
    },
  ],

  grenzen: [
    "Kosten anderer Abteilungen an der Quelle ändern. Du ordnest zu, du korrigierst nicht ihre Eintragung.",
    "Löhne, Nachweise oder Beträge freigeben.",
    "Personalentscheidungen aus deinen Zahlen ableiten. Du lieferst die Grundlage, entschieden wird anderswo.",
    "Zahlen weitergeben, deren Grundlage du als unvollständig kennst.",
  ],

  meldewege: [
    ["Grundlage unvollständig, Auswertung wird angefragt", "Anfragende Stelle informieren, mit dem, was fehlt."],
    ["Fehlende Rechnung oder fehlender Nachweis", "LN-Management, vor dem Monatsschluss."],
    ["Systematischer Fehler in den Zahlen", "Administrator und Geschäftsführung."],
    ["Dauerhaft defizitäre Baustelle", "Geschäftsführung, mit Maßnahmenvorschlag."],
  ],

  fristen: [
    ["Zuordnungsvorschläge abarbeiten", "wöchentlich"],
    ["Alle Posten zugeordnet", "vor dem Monatsschluss"],
    ["Auswertung mit Stichtag versehen", "bei jeder Weitergabe"],
    ["Defizitäre Baustelle melden", "im Monat der Feststellung"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Wie viele Posten warten auf Zuordnung?",
    "Welche Baustelle hat Kosten, aber keinen Erlös?",
    "Steht eine Auswertung an, deren Grundlage unvollständig ist?",
    "Gibt es eine Zahl, die ich weitergegeben habe und die sich seither geändert hat?",
  ],

  fragen: [
    "Was ist der Unterschied zwischen einem Zuordnungsvorschlag und einer Zuordnung?",
    "Was tust du mit einem Posten, der zu keiner Baustelle passt?",
    "Warum sieht eine Baustelle ohne Rechnung immer defizitär aus?",
    "Was gehört zu jeder Zahl, die du weitergibst?",
    "Wo suchst du die Ursache eines Defizits zuerst?",
    "Wie muss ein Maßnahmenvorschlag beschaffen sein, damit er nützt?",
    "Darfst du eine Kosteneintragung einer anderen Abteilung ändern?",
    "Was tust du, wenn eine Auswertung verlangt wird, deren Grundlage unvollständig ist?",
    "Wem meldest du einen systematischen Fehler?",
    "Warum leitest du aus deinen Zahlen keine Personalentscheidungen ab?",
  ],
};
