// ============================================================
//  TUTORIAL · LES CHAPITRES DE LA VERWALTUNG. (Wortlaut 373 ; concept Tutorial
//  v1, section 6.)
//
//  Les trois lignes du registre : « Du führst die Akte jedes Mitarbeiters. Du
//  behältst Nachweise und ihre Fristen im Blick. Du siehst, wer nicht planbar
//  ist, und warum. » Le premier chapitre part de la conséquence (qui ne peut
//  pas être planifié), parce que c'est ce qui coûte une Schicht ; les deux
//  suivants montrent comment on l'évite : saisir la pièce, puis la contrôler.
//
//  LES ANCRES ont été posées dans l'écran le 02.10 pour ce chapitre : la vue
//  d'ensemble, l'Unterlagenkasten, la pièce et ses deux verdicts portaient des
//  `data-testid`, que le Tutorial ne vise pas.
// ============================================================
const P = "verwaltung";

export const KAPITEL_VERWALTUNG = Object.freeze([
  {
    id: "vw-wer-ist-planbar", profil: P, modul: "Nachweise", ic: "🪪", sicht: "dokumente", minuten: 3,
    titel: "Sehen, wer nicht planbar ist, und warum",
    wozu: "Ist die Sperre eingeschaltet, sperrt ein abgelaufener Pflichtnachweis eine Person für ihre Funktionen. Du siehst es, bevor die Planung es merkt.",
    schritte: [
      { id: "uebersicht", anker: "verwaltung.uebersicht", geste: "lesen",
        satz: "Die Übersicht stellt jeden Mitarbeiter gegen jeden Dokumenttyp. Eine Zelle ist ein Nachweis mit seinem Stand." },
      { id: "gesperrt", anker: "verwaltung.uebersicht.gesperrt", geste: "lesen",
        satz: "„Gesperrt“ neben einem Namen heißt: Für einen fehlenden oder abgelaufenen Pflichtnachweis ist die Sperre eingeschaltet. Für diese Funktionen ist die Person nicht planbar." },
      { id: "vorschau", anker: "vorschau.verwaltung", geste: "lesen",
        satz: "Die Vorschau zeigt die Nachweise, die bald ablaufen, und die Schichten, die sie betreffen." },
      { id: "zeile", anker: "verwaltung.uebersicht.zeile", geste: "tippen",
        satz: "Ein Tipp auf eine Zeile öffnet den Unterlagenkasten dieser Person." },
      { id: "dokument", anker: "verwaltung.dokument", geste: "lesen", satz: "Jeder Nachweis steht mit Typ, Datum und Stand. Die Farbe des Kastens folgt dem Stand." },
      { id: "status", anker: "verwaltung.dokument.status", geste: "lesen",
        satz: "Die Pastille sagt, wie lange er noch gilt. Dreißig Tage und sieben Tage vorher warnt die App. Nach dem Ablauf sperrt er nur mit eingeschalteter Sperre." },
    ],
    merke: [
      "Gesperrt ist kein Urteil über die Person. Es sagt, welcher Nachweis fehlt.",
      "Die Vorschau warnt, bevor die erste betroffene Schicht beginnt.",
    ],
    fehler: [
      "Eine gesperrte Person trotzdem einplanen und den Nachweis „später“ nachreichen wollen.",
    ],
  },
  {
    id: "vw-nachweis-erfassen", profil: P, modul: "Akte", ic: "🗂", sicht: "dokumente", minuten: 2,
    titel: "Einen Nachweis erfassen",
    wozu: "Ein neuer oder erneuerter Nachweis gehört in den Unterlagenkasten der Person, mit seinem Ablaufdatum.",
    schritte: [
      { id: "kasten", anker: "verwaltung.unterlagenkasten", geste: "lesen",
        satz: "Der Unterlagenkasten zeigt die Nachweise einer Person." },
      { id: "wahl", anker: "verwaltung.ma-wahl", geste: "lesen",
        satz: "Wähle zuerst die Person. Ihr Kasten öffnet sich darunter." },
      { id: "zeile", anker: "verwaltung.uebersicht.zeile", geste: "tippen", satz: "Ein Tipp auf eine Zeile der Übersicht wählt die Person auch.", beweis: { art: "anker_da", anker: "verwaltung.dokument-neu" } },   // 11.11.2026 (audit, mesuré à l'écran) : sans personne choisie, ni « Dokument hinzufügen » ni le formulaire n'existent ; un toucher sur une ligne de l'Übersicht choisit la personne.
      { id: "neu", anker: "verwaltung.dokument-neu", geste: "tippen",
        satz: "„Dokument hinzufügen“ öffnet das Formular.",
        beweis: { art: "anker_da", anker: "verwaltung.dokument-form" } },
      { id: "form", anker: "verwaltung.dokument-form", geste: "lesen",
        satz: "Typ, ausgestellt am, gültig bis. Das Ablaufdatum entscheidet, ab wann die Planung warnt." },
      { id: "speichern", anker: "verwaltung.dokument-speichern", geste: "lesen",
        satz: "„Speichern“ legt den Nachweis in die Akte, mit deinem Namen und dem Datum." },
    ],
    merke: [
      "Ohne Ablaufdatum kann die App nicht warnen. Trage es immer ein, wenn der Nachweis eines hat.",
    ],
    fehler: [
      "Den falschen Dokumenttyp wählen, weil er im Menü oben steht. Der Typ bestimmt, welche Funktion er freigibt.",
    ],
  },
  {
    id: "vw-nachweis-pruefen", profil: P, modul: "Kontrolle", ic: "🔍", sicht: "dokumente", minuten: 2,
    titel: "Einen Nachweis prüfen",
    wozu: "Ein erfasster Nachweis ist noch kein geprüfter. Die Prüfung sagt, dass jemand das Original gesehen hat.",
    schritte: [
      { id: "zeile", anker: "verwaltung.uebersicht.zeile", geste: "tippen", satz: "Wähle zuerst die Person: ein Tipp auf ihre Zeile öffnet ihren Unterlagenkasten.", beweis: { art: "anker_da", anker: "verwaltung.dokument" } },   // 11.11.2026 (audit, mesuré à l'écran) : une pièce n'est à l'écran qu'une fois la personne choisie.
      { id: "dokument", anker: "verwaltung.dokument", geste: "lesen",
        satz: "Suche den Nachweis, den du prüfen willst." },
      { id: "geprueft", anker: null, geste: "lesen", satz: "„Geprüft“ heißt: du hast das Original gesehen, und es stimmt. Der Knopf steht nur bei einem Nachweis, der noch nicht geprüft ist. Dein Name und die Uhrzeit stehen dabei." },   // 13.11.2026 (M3, poste 23) : le bouton « Geprüft » n'existe que pour une pièce pas encore prüft (VerwaltungBereich.jsx).
      { id: "unklar", anker: "verwaltung.dokument-unklar", geste: "lesen",
        satz: "„Unklar“ hält fest, dass eine Frage offen ist. Der Nachweis bleibt sichtbar, mit diesem Vermerk." },
      { id: "vorschau", anker: "vorschau.verwaltung", geste: "lesen",
        satz: "Läuft ein Nachweis bald ab, schlägt die Vorschau vor: die Erneuerung prüfen, Ersatz suchen, die Schichten öffnen." },
    ],
    merke: [
      "Ein Nachweis ohne Prüfung gilt nicht als kontrolliert. Die Planung sieht den Unterschied.",
    ],
    fehler: [
      "Einen Scan als geprüft markieren, ohne das Original gesehen zu haben.",
    ],
  },
]);
