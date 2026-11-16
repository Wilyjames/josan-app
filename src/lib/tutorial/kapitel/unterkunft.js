// ============================================================
//  TUTORIAL · LES CHAPITRES DU PROFIL UNTERKUNFT. (Wortlaut 346 et 347 ;
//  concept, section 6.10.)
//
//  Les trois lignes du registre disent le métier : « Du siehst, wer ein Bett
//  braucht. Du entscheidest und nennst den Grund. Du liest die automatische
//  Prüfung. » Les trois chapitres suivent exactement cet ordre, parce que
//  c'est l'ordre de la journée : on regarde, on décide, et on vérifie ce que
//  la machine a préparé pendant la nuit.
//
//  CE QU'ILS ENSEIGNENT, ET CE QU'ILS NE PROMETTENT PAS.
//  Le module ne réserve rien et n'engage aucun argent tout seul : la Prüfung
//  prépare, l'homme décide (clause 322, concept du 30.09 §6). Les chapitres
//  le disent à chaque fois qu'ils touchent un bouton, parce qu'un tutoriel
//  qui laisse croire le contraire se paie au premier vrai dossier.
//
//  Et ils enseignent la distinction qui porte tout le module : une distance
//  RELEVÉE décide, une distance ESTIMÉE s'affiche et ne décide pas
//  (clause 341). Qui ne la connaît pas lit deux chiffres identiques.
// ============================================================
const P = "unterkunft";

export const KAPITEL_UNTERKUNFT = Object.freeze([
  {
    id: "uk-wer-braucht-ein-bett", profil: P, modul: "Unterkunft", sicht: "unterkunft", minuten: 3,
    titel: "Sehen, wer ein Bett braucht",
    wozu: "Die Liste stellt für jeden Einsatz dieselbe Frage: lohnt sich eine Unterkunft, oder fährt die Person täglich?",
    schritte: [
      { id: "tab", anker: "unterkunft.seg-entscheidung", geste: "tippen",
        satz: "„Entscheidung“ ist der erste Reiter. Hier steht jeder Einsatz, der eine Antwort braucht.",
        beweis: { art: "anker_da", anker: "unterkunft-entscheidung.liste" } },
      { id: "filter", anker: "unterkunft-entscheidung.filter.unterkunft-pruefen", geste: "lesen",
        satz: "Die Filter zählen die Fälle nach ihrem Stand. „Unterkunft prüfen“ sind die, die auf dich warten." },
      { id: "fall", anker: "unterkunft-entscheidung.fall", geste: "lesen",
        satz: "Eine Karte ist eine Person auf einer Baustelle, für die Tage, die im Plan stehen." },
      { id: "stand", anker: "unterkunft-entscheidung.fall.stand", geste: "lesen",
        satz: "Der Stand steht in seiner eigenen Pastille, nie in der Farbe eines Knopfes." },
      { id: "motiv", anker: "unterkunft-entscheidung.fall.motiv", geste: "lesen",
        satz: "Darunter steht, warum die Frage überhaupt gestellt wird: die Tage in Folge, die Kosten, die Ruhezeit." },
      // 11.11.2026 (audit, mesuré à l'écran) : les faits d'une carte sont repliés sous « Fakten und
      // Entscheidung » ; sans ce toucher, Entfernung et Nächte n'étaient pas à l'écran.
      { id: "mehr", anker: "unterkunft-entscheidung.fall.mehr", geste: "tippen",
        satz: "„Fakten und Entscheidung“ klappt die Zahlen der Karte auf.",
        beweis: { art: "anker_da", anker: "unterkunft-entscheidung.fall.entfernung" } },
      { id: "entfernung", anker: "unterkunft-entscheidung.fall.entfernung", geste: "lesen",
        satz: "Die Entfernung sagt auch, woher sie kommt: „Berechnet“ darf entscheiden, „geschätzt“ nicht. Daneben die Nächte: Wer am letzten Abend heimfährt, schläft eine Nacht weniger." },
    ],
    merke: [
      "„Angaben fehlen“ ist kein Nein. Es heißt, dass die Entfernung noch niemand gemessen hat.",
      "Eine geschätzte Entfernung darf niemanden vor einen anderen stellen.",
    ],
    fehler: [
      "Nach der Zahl allein entscheiden. Lies zuerst, woher sie kommt.",
    ],
  },
  {
    id: "uk-entscheiden-und-begruenden", profil: P, modul: "Unterkunft", sicht: "unterkunft", minuten: 3,
    titel: "Entscheiden und den Grund nennen",
    wozu: "Du hältst fest, was gilt: Unterkunft oder tägliche Fahrt. Der Grund gehört dazu, damit die Entscheidung in drei Monaten noch lesbar ist.",
    schritte: [
      // 11.11.2026 (audit, mesuré à l'écran) : ① les faits sont repliés sous « Fakten und Entscheidung » ;
      // ② la carte en tête du monde d'exercice est un cas DÉJÀ décidé (ni Angebot à saisir, ni « Wahl »,
      // ni « Festhalten », même sous le filtre « Unterkunft prüfen ») : ces gestes se DISENT, sans halo
      // sur du vide ; ③ `fall.grund` est le motif d'une RÜCKNAHME, pas celui de la décision.
      { id: "mehr", anker: "unterkunft-entscheidung.fall.mehr", geste: "tippen",
        satz: "„Fakten und Entscheidung“ klappt die Karte auf: Zahlen, Angebot und Wahl.",
        beweis: { art: "anker_da", anker: "unterkunft-entscheidung.fall.ersparnis" } },
      { id: "ersparnis", anker: "unterkunft-entscheidung.fall.ersparnis", geste: "lesen",
        satz: "Die Ersparnis vergleicht Unterkunft und tägliche Fahrt. Die tägliche Fahrt bleibt eine Schätzung, und das steht dabei." },
      { id: "suche", anker: "unterkunft-entscheidung.fall.suche", geste: "lesen",
        satz: "Die externe Suche und die Suchfiche fassen zusammen, was du für eine Anfrage brauchst: Ort, Zeitraum, Personen. Die Privatadresse wird nie mitgegeben." },
      { id: "angebot", anker: null, geste: "lesen",
        satz: "Bei einem offenen Fall trägst du darunter das Angebot ein: Haus, Preis und Quelle. Ein Preis ohne Quelle lässt sich später nicht nachprüfen." },
      { id: "wahl", anker: null, geste: "lesen",
        satz: "Mit „Unterkunft“, „Fahrt“ oder „offen“ sagst du, was gilt. Nichts ist damit gebucht: Die App reserviert nichts." },
      { id: "grund", anker: null, geste: "lesen",
        satz: "Der „Grund der Entscheidung“ erklärt sie dem, der sie später liest — auch dir selbst. Für die tägliche Fahrt trotz starkem Signal ist er Pflicht." },
      { id: "festhalten", anker: null, geste: "lesen",
        satz: "Erst „Entscheidung festhalten“ schreibt die Entscheidung mit deinem Namen und dem Datum. Danach zeigt die Karte den nächsten Schritt." },
    ],
    merke: [
      "Die App bucht nichts und ruft niemanden an. Sie hält fest, was du entschieden hast.",
      "Eine festgehaltene Entscheidung lässt sich zurücknehmen; sie verschwindet nicht einfach.",
    ],
    fehler: [
      "Den Grund leer lassen oder „passt so“ schreiben. In drei Monaten weiß das niemand mehr zu lesen.",
    ],
  },
  {
    id: "uk-automatische-pruefung", profil: P, modul: "Unterkunft", sicht: "unterkunft", minuten: 2,
    titel: "Die automatische Prüfung lesen",
    wozu: "Die Prüfung läuft von selbst, auch wenn niemand den Schirm öffnet. Sie schlägt vor; entschieden wird hier.",
    schritte: [
      { id: "lauf", anker: "unterkunft-entscheidung.pruefung-lauf", geste: "lesen",
        satz: "Das Band nennt die Uhrzeit des letzten Laufs, wie viele Fälle geprüft wurden und was neu ist." },
      { id: "uebergangen", anker: "unterkunft-entscheidung.pruefung-lauf.uebergangen", geste: "lesen",
        satz: "„Übergangen“ sagt, was die Prüfung NICHT beurteilt hat, und warum. Ein Schweigen wäre keine Antwort." },
      { id: "quelle", anker: "unterkunft-entscheidung.fall.manuell", geste: "lesen",
        satz: "Jede Karte sagt, wer sie vorgeschlagen hat: die automatische Prüfung oder ein Mensch." },
      { id: "kandidat", anker: "unterkunft-entscheidung.kandidat-neu", geste: "lesen",
        satz: "Du kannst jederzeit selbst jemanden eintragen. Die Prüfung nimmt dir das Urteil nicht ab." },
    ],
    merke: [
      "Die Prüfung trägt vor, sie entscheidet nicht. Kein Geld wird ohne deinen Klick ausgegeben.",
      "Wen du von Hand entfernst, trägt die Prüfung nicht am nächsten Tag wieder ein.",
    ],
    fehler: [
      "Ein leeres Band für „alles in Ordnung“ halten. Steht dort nichts, hat die Prüfung vielleicht gar nicht gelesen.",
    ],
  },
]);
