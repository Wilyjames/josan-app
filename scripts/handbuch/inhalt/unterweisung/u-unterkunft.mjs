// ============================================================
//  Unterweisung — Unterkunft.
//  Profil a part entiere depuis la decision du 08.08.2026, et non un simple
//  module : il a son compte, son menu et ses obligations propres. Sa matiere
//  vient de `inhalt/m-unterkunft.mjs` (ce qu'il peut, ce qu'il ne peut pas)
//  et des vues ouvertes par `DISPO_ALLOW.unterkunft`.
// ============================================================
export default {
  rolle: "unterkunft",
  titel: "Unterkunft",
  ic: "🏠",
  farbe: "#7A6A2E",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Unterkunft sorgt dafür, dass jeder, der weit von zu Hause arbeitet, ein Bett hat, und dafür, dass der Betrieb kein Haus bezahlt, in dem niemand schläft. Beides hängt an denselben Eintragungen.",
  gilt: "alle Mitarbeiter mit dem Profil Unterkunft, auch vertretungsweise.",
  sous: "Häuser, Plätze, Verträge und Zahlungen. Wer wo schläft, folgt der Planung und nicht umgekehrt.",
  coverBild: "uwd__unterkunft__unterkunft",
  coverLegende: "Der Bereich Unterkunft: Häuser, Belegung, Verträge, Zahlungen.",

  daten: [
    ["Häuser mit Adresse, Plätzen, Miete und Vertrag", "Kosten und Verfügbarkeit."],
    ["Belegung Tag für Tag, mit Namen", "wer schläft wo, und wie viele Plätze frei sind."],
    ["Abwesenheiten der Mitarbeiter", "ein Abwesender gibt ein Bett frei, das ist die Zahl hinter der Auslastung."],
    ["Zahlungen und offene Mieten", "Kontrolle der laufenden Kosten."],
  ],

  siehtMehr: [
    "Du siehst, wer mit wem in einem Haus schläft, und wie lange.",
    "Du siehst Abwesenheiten, aus denen sich manchmal Rückschlüsse auf Privates ziehen lassen.",
    "Du siehst Adressen von Häusern und Wegen, die nicht für den Umlauf im Betrieb gedacht sind.",
  ],

  pflichten: [
    {
      titel: "Häuser und Plätze",
      sub: "die Belegung ist eine Tatsache, keine Schätzung",
      lead: true,
      txt: "Ein Haus wird mit Namen, Art, Adresse, zugehöriger Baustelle, Entfernung, Zahl der Plätze und Miete geführt. Wer dort schläft, wird für einen Zeitraum eingetragen. Eine Belegung, die nur im Kopf existiert, taucht weder in der Auslastung noch in den Kosten auf.",
      breitBild: ["uwd__unterkunft__unterkunft", "Häuser, Belegung und die Warnungen des Bereichs."],
      punkte: [
        "Trage eine Zuteilung mit von und bis ein, nicht offen. Ein offener Zeitraum belegt ein Bett bis in alle Ewigkeit.",
        "Pflege die Zahl der Plätze ehrlich. Ein Haus mit fünf Betten, das für sechs geführt wird, erzeugt jede Woche eine falsche Entscheidung.",
        "Prüfe die Warnungen: Unterbelegung, leeres Haus, nahe Vertragsfrist. Sie kommen früh genug, damit man noch handeln kann.",
        "Die Schwellen des Bereichs (ab welcher Entfernung ein Bedarf wahrscheinlich ist, ab welcher Quote ein Haus als unterbelegt gilt, wie viele Tage vor einer Frist gewarnt wird) sind Einstellungen des Hauses. Ändere sie nur nach Absprache.",
      ],
      frist: "Belegung eintragen, sobald die Planung steht, und ändern am Tag, an dem sich die Planung ändert.",
    },
    {
      titel: "Abwesenheiten",
      sub: "ein Abwesender gibt ein Bett frei",
      txt: "Urlaub, Krankheit und Schulung verändern die Belegung, ohne dass jemand ein Haus kündigt. Deshalb gehört der Bildschirm der Abwesenheiten zu deiner täglichen Arbeit und nicht zu der eines anderen.",
      breitBild: ["uwd__unterkunft__abwesenheiten", "Abwesenheiten: was die Auslastung wirklich verändert."],
      punkte: [
        "Sieh die Abwesenheiten der kommenden Woche durch, bevor du eine zusätzliche Unterkunft suchst.",
        "Ein länger Abwesender, dessen Bett bezahlt weiterläuft, ist ein Fall für die Geschäftsführung, nicht für eine stille Verlängerung.",
        "Melde der Einsatzleitung, wenn eine Planung ein Bett verlangt, das es nicht gibt. Lieber eine Frage zu viel als zwei Männer ohne Zimmer um 22 Uhr.",
      ],
    },
    {
      titel: "Verträge und Zahlungen",
      sub: "die Kündigungsfrist ist die einzige Frist, die niemand nachholt",
      punkte: [
        "Führe zu jedem Haus Laufzeit, Abrechnungszyklus, Fälligkeit und Kündigungsfrist. Eine versäumte Kündigungsfrist kostet eine ganze Vertragsperiode.",
        "Prüfe monatlich die offenen Mieten. Eine nicht bezahlte Miete ist ein Vorgang, kein Versehen.",
        "Eine Zusammenlegung oder eine Kündigung schlägst du vor, entschieden wird sie von der Verwaltung und der Geschäftsführung. Der Bildschirm rechnet, er entscheidet nicht.",
        "Ein leeres Haus, das weiterläuft, meldest du, statt zu warten, ob sich wieder Bedarf ergibt.",
      ],
      frist: "Kündigungsfrist: spätestens vier Wochen vor dem letzten möglichen Kündigungstag vorlegen. Zahlungen: monatlich prüfen.",
      wichtig: ["Was du vorschlägst und was du entscheidest", "Der Bereich zeigt Unterbelegung und Fristen, er darf aber niemandem sein Bett nehmen. Jede Zusammenlegung berührt Menschen, die nach der Schicht schlafen wollen: sie wird angekündigt, nicht verfügt."],
    },
  ],

  grenzen: [
    "Eine Zusammenlegung oder eine Kündigung allein entscheiden. Der Bildschirm schlägt vor, die Verwaltung und die Geschäftsführung entscheiden.",
    "Aus diesem Bereich heraus planen. Die Unterkunft folgt der Planung, sie befiehlt sie nicht.",
    "Medizinische oder Lohndaten der untergebrachten Menschen ansehen.",
    "Eine private Adresse ändern. Sie gehört dem Mitarbeiter, der sie in seinem Profil pflegt.",
    "Belegungen rückwirkend ändern, um eine Auslastung schöner aussehen zu lassen.",
  ],

  meldewege: [
    ["Kein Bett für eine geplante Schicht", "Einsatzleitung, sofort."],
    ["Leeres Haus, das weiterläuft", "Geschäftsführung, mit Zahl und Zeitraum."],
    ["Nahe Kündigungsfrist", "Verwaltung, mindestens vier Wochen vorher."],
    ["Schaden oder Mangel im Haus", "Verwaltung, und den Vermieter, schriftlich."],
    ["Streit zwischen Bewohnern", "Teamleitung, nicht selbst schlichten."],
  ],

  fristen: [
    ["Belegung eintragen", "sobald die Planung steht"],
    ["Belegung ändern", "am Tag der Planänderung"],
    ["Abwesenheiten der Folgewoche durchsehen", "wöchentlich"],
    ["Offene Mieten prüfen", "monatlich"],
    ["Kündigungsfrist vorlegen", "spätestens vier Wochen vor dem letzten Kündigungstag"],
    ["Leeres Haus melden", "im Monat der Feststellung"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Hat jede Schicht der kommenden Woche, die weit weg liegt, ein Bett?",
    "Welches Haus steht leer und läuft weiter?",
    "Läuft in den nächsten vier Wochen eine Kündigungsfrist ab?",
    "Welche Abwesenheit verändert die Belegung dieser Woche?",
    "Steht eine offene Miete seit mehr als einem Monat?",
  ],

  fragen: [
    "Warum wird eine Zuteilung immer mit von und bis eingetragen?",
    "Was verändert eine Abwesenheit an deiner Arbeit?",
    "Wer entscheidet über eine Zusammenlegung oder eine Kündigung?",
    "Welche Frist ist die einzige, die sich nicht nachholen lässt?",
    "Was tust du, wenn eine geplante Schicht kein Bett hat?",
    "Darfst du aus diesem Bereich heraus eine Schicht planen?",
    "Welche Daten der untergebrachten Menschen gehen dich nichts an?",
    "Was tust du mit einem Haus, das seit zwei Monaten leer steht?",
    "Wie oft prüfst du die offenen Mieten?",
    "Warum wird eine Zusammenlegung angekündigt und nicht einfach eingetragen?",
  ],
};
