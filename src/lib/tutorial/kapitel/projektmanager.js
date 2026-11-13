// ============================================================
//  TUTORIAL · LES CHAPITRES DU PROJEKTMANAGER. (Wortlaut 373 ; concept Tutorial
//  v1, section 6.)
//
//  Les trois lignes du registre : « Du führst die Akte eines Projekts. Du prüfst
//  die Machbarkeit. Du stellst einen Nachtrag. » Trois chapitres sur la vue des
//  projets, dans l'ordre de la vie d'un Auftrag : on le lit, on vérifie qu'on
//  peut le tenir, on facture ce qui dépasse.
//
//  CE QU'ILS ENSEIGNENT. La Machbarkeit simule, elle n'écrit rien au Wochenplan
//  (concept concret §1) : le plan ne change qu'après la décision autorisée. Et
//  la machine RECONNAÎT un Nachtrag, elle ne le décide pas : la Geschäftsführung
//  tranche, et seul un Nachtrag accepté compte au chiffre.
//
//  LES ANCRES du projet ont été posées le 02.10 pour ces chapitres.
// ============================================================
const P = "projektmanager";

export const KAPITEL_PROJEKTMANAGER = Object.freeze([
  {
    id: "pm-projekt-lesen", profil: P, modul: "Projekte", ic: "📐", sicht: "projekte", minuten: 2,
    titel: "Ein Projekt lesen",
    wozu: "Ein Projekt ist eine Maßnahme des Kunden. Es sammelt seine Baustellen, stellt das Ist gegen das Soll und zeigt, was übrig bleibt.",
    schritte: [
      { id: "projekt", anker: "projekte.projekt", geste: "tippen",
        satz: "Jede Karte ist ein Projekt. Ihre Farbe sagt, wie es um das Budget steht. Ein Tipp öffnet es.",
        beweis: { art: "anker_da", anker: "projekte.titel" } },
      { id: "baustellen", anker: "projekte.baustellen", geste: "lesen",
        satz: "Ein Projekt sammelt seine Baustellen über die Nummern des Kastens: die Projekt-Nummer zuerst, sonst die A-Nummer." },
      { id: "soll", anker: "projekte.soll", geste: "lesen",
        satz: "Das Soll ist, was der Kunde bestellt hat: Budget, Leistungen und Personal." },
      { id: "verlauf", anker: "projekte.verlauf", geste: "lesen",
        satz: "Der Verlauf stellt das Ist gegen das Soll, Woche für Woche, in Euro." },
      { id: "zurueck", anker: "projekte.zurueck", geste: "lesen",
        satz: "„Alle Projekte“ führt zurück zur Liste." },
    ],
    merke: [
      "Eine Baustelle ohne Projekt-Nummer und ohne A-Nummer gehört zu keinem Projekt. Trage die Nummer im Kasten ein.",
    ],
    fehler: [
      "Das Ist mit dem Erlös verwechseln. Das Ist sind die Kosten; der Erlös kommt aus den angenommenen Leistungen.",
    ],
  },
  {
    id: "pm-machbarkeit", profil: P, modul: "Machbarkeit", ic: "🧩", sicht: "projekte", minuten: 3,
    titel: "Die Machbarkeit prüfen",
    wozu: "Bevor du einen Auftrag annimmst, rechnet die App mit dem echten Plan, ob du ihn tragen kannst und was er dich kostet.",
    schritte: [
      { id: "projekt", anker: "projekte.projekt", geste: "tippen",
        satz: "Öffne das Projekt, um das es geht.",
        beweis: { art: "anker_da", anker: "machbarkeit.tor" } },
      { id: "anfrage", anker: "machbarkeit.anfrage", geste: "lesen",
        satz: "Die Anfrage nennt Ort, Nächte und die Funktionen, die jede Schicht braucht." },
      { id: "pruefen", anker: "machbarkeit.pruefen", geste: "tippen",
        satz: "„Machbarkeit prüfen“ rechnet mit Wochenplan, Nachweisen, Abwesenheiten, Material und Unterkünften.",
        beweis: { art: "anker_da", anker: "machbarkeit.stand" } },
      // 11.11.2026 (audit, mesuré à l'écran) : le résultat s'ouvre toujours sur son Stand ; le tableau,
      // les options, la Wirtschaft et « Variante speichern » n'existent que si la demande a un Zeitraum
      // et des fonctions. Le Stand se montre ; la suite se DIT.
      { id: "tabelle", anker: "machbarkeit.stand", geste: "lesen",
        satz: "Das Ergebnis beginnt mit seinem Stand. Darunter sagt die Tabelle für jeden Punkt, was der Plan hergibt: gedeckt, offen oder zu bestätigen." },
      { id: "optionen", anker: null, geste: "lesen",
        satz: "Unter einer offenen Nacht stehen Optionen. Wer jemanden versetzt, sieht, was er am anderen Ort aufreißt." },
      { id: "wirtschaft", anker: null, geste: "lesen",
        satz: "Die Wirtschaft vergleicht die Varianten: tägliche Fahrt oder Unterkunft, mit dem Ergebnis jeder Variante." },
      { id: "variante", anker: null, geste: "lesen",
        satz: "„Variante speichern“ hält deine Wahl fest. Der Wochenplan ändert sich erst nach der erlaubten Entscheidung." },
    ],
    merke: [
      "Die Machbarkeit schreibt nichts in den Wochenplan. Sie zeigt, was möglich ist.",
      "Ein fehlender Preis bleibt fehlend. Er wird nicht als null gerechnet.",
    ],
    fehler: [
      "Ein Problem lösen, indem man es auf eine andere Baustelle verschiebt, ohne deren Lücke zu sehen.",
    ],
  },
  {
    id: "pm-nachtrag", profil: P, modul: "Projekte", ic: "⚖", sicht: "projekte", minuten: 2,
    titel: "Einen Nachtrag stellen",
    wozu: "Geht die Leistung über das hinaus, was der Kunde bestellt hat, wird sie zum Nachtrag. Die Maschine erkennt, der Mensch entscheidet.",
    schritte: [
      { id: "projekt", anker: "projekte.projekt", geste: "tippen",
        satz: "Öffne das Projekt.",
        beweis: { art: "anker_da", anker: "projekte.titel" } },
      { id: "kandidaten", anker: "projekte.nachtrag-kandidaten", geste: "lesen",
        satz: "Die Kandidaten sind die Stellen, an denen die Leistung über das Soll hinausgeht. Die App schlägt vor, sie entscheidet nicht." },
      { id: "erfassen", anker: "projekte.nachtrag-erfassen", geste: "lesen",
        satz: "„Als Nachtrag erfassen“ übernimmt einen Kandidaten mit seinem Betrag." },
      { id: "nachtraege", anker: "projekte.nachtraege", geste: "lesen",
        satz: "Hier stehen die Nachträge des Projekts, jeder mit seinem Stand." },
      { id: "pdf", anker: "projekte.nachtrag-pdf", geste: "lesen",
        satz: "Das PDF ist die Fassung für den Kunden." },
      { id: "status", anker: "projekte.nachtrag-status", geste: "lesen",
        satz: "Über einen Nachtrag entscheidet die Geschäftsführung. Erst ein angenommener Nachtrag zählt zum Erlös." },
    ],
    merke: [
      "Ein abgelehnter Nachtrag lässt sich später wieder zur Prüfung geben. Ein abgerechneter nicht mehr.",
    ],
    fehler: [
      "Einen erfassten Nachtrag schon als Erlös zählen.",
    ],
  },
]);
