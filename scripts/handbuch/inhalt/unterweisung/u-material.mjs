// ============================================================
//  Unterweisung — Materialwirtschaft.
//  Deux ecrans seulement, mais toute la chaine du materiel : le Bestand et
//  son radar, et la tracabilite QR ou chaque piece porte un nom.
// ============================================================
export default {
  rolle: "material",
  titel: "Materialwirtschaft",
  ic: "📦",
  farbe: "#6E7B33",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Materialwirtschaft sorgt dafür, dass auf jeder Baustelle liegt, was gebraucht wird, und dass jedes Teil einen Namen trägt, solange es unterwegs ist. Dieses Heft nennt die Pflichten, die daran hängen.",
  gilt: "alle Mitarbeiter mit dem Profil Materialwirtschaft, auch vertretungsweise.",
  sous: "Bestand führen, Ausgabe und Rückgabe verfolgen, Engpässe melden, bevor sie eine Baustelle treffen.",
  coverBild: "uwd__material__material",
  coverLegende: "Bestand und Radar: was da ist, und was knapp wird.",

  daten: [
    ["Bestand, Mindestmengen, Warnschwellen", "Nachbestellung, Planung."],
    ["Ausgaben und Rückgaben je Mitarbeiter", "Verfolgung des Materials."],
    ["Verlauf je Tag, Woche und Monat", "Auswertung, Verbrauch je Baustelle."],
  ],

  siehtMehr: [
    "Du siehst, welcher Mitarbeiter welches Teil in der Hand hat, und wie lange schon.",
  ],

  pflichten: [
    {
      titel: "Bestand und Radar",
      sub: "eine Warnung ist ein Auftrag, keine Anzeige",
      lead: true,
      txt: "Der Radar meldet, was unter die Schwelle fällt. Er meldet zu einem Zeitpunkt, an dem noch Zeit zum Handeln bleibt, und genau dafür ist er da.",
      breitBild: ["uwd__material__material", "Bestand mit Warnungen und Schwellen."],
      punkte: [
        "Sieh die Warnungen täglich durch und bestelle nach, bevor der Bestand null erreicht.",
        "Halte die Schwellen realistisch. Eine Schwelle, die dauernd anschlägt, wird nach zwei Wochen nicht mehr gelesen.",
        "Trage Zugänge sofort ein. Ein Bestand, der nur im Regal stimmt, hilft der Planung nicht.",
        "Bei einem Engpass, der eine Baustelle treffen kann, informierst du die Einsatzleitung, statt zu hoffen, dass es reicht.",
      ],
      frist: "Warnungen täglich prüfen, Nachbestellung, sobald die Schwelle erreicht ist.",
    },
    {
      titel: "Ausgabe und Rückgabe",
      sub: "jedes Teil trägt einen Namen, solange es unterwegs ist",
      breitBild: ["uwd__material__matverfolgung", "Material-QR: wer hat was, seit wann."],
      punkte: [
        "Material wird beim Herausgeben gescannt und beim Zurücknehmen wieder. Was nicht gescannt ist, existiert für die Anwendung nicht.",
        "Prüfe regelmäßig, was seit langem bei jemandem steht. Meist ist es vergessen, nicht verschwunden.",
        "Nimm Schäden bei der Rückgabe auf, mit Datum und kurzer Beschreibung, bevor über Verantwortung gesprochen wird.",
        "Ein verlorenes Teil wird als solches erfasst. Ein Bestand, der stillschweigend korrigiert wird, verbirgt genau die Zahl, die man später braucht.",
      ],
    },
    {
      titel: "Verbrauch und Zuordnung",
      sub: "Material ist ein Kostenposten der Baustelle",
      punkte: [
        "Ordne Verbrauch der Baustelle zu, für die er entstanden ist. Diese Zahl landet in der Rentabilität.",
        "Nutze den Verlauf je Tag, Woche und Monat, um Ausreißer zu erklären, bevor die Statistik danach fragt.",
        "Wiederkehrender Mehrverbrauch auf derselben Baustelle ist eine Information für die Einsatzleitung, nicht nur eine Zahl.",
      ],
    },
  ],

  grenzen: [
    "Im Wochenplan etwas anderes ändern als das, was das Material betrifft.",
    "Persönliche Schutzausrüstung verwalten, soweit sie zur Personalakte gehört. Das ist Sache der Verwaltung.",
    "Über die Verantwortung für einen Schaden entscheiden.",
    "Einen Bestand korrigieren, ohne den Grund festzuhalten.",
  ],

  meldewege: [
    ["Engpass, der eine Baustelle treffen kann", "Einsatzleitung, sofort."],
    ["Teil seit langem nicht zurück", "Mitarbeiter ansprechen, danach Teamleitung."],
    ["Wiederkehrender Mehrverbrauch", "Einsatzleitung und Statistik."],
    ["Schaden mit Sicherheitsrelevanz", "sofort Geschäftsführung, Teil sperren."],
  ],

  fristen: [
    ["Warnungen des Radars prüfen", "täglich"],
    ["Nachbestellen", "sobald die Schwelle erreicht ist"],
    ["Zugänge einbuchen", "am Tag der Lieferung"],
    ["Rückgaben prüfen", "wöchentlich"],
    ["Verbrauch zuordnen", "im Monat des Anfalls"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Welche Warnung ist neu?",
    "Was steht seit mehr als zwei Wochen bei einem Mitarbeiter?",
    "Ist eine Lieferung eingetroffen, die noch nicht eingebucht ist?",
    "Droht ein Engpass für eine Baustelle der kommenden Woche?",
  ],

  fragen: [
    "Was bedeutet eine Warnung im Radar, und was tust du damit?",
    "Warum wird bei Ausgabe und bei Rückgabe gescannt?",
    "Ein Teil ist seit vier Wochen bei einem Mitarbeiter. Wie gehst du vor?",
    "Ein Teil kommt beschädigt zurück. Was tust du zuerst?",
    "Warum wird ein Verlust erfasst statt still korrigiert?",
    "Wem meldest du einen drohenden Engpass?",
    "Was darfst du im Wochenplan ändern?",
    "Warum gehört der Verbrauch zur Baustelle und nicht nur zum Lager?",
    "Wer entscheidet über die Verantwortung für einen Schaden?",
    "Was tust du bei einem Schaden, der die Sicherheit betrifft?",
  ],
};
