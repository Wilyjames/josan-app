// ============================================================
//  TUTORIAL · LES CHAPITRES DE L'ADMINISTRATOR. (Wortlaut 373 ; concept
//  Tutorial v1, section 6.)
//
//  Les trois lignes du registre : « Du verwaltest Konten und Rechte. Du liest
//  System-Health. Du liest den Verlauf. » Une vue par ligne : les Stammdaten,
//  la Diagnose, le Verlauf.
//
//  CE QU'ILS ENSEIGNENT. Un droit d'écriture se donne par domaine et
//  l'Administrator reste toujours dans la liste ; une vérification dit aussi ce
//  qu'elle n'a pas vérifié ; et le Verlauf ne se modifie pas : une correction
//  est une ligne de plus.
//
//  LES ANCRES de ces trois écrans ont été posées le 02.10 pour ces chapitres.
// ============================================================
const P = "master";

export const KAPITEL_MASTER = Object.freeze([
  {
    id: "adm-konten-rechte", profil: P, modul: "Konten", ic: "🔑", sicht: "stamm", minuten: 2,
    titel: "Konten und Rechte verwalten",
    wozu: "Jede Person hat ein Profil, jedes Profil seine Bereiche. Du legst fest, wer wo schreiben darf.",
    schritte: [
      { id: "mitarbeiter", anker: "stammdaten.mitarbeiter", geste: "lesen",
        satz: "Hier steht jeder Mitarbeiter mit seinem Profil und seinem Konto." },
      { id: "rechte", anker: "stammdaten.schreibrechte", geste: "lesen",
        satz: "Die Schreibrechte sagen, welches Profil in welchem Bereich schreiben darf. Ein Haken ersetzt die Standardliste dieses Bereichs." },
    ],
    merke: [
      "Der Administrator bleibt in jedem Bereich dabei, ganz gleich, was angekreuzt ist.",
      "Ein Recht zu lesen ist kein Recht zu schreiben. Die Schreibrechte regeln nur das Schreiben.",
    ],
    fehler: [
      "Einem ganzen Profil ein Schreibrecht geben, das nur eine Person braucht.",
    ],
  },
  {
    id: "adm-system-health", profil: P, modul: "System-Health", ic: "🩺", sicht: "diagnose", minuten: 2,
    titel: "System-Health lesen",
    wozu: "System-Health sagt, ob die App rund läuft: welche Prüfungen gelaufen sind, was sie gefunden haben, und was sie nicht prüfen konnten.",
    schritte: [
      { id: "health", anker: "dg.system-health", geste: "lesen",
        satz: "Die Übersicht nennt jeden Kontrollpunkt mit seinem Stand." },
      { id: "pruefungen", anker: "dg.pruefungen", geste: "lesen",
        satz: "Die automatischen Prüfungen laufen von selbst. Jede sagt, was sie geprüft hat, und was nicht." },
      { id: "schalter", anker: "dg.master-schalter", geste: "lesen",
        satz: "Die Master-Schalter greifen tief ein. Jeder Wechsel steht im Verlauf, mit deinem Namen." },
    ],
    merke: [
      "Eine Prüfung, die nicht gelaufen ist, steht als „nicht gemessen“ da. Sie gilt nicht als bestanden.",
    ],
    fehler: [
      "Einen Master-Schalter umlegen, um eine Warnung verschwinden zu lassen.",
    ],
  },
  {
    id: "adm-verlauf", profil: P, modul: "Verlauf", ic: "🕘", sicht: "verlauf", minuten: 2,
    titel: "Den Verlauf lesen",
    wozu: "Der Verlauf sagt, wer was getan hat, wann und warum. Er ist die Erinnerung des Hauses.",
    schritte: [
      { id: "liste", anker: "verlauf.liste", geste: "lesen",
        satz: "Jede Zeile ist eine Handlung: wer, was, wann, mit welchem Grund und an welchem Objekt." },
      { id: "bereich", anker: "verlauf.filter-bereich", geste: "lesen",
        satz: "Der Bereich grenzt auf ein Modul ein: Plan, Lohn, Material, Dokumente." },
      { id: "person", anker: "verlauf.filter-person", geste: "lesen",
        satz: "Die Person zeigt nur, was sie getan hat." },
      { id: "zeitraum", anker: "verlauf.filter-zeitraum", geste: "lesen",
        satz: "Der Zeitraum wählt Tag, Woche, Monat oder Jahr." },
      { id: "suche", anker: "verlauf.suche", geste: "lesen",
        satz: "Die Suche findet eine Aktion, einen Grund oder einen Bezug." },
    ],
    merke: [
      "Der Verlauf wird nicht bearbeitet. Eine Korrektur ist ein neuer Eintrag.",
    ],
    fehler: [
      "Eine Entscheidung ohne Grund treffen. Der Verlauf kann nur erzählen, was jemand aufgeschrieben hat.",
    ],
  },
]);
