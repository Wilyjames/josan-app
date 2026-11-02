// ============================================================
//  Unterweisung — Fahrgemeinschaft.
//  Profil a part entiere depuis la decision du 08.08.2026. Sa matiere vient
//  de `inhalt/m-fahrgemeinschaft.mjs` : l'analyse PROPOSE, l'homme confirme
//  ou refuse AVEC MOTIF, rien ne s'impose, et l'adresse privee d'un
//  collaborateur ne s'affiche jamais aux autres.
// ============================================================
export default {
  rolle: "fahrgemeinschaft",
  titel: "Fahrgemeinschaft",
  ic: "🚗",
  farbe: "#5A4A8C",
  geraet: "Computer",
  verantwortung: "dispo",
  mission: "Die Fahrgemeinschaft fasst Fahrten zur selben Baustelle zusammen: weniger Autos, weniger Kraftstoff. Sie tut das mit Vorschlägen, niemals mit Anordnungen, und sie arbeitet mit Startpunkten, die zum Privatleben von Menschen gehören.",
  gilt: "alle Mitarbeiter mit dem Profil Fahrgemeinschaft, auch vertretungsweise.",
  sous: "Vorschläge prüfen, bestätigen oder mit Grund ablehnen. Keine Fahrgemeinschaft wird jemandem auferlegt.",
  coverBild: "uwd__fahrgemeinschaft__fahrgemeinschaft",
  coverLegende: "Der Bereich Fahrgemeinschaft: Vorschläge, Fahrten, nicht Optimiertes, Probleme, Statistik.",

  daten: [
    ["Startpunkte: aktive Unterkunft, sonst Wohnadresse", "Gruppierung der Fahrten."],
    ["Abfahrtszeiten und Richtungen, mit Umweg-Rechnung", "Vorschlag einer Fahrgemeinschaft."],
    ["bestätigte Fahrten mit Fahrer und Mitfahrern", "Kraftstoff, Kosten, Nachvollziehbarkeit."],
    ["Ablehnungen und ihre Gründe", "Nachweis, dass niemandem etwas auferlegt wurde."],
  ],

  siehtMehr: [
    "Du siehst Wohnadressen und Unterkünfte einzelner Mitarbeiter. Das ist der empfindlichste Teil dieses Bereichs.",
    "Du siehst, wer mit wem fährt, und wer lieber allein fährt.",
  ],

  pflichten: [
    {
      titel: "Die Analyse und ihre Vorschläge",
      sub: "die Rechnung schlägt vor, der Mensch entscheidet",
      lead: true,
      txt: "Die Analyse gruppiert nach Startpunkt, Abfahrtszeit und Richtung, und sie rechnet den Umweg. Sie erklärt jeden Vorschlag. Ein Vorschlag wird erst zu einer Fahrgemeinschaft, wenn du ihn von Hand bestätigst.",
      breitBild: ["uwd__fahrgemeinschaft__fahrgemeinschaft", "Vorschläge des Tages, je Baustelle, mit der Erklärung der Analyse."],
      schritte: [
        { t: "Tag und Baustelle wählen", d: "die Analyse arbeitet je Tag und je Baustelle." },
        { t: "Analyse aktualisieren", d: "nach jeder Planänderung, sonst rechnet sie mit der Besetzung von gestern." },
        { t: "Vorschlag lesen", d: "Startpunkt, Abfahrtszeit, Umweg. Die Erklärung steht dabei." },
        { t: "Bestätigen oder ablehnen", d: "beim Bestätigen entstehen Fahrer, Mitfahrer und Abfahrtszeit. Beim Ablehnen ist der Grund Pflicht." },
        { t: "Fehlendes von Hand eintragen", d: "was die Analyse nicht gesehen hat, trägst du selbst ein." },
      ],
      frist: "Vorschläge des Folgetags am Vortag entscheiden, spätestens am Morgen vor der Abfahrt.",
    },
    {
      titel: "Niemandem etwas auferlegen",
      sub: "die Regel, die diesem Bereich seine Grenze gibt",
      txt: "Eine Fahrgemeinschaft spart Geld, sie greift aber in den Weg eines Menschen ein: seine Abfahrtszeit, seine Umwege, mit wem er eine Stunde im Auto sitzt.",
      punkte: [
        "Kein Vorschlag gilt ohne manuelle Bestätigung. Es gibt keine automatische Zuteilung.",
        "Lehnst du ab, schreibe den Grund. Er ist der Nachweis, dass hier entschieden und nicht vergessen wurde.",
        "Widerspricht ein Mitarbeiter, nimm den Widerspruch ernst und trage ihn ein. Erzwungene Fahrgemeinschaften kommen als Verspätung oder als Streit zurück.",
        "Zeige einem Mitarbeiter niemals die Wohnadresse eines anderen. Jeder sieht seine eigene Fahrt, nicht das Zuhause der Kollegen.",
      ],
      wichtig: ["Startpunkt ist nicht gleich Wohnadresse", "Die Analyse nimmt zuerst die aktive Unterkunft und erst dann die Wohnadresse. Wer in einem Haus des Betriebs schläft, startet dort. Prüfe das, bevor du einen Umweg für falsch hältst."],
    },
    {
      titel: "Fahrzeuge und Grenzen der Technik",
      sub: "ein gesperrtes Auto fährt auch in einer Fahrgemeinschaft nicht",
      breitBild: ["uwd__fahrgemeinschaft__fzzuord", "Auto und Mitarbeiter: wer welches Fahrzeug führt."],
      punkte: [
        "Setze niemanden als Fahrer ein, dessen Führerschein nicht geprüft ist oder dessen Fahrzeug eine abgelaufene Hauptuntersuchung hat. Im Zweifel fragst du den Fuhrpark, bevor du bestätigst.",
        "Private Fahrzeuge nur, soweit die Einstellungen des Bereichs sie zulassen.",
        "Die Schwellen (Zeittoleranz, größter Umweg, Abstand zwischen Startpunkten, Verbrauch und Ersatzpreis) sind Einstellungen des Hauses. Ändere sie nur nach Absprache, sie verändern jede spätere Rechnung.",
      ],
    },
    {
      titel: "Was nicht optimiert ist",
      sub: "der Bildschirm, der die Arbeit der nächsten Woche zeigt",
      punkte: [
        "Sieh die nicht optimierten Fahrten regelmäßig durch: doppelte Wege, leere Autos, Widersprüche zum Kraftstoff.",
        "Melde wiederkehrende Muster der Einsatzleitung. Wenn dieselben zwei Männer jede Woche getrennt zur selben Baustelle fahren, liegt das Problem meist in der Planung, nicht im Weg.",
        "Bringe Fälle, die eine menschliche Entscheidung brauchen, zu Ende, statt sie stehen zu lassen. Ein offener Fall vom Montag ist am Freitag keine Ersparnis mehr.",
      ],
    },
  ],

  grenzen: [
    "Eine Fahrgemeinschaft anordnen. Ohne Bestätigung von Hand gilt kein Vorschlag.",
    "Die Planung ändern. Zeiten und Besetzungen kommen von der Einsatzleitung.",
    "Ein gesperrtes Fahrzeug oder einen Fahrer ohne geprüften Führerschein einsetzen.",
    "Wohnadressen an andere Mitarbeiter weitergeben oder auf einem gemeinsamen Bildschirm zeigen.",
    "Kraftstoffbeträge freigeben oder Tankbelege bewerten.",
  ],

  meldewege: [
    ["Fahrer ohne geprüften Führerschein, Fahrzeug gesperrt", "Fuhrpark, vor der Bestätigung."],
    ["Planung erzeugt jede Woche dieselben Leerfahrten", "Einsatzleitung, mit Beispiel und Zeitraum."],
    ["Widerspruch eines Mitarbeiters gegen eine Fahrgemeinschaft", "eintragen, und bei Wiederholung die Teamleitung."],
    ["Widerspruch zwischen Fahrt und Kraftstoff-Anfrage", "Kraftstoff-Bereich."],
  ],

  fristen: [
    ["Analyse nach einer Planänderung aktualisieren", "am selben Tag"],
    ["Vorschläge des Folgetags entscheiden", "am Vortag, spätestens vor der Abfahrt"],
    ["Ablehnung begründen", "im selben Vorgang"],
    ["Nicht optimierte Fahrten durchsehen", "wöchentlich"],
    ["Offenen Fall abschließen", "innerhalb der Woche"],
    ["Aushang bestätigen", "noch am Tag, an dem er erscheint"],
  ],

  taeglich: [
    "Sind die Vorschläge für morgen entschieden?",
    "Hat sich die Planung geändert, ohne dass die Analyse neu gelaufen ist?",
    "Steht eine Bestätigung an, bei der Führerschein oder Fahrzeug fraglich sind?",
    "Welche Ablehnung ist noch ohne Grund?",
    "Welcher Fall wartet seit Anfang der Woche auf eine Entscheidung?",
  ],

  fragen: [
    "Wann wird aus einem Vorschlag eine Fahrgemeinschaft?",
    "Welche drei Größen benutzt die Analyse, um zu gruppieren?",
    "Welcher Startpunkt gilt für jemanden, der in einer Unterkunft des Betriebs schläft?",
    "Warum ist der Grund einer Ablehnung Pflicht?",
    "Ein Mitarbeiter will nicht mitfahren. Wie gehst du vor?",
    "Darfst du einem Mitfahrer die Adresse des Fahrers zeigen?",
    "Was prüfst du, bevor du jemanden als Fahrer bestätigst?",
    "Was tust du, wenn dieselben Leerfahrten jede Woche wiederkehren?",
    "Wer ändert die Schwellen des Bereichs, und warum nicht du allein?",
    "Welche Entscheidungen gehören zum Kraftstoff-Bereich und nicht zu dir?",
  ],
};
