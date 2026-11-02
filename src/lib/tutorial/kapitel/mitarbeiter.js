// ============================================================
//  TUTORIAL · LES CHAPITRES DU MITARBEITER. (Wortlaut 346 et 347 ; concept,
//  section 6.1, lot C.)
//
//  Dans l'ordre de sa journée : la Schicht d'aujourd'hui, le plan et la
//  Bestätigung, la disponibilité, les heures, les demandes et le Tankbeleg,
//  le matériel. Des phrases courtes, à la deuxième personne, sans mot de
//  bureau. Chaque ancre citée est relue par le banc des ancres.
// ============================================================
const P = "mitarbeiter";

export const KAPITEL_MITARBEITER = Object.freeze([
  {
    id: "ma-heute", profil: P, modul: "Heute", sicht: "heute", minuten: 2,
    titel: "Meine Schicht heute",
    wozu: "Du siehst auf einen Blick, wo und wann du heute arbeitest und was noch fehlt.",
    schritte: [
      { id: "mappe", anker: "sakra-mappe-kopf", geste: "lesen", satz: "Das ist deine Mappe für heute. Sie zeigt nur deine eigene Schicht." },
      { id: "zeit", anker: "sakra-mappe-zeit", geste: "lesen", satz: "Hier stehen Beginn und Ende deiner Schicht." },
      { id: "treffpunkt", anker: "sakra-mappe-treffpunkt", geste: "lesen", satz: "Der Treffpunkt: Dort triffst du dein Team vor der Schicht." },
      { id: "funktion", anker: "sakra-mappe-funktion", geste: "lesen", satz: "Deine Funktion in dieser Schicht steht hier." },
      { id: "offen", anker: "sakra-mappe-kopfpunkte", geste: "lesen", satz: "Was vor der Schicht noch offen ist, steht in dieser Liste." },
      { id: "dokumente", anker: "sakra-mappe-dokumente", geste: "lesen", satz: "Dokumente für deine Schicht erscheinen hier. Unterschreiben musst du immer selbst, mit dem Finger." },
      { id: "chat", anker: "sakra-mappe-chat-oeffnen", geste: "tippen", satz: "Ein Tipp öffnet den Chat deiner Schicht. Dort erreichst du dein Team." },
    ],
    merke: ["Schau vor jeder Schicht in deine Mappe.", "Steht dort „nicht gemessen“, weiß die App es nicht. Das ist kein OK."],
    fehler: ["Ein leeres Feld ist keine Freigabe. Frag im Zweifel die Einsatzleitung."],
  },
  {
    id: "ma-plan", profil: P, modul: "Plan", sicht: "plan", minuten: 2,
    titel: "Mein Plan und meine Bestätigung",
    wozu: "Du siehst deine nächsten Schichten und sagst der Einsatzleitung, ob du kommst.",
    schritte: [
      { id: "naechste", anker: "ma-plan-naechste", geste: "lesen", satz: "Ganz oben steht deine nächste Schicht: Ort, Uhrzeit und Funktion." },
      { id: "stand", anker: "bestaetigung.zeile", geste: "lesen", satz: "Unter jeder Schicht siehst du, ob du sie schon bestätigt hast." },
      { id: "nein", anker: "bestaetigung.nein", geste: "lesen", satz: "Kannst du nicht kommen, tippst du auf Ablehnen und schreibst den Grund dazu." },
    ],
    merke: ["Bestätige jede Schicht, sobald sie im Plan steht.", "Ändert sich eine Schicht, fragt dich die App noch einmal."],
    fehler: ["Ablehnen ohne Grund hilft niemandem: Die Einsatzleitung braucht ihn, um Ersatz zu finden."],
  },
  {
    id: "ma-verfuegbarkeit", profil: P, modul: "Profil", sicht: "profil", minuten: 1,
    titel: "Meine Verfügbarkeit",
    wozu: "Du sagst, an welchen Tagen du arbeiten möchtest und an welchen nicht.",
    schritte: [
      { id: "tage", anker: "ma-verfuegbarkeit", geste: "lesen", satz: "Hier stehen die nächsten drei Wochen, Tag für Tag." },
      { id: "wechsel", anker: "ma-verfuegbarkeit", geste: "lesen", satz: "Tippe auf einen Tag: einmal für „möchte gern arbeiten“, noch einmal für „nicht verfügbar“." },
    ],
    merke: ["Die Einsatzleitung sieht deine Angabe sofort bei der Planung."],
    fehler: ["Eine Angabe hier ist kein Urlaubsantrag. Urlaub stellst du unter Anträge."],
  },
  {
    id: "ma-stunden", profil: P, modul: "Stunden", sicht: "stunden", minuten: 1,
    titel: "Meine Stunden",
    wozu: "Du prüfst selbst, wie viele Stunden für dich gezählt wurden.",
    schritte: [
      { id: "monat", anker: "ma-stunden-kopf", geste: "lesen", satz: "Das sind deine Netto-Stunden in diesem Monat, ohne Pausen." },
      { id: "verlauf", anker: null, geste: "lesen", satz: "Darunter findest du den Verlauf pro Tag, Woche oder Monat und dein Urlaubskonto." },
    ],
    merke: ["Stimmt eine Zahl nicht, schreib der Lohnbuchhaltung im Chat."],
    fehler: [],
  },
  {
    id: "ma-antraege", profil: P, modul: "Anträge", sicht: "antr", minuten: 2,
    titel: "Anträge und Tankbeleg",
    wozu: "Urlaub, Krankmeldung und Tankbeleg gehen von hier direkt an das Büro.",
    schritte: [
      { id: "urlaub", anker: "ma-antrag-urlaub", geste: "lesen", satz: "Urlaub beantragst du hier. Du wählst die Tage und schickst den Antrag ab." },
      { id: "kraftstoff", anker: "ma-antrag-kraftstoff", geste: "tippen", satz: "Unter Kraftstoff reichst du deinen Tankbeleg ein, mit Foto." },
    ],
    merke: ["Ein Antrag gilt erst, wenn er genehmigt ist. Den Stand siehst du auf dieser Seite."],
    fehler: ["Ein Tankbeleg ohne Foto kann nicht erstattet werden."],
  },
  {
    id: "ma-material", profil: P, modul: "Material", sicht: "material", minuten: 1,
    titel: "Mein Material",
    wozu: "Du weißt jederzeit, welches Material bei dir ist, und gibst es sauber zurück.",
    schritte: [
      { id: "scan", anker: "ma-material-scan", geste: "lesen", satz: "Scanne den QR-Code, wenn du Material mitnimmst und wenn du es zurückbringst." },
      { id: "beimir", anker: null, geste: "lesen", satz: "Was du mitgenommen hast, steht unter „Noch bei mir“, bis das Lager die Rückgabe geprüft hat." },
    ],
    merke: ["Erst der Scan bei der Rückgabe nimmt das Material von deiner Liste."],
    fehler: [],
  },
  // ------------------------------------------------------------
  //  02.10.2026 · Wortlaut 373 — « n oublie pas le dernier profil
  //  mitarbeiter ». Trois chapitres de plus, chacun sur un geste que la Mappe
  //  ou le profil portaient sans chapitre : les notifications (la chaîne push
  //  est en service, et aucun appareil n est encore inscrit), le matériel
  //  avant la vacation, l Einweisung et le Nachweis.
  // ------------------------------------------------------------
  {
    id: "ma-benachrichtigungen", profil: P, modul: "Profil", ic: "🔔", sicht: "profil", minuten: 1,
    titel: "Benachrichtigungen einschalten",
    wozu: "Mit Push erfährst du sofort, wenn sich dein Plan ändert, auch wenn die App geschlossen ist.",
    schritte: [
      { id: "abschnitt", anker: "ma-profil.benachrichtigungen", geste: "lesen",
        satz: "In deinem Profil stehen die Benachrichtigungen: Schicht-Zuweisungen, Änderungen und Erinnerungen." },
      { id: "aktivieren", anker: "push.aktivieren", geste: "lesen",
        satz: "Ein Tipp schaltet Push ein. Dein Telefon fragt dich einmal um Erlaubnis; antworte mit Ja." },
    ],
    merke: [
      "Ohne Push siehst du eine Änderung erst, wenn du die App öffnest.",
      "Du kannst Push hier jederzeit wieder ausschalten.",
    ],
    fehler: [
      "Die Frage des Telefons wegdrücken. Dann bleibt Push aus, bis du es in den Einstellungen des Telefons erlaubst.",
    ],
  },
  {
    id: "ma-material-vor-der-schicht", profil: P, modul: "Material", ic: "📦", sicht: "heute", minuten: 2,
    titel: "Mein Material vor der Schicht",
    wozu: "Deine Mappe sagt, welches Material für deine Schicht erwartet wird, was schon bei dir ist, und was fehlt.",
    schritte: [
      { id: "erwartet", anker: "sakra-mappe-material-erwartet", geste: "lesen",
        satz: "Hier steht, was für deine Schicht vorgesehen ist." },
      { id: "posten", anker: "sakra-mappe-material-posten", geste: "lesen",
        satz: "Jede Zeile ist ein Gegenstand mit seiner Menge." },
      { id: "beimir", anker: "sakra-mappe-material-beimir", geste: "lesen",
        satz: "„Bei mir“ zeigt, was schon auf dich gebucht ist." },
      { id: "eigentum", anker: "sakra-mappe-material-eigentum", geste: "lesen",
        satz: "Gehört ein Gerät einer Fremdfirma, steht das dabei. Dann stellt die Fremdfirma es bereit." },
      { id: "nicht", anker: "sakra-mappe-material-nicht-erhalten", geste: "lesen",
        satz: "„Nicht erhalten“ meldet, dass etwas fehlt. Die Materialwirtschaft bekommt sofort eine Aufgabe mit Schicht, Ort und Gegenstand." },
    ],
    merke: [
      "Melde ein fehlendes Teil vor der Schicht, nicht danach. Dann kann noch jemand helfen.",
    ],
    fehler: [
      "Ohne ein vorgesehenes Gerät losfahren, ohne es zu melden.",
    ],
  },
  {
    id: "ma-einweisung-nachweis", profil: P, modul: "Heute", ic: "🪪", sicht: "heute", minuten: 2,
    titel: "Einweisung und Leistungsnachweis in der Mappe",
    wozu: "Vor der Schicht wartet vielleicht eine Einweisung, danach dein Leistungsnachweis. Beides steht in deiner Mappe.",
    schritte: [
      { id: "einweisung", anker: "sakra-mappe-einweisung-stand", geste: "lesen",
        satz: "Hier steht, ob deine Einweisung für diese Schicht vorliegt." },
      { id: "nachweis", anker: "sakra-mappe-nachweis-stand", geste: "lesen",
        satz: "Der Stand deines Leistungsnachweises: offen, unterschrieben, abgegeben." },
      { id: "oeffnen", anker: "sakra-mappe-nachweis-oeffnen", geste: "lesen",
        satz: "Du öffnest den Nachweis und unterschreibst selbst. Das Tutorial unterschreibt nie für dich." },
      { id: "kontakt", anker: "sakra-mappe-kontakt", geste: "lesen",
        satz: "Die Kontakte deiner Schicht: wen du anrufst, wenn etwas fehlt." },
      { id: "kunde", anker: "sakra-mappe-kunde", geste: "lesen",
        satz: "Der Kunde und seine Ansprechperson vor Ort stehen hier." },
    ],
    merke: [
      "Ohne Einweisung beginnt die Schicht nicht. Fehlt sie, sag es sofort.",
    ],
    fehler: [
      "Den Nachweis erst Tage später unterschreiben. Dann fehlt er im Postfach.",
    ],
  },
]);

