// ============================================================
//  TUTORIAL · LES CHAPITRES DE L'EINSATZLEITER. (Wortlaut 346 et 347 ;
//  concept, section 6.2, lot D.)
//
//  Lire le Wochenplan, puis pourvoir un poste avec le Planungsassistent.
//  Le troisième chapitre du concept (préparer et envoyer la Checkliste et le
//  Leistungsnachweis) n'est pas encore écrit : ses écrans doivent d'abord
//  porter leurs ancres dans le monde d'exercice.
// ============================================================
const P = "einsatzleiter";

export const KAPITEL_EINSATZLEITER = Object.freeze([
  {
    id: "el-wochenplan", profil: P, modul: "Wochenplan", sicht: "plan", minuten: 2,
    titel: "Den Wochenplan lesen",
    wozu: "Du siehst die ganze Woche: jede Baustelle, jede Schicht, und was noch fehlt.",
    schritte: [
      { id: "raster", anker: "wochenplan.raster", geste: "lesen", satz: "Der Wochenplan zeigt sieben Tage nebeneinander. Jede Karte ist eine Baustelle an einem Tag." },
      { id: "karte", anker: "wochenplan.karte", geste: "lesen", satz: "Eine Karte nennt Baustelle, Uhrzeit, Kunde und Auftragsnummer. Die Farbe am Rand zeigt den Stand." },
      { id: "besetzung", anker: "wochenplan.besetzung", geste: "lesen", satz: "Hier steht, wer eingeplant ist. Grün heißt bestätigt, Orange noch offen, Rot abgelehnt." },
      { id: "fuss", anker: "wochenplan.fuss", geste: "lesen", satz: "Unten auf der Karte siehst du, was für diese Schicht schon erledigt ist." },
      { id: "oeffnen", anker: "wochenplan.karte", geste: "tippen", satz: "Ein Tipp auf die Karte öffnet die Schicht mit allen Einzelheiten." },
    ],
    merke: ["Die Farbe einer Karte sagt dir, wo du zuerst hinschauen musst.", "Ein leerer Posten ist nie in Ordnung: Er ist offen."],
    fehler: ["Orange heißt nicht bestätigt. Rechne erst mit einer Person, wenn sie grün ist."],
  },
  {
    id: "el-planungsassistent", profil: P, modul: "Planungsassistent", sicht: "plan", minuten: 3,
    titel: "Einen Posten mit dem Planungsassistenten besetzen",
    wozu: "Der Assistent schlägt für jeden offenen Posten eine passende Person vor. Du entscheidest.",
    schritte: [
      { id: "panel", anker: "planung.panel", geste: "lesen", satz: "Der Planungsassistent sammelt, was in dieser Woche noch zu tun ist." },
      { id: "vorschlagen", anker: "planung.woche-vorschlagen", geste: "tippen", satz: "„Woche vorschlagen“ sucht für jeden offenen Posten eine Person.",
        beweis: { art: "anker_da", anker: "planung.vorschlag" } },
      { id: "vorschlag", anker: "planung.vorschlag", geste: "lesen", satz: "Jeder Vorschlag nennt seine Gründe: Qualifikation, Ruhezeit und Entfernung." },
      { id: "ja", anker: "planung.vorschlag", geste: "lesen", satz: "Erst dein Ja trägt eine Person in den Plan ein. Vorher ist nichts gespeichert." },
    ],
    merke: ["Nichts wird ohne dein Ja eingetragen.", "Findet der Assistent niemanden, sagt er dir, warum."],
    fehler: ["Ein Vorschlag ist keine Zusage: Die Person muss die Schicht noch bestätigen."],
  },
]);
