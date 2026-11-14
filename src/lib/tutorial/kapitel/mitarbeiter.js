// ============================================================
//  TUTORIAL · LES CHAPITRES DU MITARBEITER. (Wortlaut 346 et 347 ; concept,
//  section 6.1, lot C.)
//
//  Dans l'ordre de sa journée : la Schicht d'aujourd'hui, le plan et la
//  Bestätigung, la disponibilité, les heures, les demandes et le Tankbeleg,
//  le matériel. Des phrases courtes, à la deuxième personne, sans mot de
//  bureau. Chaque ancre citée est relue par le banc des ancres.
//
//  11.11.2026 (audit, mesuré à l'écran à 360 et 1280 px) : l'app du Mitarbeiter
//  a été refaite (Heute, Plan, Profil, Team de la palette). Les chapitres
//  citaient encore les ancres `sakra-mappe-*` de l'ancienne Mappe, l'ancien Plan
//  et un onglet « Anträge » qui n'existe plus : 23 étapes ne montraient rien.
//  Ils sont réécrits sur les ancres que l'écran d'AUJOURD'HUI porte. Là où
//  l'écran ne porte aucune ancre (les lignes de « Alles zur Schicht », l'écran
//  Material), l'étape montre le bloc ou l'onglet, et la phrase dit où toucher.
// ============================================================
const P = "mitarbeiter";

export const KAPITEL_MITARBEITER = Object.freeze([
  {
    id: "ma-heute", profil: P, modul: "Heute", sicht: "heute", minuten: 2,
    titel: "Meine Schicht heute",
    wozu: "Du siehst auf einen Blick, wo und wann du heute arbeitest und was noch fehlt.",
    schritte: [
      { id: "schicht", anker: "heute.held", geste: "lesen", satz: "Das ist deine Schicht heute: Beginn und Ende, Baustelle, Treffpunkt und deine Funktion." },
      { id: "vorort", anker: "heute.checkin", geste: "lesen", satz: "Bist du angekommen, tippst du auf „Ich bin vor Ort“. Das Tutorial tippt hier nicht für dich." },
      { id: "route", anker: "heute.route", geste: "lesen", satz: "„Route“ zeigt dir den Weg zur Baustelle." },
      { id: "offen", anker: "start.ma.heute", geste: "lesen", satz: "Was vor der Schicht noch offen ist, steht in dieser Liste, mit der Zahl." },
      { id: "dokumente", anker: "sakra-mappe-zur-unterschrift", geste: "lesen", satz: "Dokumente für deine Schicht erscheinen hier. Unterschreiben musst du immer selbst, mit dem Finger." },
      { id: "alles", anker: "heute.alles-zur-schicht", geste: "lesen", satz: "„Alles zur Schicht“ sammelt Kontakte, Hinweise, Dokumente und Material. Ein Tipp auf eine Zeile öffnet sie." },
      { id: "chat", anker: "heute.schicht-chat", geste: "tippen", satz: "Ein Tipp öffnet den Chat deiner Schicht. Dort erreichst du dein Team." },
    ],
    merke: ["Schau vor jeder Schicht auf „Heute“.", "Steht dort „nicht gemessen“, weiß die App es nicht. Das ist kein OK."],
    fehler: ["Ein leeres Feld ist keine Freigabe. Frag im Zweifel die Einsatzleitung."],
  },
  {
    id: "ma-plan", profil: P, modul: "Plan", sicht: "plan", minuten: 2,
    titel: "Mein Plan und meine Bestätigung",
    wozu: "Du siehst deine nächsten Schichten und sagst der Einsatzleitung, ob du kommst.",
    schritte: [
      { id: "karte", anker: "ma-plan-karte", geste: "lesen", satz: "Jede Karte ist eine Schicht: Uhrzeit, Baustelle und Funktion. Darauf steht auch, ob sie bestätigt ist." },
      { id: "oeffnen", anker: "ma-plan-karte", geste: "tippen", satz: "Ein Tipp öffnet die Schicht mit allen Angaben.",
        beweis: { art: "anker_da", anker: "ma-plan-schicht" } },
      { id: "angaben", anker: "ma-plan-schicht", geste: "lesen", satz: "Hier stehen Adresse, Ansprechpartner und deine Fahrgemeinschaft. Bei einer kommenden Schicht meldest du hier auch, wenn du nicht kannst." },
    ],
    merke: ["Bestätige jede Schicht, sobald sie im Plan steht.", "Ändert sich eine Schicht, fragt dich die App noch einmal."],
    fehler: ["Absagen ohne Grund hilft niemandem: Die Einsatzleitung braucht ihn, um Ersatz zu finden."],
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
    id: "ma-antraege", profil: P, modul: "Anträge", sicht: "chat", minuten: 2,
    titel: "Anträge und Tankbeleg",
    wozu: "Urlaub, Krankmeldung und Tankbeleg gehen von hier direkt an das Büro.",
    schritte: [
      { id: "knopf", anker: "ma-team-b1.antraege", geste: "tippen", satz: "„Anträge & Belege“ findest du im Bereich Team. Ein Tipp öffnet die Auswahl.",
        beweis: { art: "anker_da", anker: "ma-einreichen.blatt" } },
      { id: "auswahl", anker: "ma-einreichen.blatt", geste: "lesen", satz: "Hier wählst du Urlaub, Krankmeldung oder Tankbeleg. Der Tankbeleg braucht ein Foto." },
    ],
    merke: ["Ein Antrag gilt erst, wenn er genehmigt ist. Die Antwort kommt im Chat."],
    fehler: ["Ein Tankbeleg ohne Foto kann nicht erstattet werden."],
  },
  {
    id: "ma-material", profil: P, modul: "Material", sicht: "material", minuten: 1,
    titel: "Mein Material",
    wozu: "Du weißt jederzeit, welches Material bei dir ist, und gibst es sauber zurück.",
    schritte: [
      { id: "scan", anker: "ma-tab-material", geste: "lesen", satz: "Im Bereich „Material“ scannst du den QR-Code, wenn du Material mitnimmst und wenn du es zurückbringst." },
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
      { id: "aktivieren", anker: "ma-profil.benachrichtigungen", geste: "lesen",
        satz: "Ein Tipp auf „Push aufs Handy“ schaltet Push ein. Dein Telefon fragt dich einmal um Erlaubnis; antworte mit Ja." },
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
    wozu: "Vor der Schicht siehst du, welches Material vorgesehen ist, was schon bei dir ist, und wo du meldest, was fehlt.",
    schritte: [
      { id: "alles", anker: "heute.alles-zur-schicht", geste: "lesen",
        satz: "Unter „Alles zur Schicht“ steht auch das Material deiner Schicht." },
      { id: "zeile", anker: null, geste: "lesen",
        satz: "Ein Tipp auf die Zeile „Material“ zeigt, was vorgesehen ist. Steht dort nichts, ist für diese Schicht kein Material geplant." },
      { id: "beimir", anker: "ma-tab-material", geste: "lesen",
        satz: "Was schon auf dich gebucht ist, steht im Bereich „Material“ unter „Noch bei mir“." },
      { id: "melden", anker: "heute.abweichung", geste: "lesen",
        satz: "Fehlt etwas oder stimmt etwas nicht, meldest du es hier." },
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
    titel: "Einweisung und Leistungsnachweis",
    wozu: "Vor der Schicht wartet vielleicht eine Einweisung, danach dein Leistungsnachweis. Beides findest du auf „Heute“.",
    schritte: [
      { id: "einweisung", anker: "start.ma.heute", geste: "lesen",
        satz: "Wartet eine Einweisung auf dich, steht sie in dieser Liste, mit Uhrzeit und Ort." },
      { id: "nachweis", anker: "sakra-mappe-zur-unterschrift", geste: "lesen",
        satz: "Hier liegt dein Leistungsnachweis, wenn er vorbereitet ist." },
      { id: "oeffnen", anker: "sakra-mappe-zu-oeffnen", geste: "lesen",
        satz: "Du öffnest den Nachweis und unterschreibst selbst. Das Tutorial unterschreibt nie für dich." },
      { id: "kontakt", anker: "heute.alles-zur-schicht.zeile", geste: "lesen",
        satz: "Die Kontakte deiner Schicht: wen du anrufst, wenn etwas fehlt." },
      { id: "kunde", anker: "heute.alles-zur-schicht", geste: "lesen",
        satz: "Der Kunde und seine Ansprechperson vor Ort stehen unter „Arbeit & Sicherung“." },
    ],
    merke: [
      "Ohne Einweisung beginnt die Schicht nicht. Fehlt sie, sag es sofort.",
    ],
    fehler: [
      "Den Nachweis erst Tage später unterschreiben. Dann fehlt er im Postfach.",
    ],
  },
]);

