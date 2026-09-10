// ============================================================
//  Unterweisung — Kraftstoff.
//  Wortlaut : le tableau PROPOSE un montant (trajet + Umwege), l'homme du
//  carburant FIXE le montant freigegeben ; chaque transaction acceptee doit
//  avoir son Tankbeleg ; une difference reste au compte du Mitarbeiter et se
//  deduit de la demande suivante si cette fonction est activee ; les
//  montants proposes et liberes sont surveilles par GF, Teamleiter,
//  Statistiker ; l'OCR n'est qu'un Vorschlag a valider.
// ============================================================
export default {
  rolle: "kraftstoff",
  titel: "Kraftstoff",
  ic: "⛽",
  farbe: "#B06A22",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Im Kraftstoff-Bereich wird über Geld entschieden, das ein Mitarbeiter vorher bekommt und hinterher belegen muss. Jede Freigabe ist eine Zahlung, jeder fehlende Beleg eine offene Forderung. Dieses Heft nennt die Pflichten, die daran hängen.",
  gilt: "alle Mitarbeiter mit dem Profil Kraftstoff, auch vertretungsweise.",
  sous: "Anfragen prüfen, Beträge freigeben, Belege einfordern und zuordnen. Jede Zahl bleibt nachvollziehbar.",
  coverBild: "uwd__kraftstoff__fuel",
  coverLegende: "Der Kraftstoff-Bereich: Anfragen, Belege, Salden.",

  daten: [
    ["Kraftstoff-Anfragen mit Strecke, Umwegen und Zielen", "Berechnung des Vorschlags."],
    ["freigegebene Beträge und ihre Begründung", "Zahlung und Kontrolle."],
    ["Tankbelege mit Betrag, Baustelle und Zeitraum", "Nachweis und Kostenzuordnung."],
    ["Salden je Mitarbeiter", "Ausgleich offener Differenzen."],
  ],

  siehtMehr: [
    "Du siehst Wohnorte, Startpunkte und Wege einzelner Mitarbeiter.",
    "Du siehst Beträge, die ein Mitarbeiter erhalten hat, und seine offenen Differenzen.",
  ],

  pflichten: [
    {
      titel: "Anfragen prüfen und freigeben",
      sub: "der Vorschlag rechnet, du entscheidest",
      lead: true,
      txt: "Die Anwendung berechnet aus Strecke, Umwegen und Zielen einen Vorschlag. Dieser Vorschlag ist eine Rechenhilfe und keine Freigabe. Der freigegebene Betrag ist deine Entscheidung, und beide Zahlen bleiben nebeneinander sichtbar.",
      breitBild: ["uwd__kraftstoff__fuel", "Anfragen mit vorgeschlagenem und freigegebenem Betrag."],
      punkte: [
        "Prüfe Strecke und Umwege gegen die geplante Schicht, bevor du freigibst. Der Wochenplan zeigt, wer an diesem Tag mit dem Auto fährt.",
        "Weicht dein Betrag vom Vorschlag ab, schreibe dazu, warum. Geschäftsführung, Teamleitung und Statistik sehen beide Zahlen, nicht aber deine Gedanken.",
        "Antworte auf jede Anfrage, auch auf eine, die du ablehnst. Eine Ablehnung ohne Grund erzeugt eine zweite Anfrage.",
        "Besprich Unklarheiten im Chat der Anfrage, nicht am Telefon. So bleibt die Begründung bei der Zahl.",
      ],
      frist: "Anfrage beantworten am selben Arbeitstag, spätestens vor Beginn der betroffenen Fahrt.",
    },
    {
      titel: "Belege einfordern",
      sub: "jede freigegebene Transaktion braucht ihren Tankbeleg",
      txt: "Ein freigegebener Betrag ohne Beleg ist eine ungeklärte Zahlung. Das gilt auch dann, wenn der Betrag klein ist und der Mitarbeiter zuverlässig.",
      punkte: [
        "Kontrolliere regelmäßig, zu welchen freigegebenen Anfragen noch kein Beleg vorliegt, und erinnere über die App.",
        "Die automatische Lesung des Betrags auf dem Foto ist ein Vorschlag. Vergleiche ihn mit dem Bild, bevor du ihn übernimmst.",
        "Ist der Beleg niedriger als der freigegebene Betrag, bleibt die Differenz als Forderung auf dem Konto des Mitarbeiters stehen und wird bei der nächsten Anfrage abgezogen, sobald diese Verrechnung freigeschaltet ist.",
        "Gesperrt wird niemand automatisch. Ob ein fehlender Beleg Folgen hat, entscheidest du im Einzelfall, und du hältst die Entscheidung fest.",
      ],
      frist: "Erinnerung, sobald der Beleg drei Tage nach der Fahrt fehlt.",
    },
    {
      titel: "Belege zuordnen",
      sub: "ein Beleg ohne Baustelle ist ein Kostenposten ohne Ort",
      punkte: [
        "Ordne jeden Tankbeleg einer Baustelle zu, von Hand oder über den Vorschlag aus dem Verbrauch der Schicht.",
        "Die Zuordnung geht auch über die A-Nummer und über einen Einsatzzeitraum. Mehrere Belege dürfen an derselben Baustelle hängen, dann gehört eine kurze Notiz dazu.",
        "Belege besonderer Fahrten, die sich keiner Baustelle zuordnen lassen, werden pauschal auf alle Baustellen umgelegt. Lässt sich eine Fahrt doch zuordnen, tu es von Hand.",
        "Eine falsche Zuordnung verfälscht die Rentabilität einer Baustelle. Im Zweifel frage die Einsatzleitung, welche Baustelle an diesem Tag gefahren wurde.",
      ],
      breitBild: ["uwd__kraftstoff__plan", "Der Wochenplan zeigt, wer an welchem Tag mit dem Auto fährt."],
    },
  ],

  grenzen: [
    "Fahrzeuge verwalten, Protokolle führen, Führerscheine prüfen. Das gehört zum Fuhrpark.",
    "Leistungsnachweise annehmen oder ablehnen.",
    "Einen Betrag freigeben, ohne dass eine Anfrage dazu vorliegt.",
    "Eine Forderung erlassen, ohne dass die Geschäftsführung es entschieden hat.",
    "Löhne oder Abrechnungen ändern, um eine Differenz auszugleichen.",
  ],

  meldewege: [
    ["Verdacht auf einen unrichtigen Beleg", "Geschäftsführung, mit Beleg und Vorgang, ohne Vorverurteilung."],
    ["Wiederholt fehlende Belege bei derselben Person", "Teamleitung, mit Liste und Zeitraum."],
    ["Fahrzeug verbraucht auffällig viel", "Fuhrpark, es kennt Wartung und Zustand."],
  ],

  fristen: [
    ["Anfrage beantworten", "am selben Arbeitstag, vor Beginn der Fahrt"],
    ["Abweichung vom Vorschlag begründen", "sofort, in der Anfrage"],
    ["Fehlenden Beleg anmahnen", "ab drei Tagen nach der Fahrt"],
    ["Beleg zuordnen", "innerhalb einer Woche nach Eingang"],
    ["Salden durchsehen", "monatlich"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Welche Anfragen sind offen, und beginnt eine der Fahrten heute?",
    "Zu welchen freigegebenen Beträgen fehlt der Beleg?",
    "Welche Belege liegen ohne Zuordnung?",
    "Gibt es eine Differenz, die noch niemandem mitgeteilt wurde?",
  ],

  fragen: [
    "Was ist der Unterschied zwischen dem vorgeschlagenen und dem freigegebenen Betrag?",
    "Warum musst du eine Abweichung vom Vorschlag begründen, und wer sieht sie?",
    "Was passiert mit der Differenz, wenn ein Tankbeleg niedriger ist als der freigegebene Betrag?",
    "Wie behandelst du die automatisch gelesene Summe auf einem Belegfoto?",
    "Auf welchen drei Wegen kann ein Beleg einer Baustelle zugeordnet werden?",
    "Was geschieht mit Belegen besonderer Fahrten ohne Baustelle?",
    "Sperrt die Anwendung einen Mitarbeiter automatisch, wenn ein Beleg fehlt?",
    "Wo besprichst du eine Unklarheit zu einer Anfrage, und warum dort?",
    "Welche Entscheidungen gehören zum Fuhrpark und nicht zu dir?",
    "Du vermutest, dass ein Beleg nicht zu der Fahrt gehört. Was tust du?",
  ],
};
