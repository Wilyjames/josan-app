// ============================================================
//  TUTORIAL · LES CHAPITRES DE L'EINSATZLEITER. (Wortlaut 346 et 347 ;
//  concept, section 6.2, lot D.)
//
//  Lire le Wochenplan, pourvoir un poste avec le Planungsassistent, puis
//  préparer la Checkliste depuis la Schicht (Wortlaut 351). Le Leistungs-
//  nachweis sort des mêmes données ; c'est le LN-Management qui le prépare,
//  et le chapitre le dit au lieu de montrer un écran que ce profil n'a pas.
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
    // 07.10.2026 · Wortlaut 374 et 375 : la grille en lignes, l'incomplet,
    // la duplication et les Schichten d'une même Baustelle.
    id: "el-wochenplan-zeilen", profil: P, modul: "Wochenplan", sicht: "plan", minuten: 2,
    titel: "Baustellen in Zeilen planen",
    wozu: "Eine Baustelle bleibt die ganze Woche auf ihrer Zeile. So siehst du sofort, was fehlt.",
    schritte: [
      { id: "zeile", anker: "wochenplan.zeile", geste: "lesen", satz: "Jede Baustelle hat ihre eigene Zeile. Früh-, Spät- und Nachtschicht stehen untereinander in derselben Zeile." },
      { id: "rot", anker: "wochenplan.zeile", geste: "lesen", satz: "Dunkelrot heißt: Hier fehlt noch etwas. Die Karte sagt dir, was fehlt." },
      { id: "duplizieren", anker: "wochenplan.duplizieren", geste: "lesen", satz: "Mit ⧉ übernimmst du einen ganzen Tag auf die folgenden Tage und passt ihn danach an." },
      { id: "schichten", anker: "wochenplan.schichten", geste: "lesen", satz: "„+ Schicht“ legt Früh-, Spät- oder Nachtschicht an, auch rund um die Uhr." },
    ],
    merke: ["Eine neue Baustelle hat keine Uhrzeit. Du trägst sie selbst ein."],
    fehler: ["Einen duplizierten Tag nicht anzupassen: „⧉ von Mo“ bleibt stehen, bis du ihn geprüft hast."],
  },
  {
    id: "el-planungsassistent", profil: P, modul: "Planungsassistent", sicht: "plan", minuten: 3,
    titel: "Einen Posten mit dem Planungsassistenten besetzen",
    wozu: "Der Assistent schlägt für jeden offenen Posten eine passende Person vor. Du entscheidest.",
    schritte: [
      { id: "panel", anker: "planung.panel", geste: "lesen", satz: "Der Planungsassistent sammelt, was in dieser Woche noch zu tun ist." },
      // 13.11.2026 (M3, poste 23) : au téléphone, « Woche vorschlagen » et la liste vivent dans un tiroir fermé.
      { id: "oeffnen", anker: "planung.panel", geste: "tippen", satz: "Am Telefon öffnet ein Tipp auf seine Zeile den Assistenten. Am großen Bildschirm ist er schon offen.",
        beweis: { art: "anker_da", anker: "planung.woche-vorschlagen" } },
      { id: "vorschlagen", anker: "planung.woche-vorschlagen", geste: "tippen", satz: "„Woche vorschlagen“ sucht für jeden offenen Posten eine Person.",
        beweis: { art: "anker_da", anker: "planung.vorschlag" } },
      { id: "vorschlag", anker: "planung.vorschlag", geste: "lesen", satz: "Jeder Vorschlag nennt seine Gründe: Qualifikation, Ruhezeit und Entfernung." },
      { id: "ja", anker: "planung.vorschlag", geste: "lesen", satz: "Erst dein Ja trägt eine Person in den Plan ein. Vorher ist nichts gespeichert." },
    ],
    merke: ["Nichts wird ohne dein Ja eingetragen.", "Findet der Assistent niemanden, sagt er dir, warum."],
    fehler: ["Ein Vorschlag ist keine Zusage: Die Person muss die Schicht noch bestätigen."],
  },
  {
    id: "el-checkliste", profil: P, modul: "Checkliste", sicht: "plan", minuten: 3,
    titel: "Checkliste und Leistungsnachweis vorbereiten",
    wozu: "Die Dokumente der Baustelle füllen sich aus dem Plan. Du prüfst sie, statt sie abzuschreiben.",
    schritte: [
      { id: "karte", anker: "wochenplan.karte", geste: "tippen", satz: "Öffne die Schicht mit einem Tipp auf ihre Karte.",
        beweis: { art: "anker_da", anker: "wochenplan.zelle.zusatz.detail" } },
      { id: "detail", anker: "wochenplan.zelle.zusatz.detail", geste: "tippen", satz: "„Schicht-Details“ zeigt Kontakte, Hinweise und die Dokumente dieser Schicht.",
        beweis: { art: "anker_da", anker: "schicht-detail.phasec.checkliste" } },
      { id: "oeffnen", anker: "schicht-detail.phasec.checkliste", geste: "tippen", satz: "Von hier öffnest du die Baustellen-Checkliste.",
        beweis: { art: "anker_da", anker: "checkliste.schirm" } },
      { id: "kopf", anker: "checkliste.kopf", geste: "lesen", satz: "Die Checkliste kennt schon Baustelle und Auftragsnummer. Sie kommt aus dem Plan." },
      { id: "personal", anker: "checkliste.personal", geste: "lesen", satz: "Das Personal steht schon da. Du trägst es nicht noch einmal ein." },
      { id: "offen", anker: "checkliste.offen", geste: "lesen", satz: "Was noch fehlt, steht in dieser Liste. Ein leeres Kästchen ist kein OK." },
      { id: "entwurf", anker: "checkliste.entwurf-speichern", geste: "lesen", satz: "Der Entwurf geht ins Baustellen-Postfach. Von dort wird er unterschrieben und verschickt." },
    ],
    merke: ["Checkliste und Leistungsnachweis füllen sich aus derselben Schicht. Pflege zuerst den Plan.",
      "Den Leistungsnachweis bereitet das LN-Management aus denselben Daten vor."],
    fehler: ["Ein Dokument von Hand nachzutragen, statt den Plan zu korrigieren: Dann stimmen Plan und Papier nicht mehr überein."],
  },
]);
