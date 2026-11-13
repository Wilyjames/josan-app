// ============================================================
//  TUTORIAL · LES CHAPITRES DU TEAMLEITER. (Wortlaut 373 ; concept Tutorial
//  v1, section 6.)
//
//  Les trois lignes du registre : « Du entscheidest, was auf dich wartet. Du
//  prüfst Anwesenheit und Durchführung. » La première est le chapitre commun du
//  Kompass (gemeinsam.js), posé chez lui sur sa vue d'accueil. Les chapitres
//  d'ici : constater, lire ce qui a changé, préparer le Leistungsnachweis.
//
//  QUI SIGNE « FIRMENINTERN GEPRÜFT » N'EST PAS ÉTABLI. Le registre disait « Du
//  zeichnest „Firmenintern geprüft“ », écrit par une fenêtre ; Proprietaire ne l'a
//  jamais dit (question du 02.10, sans réponse à ce jour). Le formulaire ne
//  nomme que « Unterschrift Vorgesetzter ». Aucun chapitre ne l'affirme.
//
//  CE QU'ILS ENSEIGNENT. Une Schicht non effectuée n'est ni payée ni comptée,
//  et elle exige un motif. Un mois clos ne se corrige qu'avec un motif. Et le
//  Tutorial ne signe jamais à la place de quelqu'un.
//
//  LES ANCRES du tableau de Durchführung ont été posées le 02.10 : il n'en
//  portait aucune.
// ============================================================
const P = "teamleiter";

export const KAPITEL_TEAMLEITER = Object.freeze([
  {
    id: "tl-durchfuehrung-pruefen", profil: P, modul: "Durchführung", ic: "✔", sicht: "durchfuehrung", minuten: 3,
    titel: "Anwesenheit und Durchführung prüfen",
    wozu: "Nach der Schicht stellst du fest, was wirklich stattgefunden hat. Erst danach gehen Stunden in den Lohn.",
    schritte: [
      { id: "volet", anker: "df-volet-board", geste: "tippen",
        satz: "Die Tafel zeigt die Schichten der Woche, Person für Person.",
        beweis: { art: "anker_da", anker: "df.schichten" } },
      { id: "filter", anker: "df.filter-offen", geste: "tippen",
        satz: "„Nur offene“ zeigt, was noch keine Feststellung hat." },
      { id: "zeile", anker: "df.zeile", geste: "lesen",
        satz: "Eine Zeile ist eine Person auf einer Schicht. Ihre Farbe sagt, was festgestellt ist." },
      { id: "durchgefuehrt", anker: "df.durchgefuehrt", geste: "lesen",
        satz: "„Durchgeführt“ stellt fest, dass die Schicht stattgefunden hat. Dein Name steht dabei." },
      { id: "nicht", anker: "df.nicht-durchgefuehrt", geste: "lesen",
        satz: "„Nicht durchgeführt“ verlangt einen Grund. Diese Schicht wird nicht vergütet und zählt nicht in der Statistik." },
      { id: "alle", anker: "df.alle-bestaetigen", geste: "lesen",
        satz: "War alles wie geplant, bestätigst du die offenen Zeilen in einem Zug. Die Zahl sagt vorher, wie viele es sind." },
      // 11.11.2026 (audit, mesuré à l'écran) : « Feststellung zurücknehmen » n'est rendu que dans une
      // ligne déjà constatée ; l'étape le DIT.
      { id: "zurueck", anker: null, geste: "lesen",
        satz: "In einer festgestellten Zeile steht „Feststellung zurücknehmen“. In einem abgeschlossenen Monat geht das nur mit Grund." },
    ],
    merke: [
      "Eine offene Zeile ist keine durchgeführte. Ohne Feststellung geht nichts in den Lohn.",
      "„Nicht durchgeführt“ ohne Grund gibt es nicht.",
    ],
    fehler: [
      "Alles in einem Zug bestätigen, obwohl jemand gefehlt hat.",
    ],
  },
  {
    id: "tl-abweichungen-lesen", profil: P, modul: "Durchführung", ic: "≠", sicht: "durchfuehrung", minuten: 2,
    titel: "Lesen, was anders war",
    wozu: "Was vom Plan abwich und was sich widerspricht, steht oben, bevor die Woche abgeschlossen wird.",
    schritte: [
      { id: "volet", anker: "df-volet-board", geste: "tippen",
        satz: "Du bleibst auf der Tafel der Durchführung.",
        beweis: { art: "anker_da", anker: "df.schichten" } },
      // 11.11.2026 (audit, mesuré à l'écran) : les trois blocs ne sont rendus que s'ils ont quelque
      // chose à dire (une semaine avec ampels, une différence, une contradiction) ; ils se DISENT.
      { id: "abschluss", anker: null, geste: "lesen",
        satz: "Über den Schichten steht der Abschluss: er sagt in Prozent, wie vollständig die Woche festgestellt ist." },
      { id: "anders", anker: null, geste: "lesen",
        satz: "„Was anders war“ erscheint, sobald etwas vom Plan abweicht: eine andere Person, eine andere Zeit, ein Ausfall." },
      { id: "widersprueche", anker: null, geste: "lesen",
        satz: "Die Widersprüche erscheinen, wenn etwas nicht zusammenpasst. Sie blockieren nicht: sie zeigen sich, und du entscheidest." },
    ],
    merke: [
      "Ein Widerspruch ist eine Frage, keine Sperre. Er bleibt sichtbar, bis jemand ihn klärt.",
    ],
    fehler: [
      "Eine Woche abschließen, ohne die Widersprüche gelesen zu haben.",
    ],
  },
  {
    id: "tl-lnw-vorbereiten", profil: P, modul: "Leistungsnachweis", ic: "🧾", sicht: "ln", minuten: 2,
    titel: "Den Leistungsnachweis vorbereiten",
    wozu: "Du bereitest den Nachweis aus dem Muster des Kunden vor. Danach geht er zur Unterschrift.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : la préparation vit dans le Bereich « Vorbereitung ».
      { id: "bereich", anker: "ln.bereich-vorbereitung", geste: "tippen",
        satz: "Die Vorbereitung liegt in ihrem eigenen Bereich. Ein Tipp öffnet ihn.",
        beweis: { art: "anker_da", anker: "ln.lnw-vorbereitung" } },
      { id: "vorbereitung", anker: "ln.lnw-vorbereitung", geste: "lesen",
        satz: "Hier bereitest du den Leistungsnachweis vor: nach Kunde und Periode, aus dem Muster des Kunden." },
      { id: "wahl", anker: "lnw.wahl", geste: "lesen",
        satz: "Wähle zuerst Kunde und Periode." },
      { id: "baustelle", anker: "lnw.baustelle-waehlen", geste: "lesen",
        satz: "Dann die Baustelle. Die Stunden kommen aus den bestätigten Ist-Zeiten, nicht aus dem Plan." },
      // 13.11.2026 (M3, poste 23) : la Vorlage et la ligne d'Unterschreitung n'existent qu'une fois la Baustelle choisie.
      { id: "vorlage", anker: null, geste: "lesen",
        satz: "Sobald die Baustelle gewählt ist, erscheint die Vorlage: das Muster dieses Kunden. Sie bestimmt die Spalten und die Unterschriftsfelder." },
      { id: "unterschreitung", anker: null, geste: "lesen",
        satz: "Bleibt die Leistung unter dem Bestellten, sagt es dort eine eigene Zeile, bevor der Kunde es sieht." },
    ],
    merke: [
      "Die Vorbereitung ist kein angenommener Nachweis. Sie geht zur Unterschrift.",
      "Wer welches Feld unterschreibt, steht auf dem Vordruck. Das Tutorial unterschreibt nie für jemanden.",
    ],
    fehler: [
      "Einen Nachweis mit den Stunden des Plans vorbereiten, weil die Ist-Zeiten noch nicht bestätigt sind.",
    ],
  },
]);
