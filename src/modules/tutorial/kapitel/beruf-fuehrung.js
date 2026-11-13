// ============================================================
//  TUTORIAL · LES DOMAINES DE PILOTAGE DU BUREAU. (T33, 12.11.2026.)
//
//  Stammdaten, System-Health, Verlauf, Sicherung, Cockpit, Wirtschaft,
//  Projekte, Entscheidungen, Qualität, Audit-Mappe, Stellungnahme : ce sont
//  les domaines par lesquels le bureau PILOTE. Chacun a UNE écriture, posée
//  chez tout profil dont la matrice ouvre une de ses vues ; le registre
//  (./index.js) ne la pose pas là où `lib/tutorial/kapitel` a déjà écrit.
//
//  CES TEXTES SONT CEUX DU LECTEUR. Un profil qui n'a qu'un droit de lecture
//  voit les mêmes chiffres et pas les gestes : chaque chapitre le dit, au lieu
//  de promettre un bouton qui ne s'affichera pas.
// ============================================================
import { sichtFuer } from "./domaenen.js";

function kap(profil, domaene, corps) {
  const sicht = sichtFuer(profil, domaene);
  if (!sicht) return null;
  return Object.freeze({ id: profil + "-d-" + domaene, profil, sicht, ...corps });
}

export function stammdatenKapitel(profil) {
  return kap(profil, "stammdaten", {
    modul: "Stammdaten", ic: "🗃️", minuten: 2,
    titel: "Stammdaten: Personen, Kunden, Funktionen",
    wozu: "Die Stammdaten sind die Grundlage: wer arbeitet hier, für welchen Kunden, in welcher Funktion. Jede Zahl des Hauses hängt an ihnen.",
    schritte: [
      { id: "suche", anker: "stammdaten.mitarbeiter-suche", geste: "lesen",
        satz: "Die Suche findet eine Person über Name, Kürzel oder Konto." },
      { id: "luecken", anker: "stammdaten.fiche-luecken", geste: "lesen",
        satz: "Die Lücken einer Fiche stehen an der Fiche. Wer nicht vollständig ist, ist nicht planbar." },
      { id: "kunden", anker: "stammdaten.kunden", geste: "lesen",
        satz: "Die Kunden tragen die Regeln, nach denen abgerechnet wird." },
      { id: "funktionen", anker: "stammdaten.funktionen", geste: "lesen",
        satz: "Eine Funktion sagt, was jemand tun darf, und sie wirkt im ganzen Haus." },
      { id: "kombinationen", anker: "stammdaten.kombinationen", geste: "lesen",
        satz: "Kombinationen halten fest, welche Paare gelten, mit ihrem Gültig-ab." },
    ],
    merke: [
      "Eine Änderung an einer Fiche gilt ab ihrem Datum, nicht rückwirkend.",
      "Eine Person wird nicht gelöscht: ihr Konto wird getrennt, ihre Akte bleibt.",
    ],
    fehler: ["Eine Lücke in einer Fiche stehen lassen und sich später über eine gesperrte Planung wundern."],
  });
}

export function diagnoseKapitel(profil) {
  return kap(profil, "diagnose", {
    modul: "System-Health", ic: "🩺", minuten: 2,
    titel: "System-Health mitlesen",
    wozu: "System-Health sagt, ob die App rund läuft: welche Prüfungen gelaufen sind, was sie gefunden haben, und was sie nicht prüfen konnten.",
    schritte: [
      { id: "health", anker: "dg.system-health", geste: "lesen",
        satz: "Die Übersicht nennt jeden Kontrollpunkt mit seinem Stand." },
      { id: "pruefungen", anker: "dg.pruefungen", geste: "lesen",
        satz: "Jede automatische Prüfung sagt, was sie geprüft hat, und was nicht." },
      { id: "fehler", anker: "diagnose.fehler.liste", geste: "lesen",
        satz: "Die Fehlerliste zeigt, was zuletzt schiefging, mit Zeit und Stelle." },
      { id: "echtzeit", anker: "diagnose.echtzeit.kanal", geste: "lesen",
        satz: "Der Echtzeit-Kanal sagt, ob die App gerade mit dem Server spricht." },
    ],
    merke: ["Eine Prüfung, die nicht lief, steht als „nicht gemessen“ da. Sie gilt nicht als bestanden."],
    fehler: ["Eine Warnung als erledigt betrachten, weil sie heute nicht erscheint."],
  });
}

export function verlaufKapitel(profil) {
  return kap(profil, "verlauf", {
    modul: "Verlauf", ic: "🕘", minuten: 2,
    titel: "Den Verlauf lesen",
    wozu: "Der Verlauf sagt, wer was getan hat, wann und warum. Er ist die Erinnerung des Hauses.",
    schritte: [
      { id: "liste", anker: "verlauf.liste", geste: "lesen",
        satz: "Die Liste zeigt die Einträge, der jüngste oben." },
      { id: "bereich", anker: "verlauf.filter-bereich", geste: "lesen",
        satz: "Der Filter grenzt auf einen Bereich ein, zum Beispiel Lohn oder Material." },
      { id: "zeitraum", anker: "verlauf.filter-zeitraum", geste: "lesen",
        satz: "Der Zeitraum grenzt auf Tage ein. Außerhalb liegt nicht „nichts“, sondern „nicht gezeigt“." },
      { id: "koerper", anker: "verlauf.koerper", geste: "lesen",
        satz: "Ein Eintrag nennt den Vorher- und den Nachher-Stand." },
    ],
    merke: ["Der Verlauf wird nicht geändert. Eine Korrektur ist eine Zeile mehr, nie eine Zeile weniger."],
    fehler: ["Aus einem leeren Filterergebnis schließen, dass nichts geschehen ist."],
  });
}

export function speicherKapitel(profil) {
  return kap(profil, "speicher", {
    modul: "Speicher", ic: "💾", minuten: 2,
    titel: "Speicher und Sicherung",
    wozu: "Hier liegt die Sicherung des Hauses: was gesichert ist, wie man es herunterlädt, und was eine Rückspielung bedeutet.",
    schritte: [
      { id: "herunterladen", anker: "master-backup-herunterladen", geste: "lesen",
        satz: "Eine Sicherung lässt sich herunterladen und außerhalb der App aufbewahren." },
      { id: "restaurer", anker: "master-backup-restaurer", geste: "lesen",
        satz: "Eine Rückspielung setzt den Stand eines Zeitpunkts. Sie wird angekündigt, bevor sie läuft." },
      { id: "rueckgaengig", anker: "master-backup-rueckgaengig", geste: "lesen",
        satz: "Eine Rückspielung lässt sich rückgängig machen; auch das steht im Verlauf." },
      { id: "reouvert", anker: "master-backup-mois-reouvert", geste: "lesen",
        satz: "Betrifft eine Rückspielung einen geschlossenen Monat, wird er genannt, nicht still wieder geöffnet." },
    ],
    merke: ["Nichts wird gelöscht: es wird abgelegt. Eine Rückspielung ist ein Ereignis mit Datum und Urheber."],
    fehler: ["Eine Sicherung einspielen, ohne vorher die betroffenen Monate zu lesen."],
  });
}

export function fuehrungKapitel(profil) {
  return kap(profil, "fuehrung", {
    modul: "Cockpit", ic: "🎛️", minuten: 3,
    titel: "Cockpit: der Stand des Hauses",
    wozu: "Das Cockpit bündelt die Lage des Hauses: Abteilungen, offene Aufgaben, Berichte und was zu kassieren ist.",
    schritte: [
      { id: "gesamtlage", anker: "gf.gesamtlage", geste: "lesen",
        satz: "Die Gesamtlage ist der Überblick: was läuft, was hängt." },
      { id: "abteilungen", anker: "gf.abteilungen", geste: "lesen",
        satz: "Je Abteilung steht ihr Stand. Eine Abteilung ohne Meldung wird genannt." },
      { id: "aufgabe", anker: "gf.aufgabe", geste: "lesen",
        satz: "Eine Aufgabe hat einen Verantwortlichen. „Zuweisen“ macht sie verbindlich." },
      { id: "berichte", anker: "gf.berichte", geste: "lesen",
        satz: "Die Berichte sind das, was die Abteilungen melden. Gelesen wird quittiert." },
      { id: "kassieren", anker: "gf.zu-kassieren", geste: "lesen",
        satz: "„Zu kassieren“ nennt die erbrachte, aber noch nicht bezahlte Leistung." },
      { id: "koord", anker: "koord-anfragen-ungelesen", geste: "lesen",
        satz: "Ungelesene Anfragen der Koordination sind markiert, bis jemand sie öffnet." },
    ],
    merke: [
      "Das Cockpit rechnet nicht neu: es liest die Module. Eine Abweichung klärt man dort, wo sie entsteht.",
      "Eine Aufgabe ohne Verantwortlichen wird als solche geführt, nicht stillschweigend der Leitung zugeschrieben.",
    ],
    fehler: ["Eine Kachel als Beweis nehmen, ohne ihre Quelle zu öffnen."],
  });
}

export function wirtschaftKapitel(profil) {
  return kap(profil, "wirtschaft", {
    modul: "Wirtschaft", ic: "💶", minuten: 3,
    titel: "Wirtschaft: Erlös, Kosten, Marge",
    wozu: "Hier stehen Erlös, Kosten und Marge je Baustelle und Zeitraum, und zu jeder Zahl, worauf sie sich stützt.",
    schritte: [
      { id: "erloes", anker: "wirtschaft.erloes.erbracht", geste: "lesen",
        satz: "Erbracht ist die geleistete Arbeit; fakturiert ist das, was in Rechnung steht." },
      { id: "forderung", anker: "wirtschaft.erloes.forderung", geste: "lesen",
        satz: "Die Forderung ist fakturiert und noch nicht eingegangen." },
      { id: "nicht-zugeordnet", anker: "wirtschaft.erloes.nicht-zugeordnet", geste: "lesen",
        satz: "Nicht zugeordnete Beträge werden gezeigt, nicht verteilt." },
      { id: "marge", anker: "rentab.marge-rechnung", geste: "lesen",
        satz: "Die Marge nennt ihre Rechnung: Erlös minus Kosten, mit beiden Quellen." },
      { id: "herkunft", anker: "statistik.rentabilitaet.herkunft", geste: "lesen",
        satz: "Die Herkunft sagt, aus welchen Zeilen eine Rentabilität entsteht." },
      { id: "befund", anker: "wirtschaft.befund", geste: "lesen",
        satz: "Ein Befund hält eine Auffälligkeit fest, mit Ursache, Wirkung und Frist." },
    ],
    merke: [
      "Eine Marge ohne Preis ist nicht null, sie ist „nicht messbar“, und sie sagt es.",
      "Erbracht, fakturiert, eingegangen sind drei Stufen. Sie werden nie vermischt.",
    ],
    fehler: ["Eine nicht messbare Marge als Verlust lesen."],
  });
}

export function projekteKapitel(profil) {
  return kap(profil, "projekte", {
    modul: "Projekte", ic: "📐", minuten: 2,
    titel: "Projekte und Nachträge",
    wozu: "Ein Projekt bündelt Baustellen, Soll und Nachträge. Hier siehst du, was vereinbart war und was dazukam.",
    schritte: [
      { id: "projekt", anker: "projekte.projekt", geste: "lesen",
        satz: "Ein Projekt nennt Kunde, Zeitraum und seine Baustellen." },
      { id: "soll", anker: "projekte.soll", geste: "lesen",
        satz: "Das Soll ist das Vereinbarte. Es ändert sich nur durch einen Nachtrag." },
      { id: "nachtraege", anker: "projekte.nachtraege", geste: "lesen",
        satz: "Die Nachträge stehen einzeln, mit Stand und Datum." },
      { id: "budget", anker: "projekte.budget.ohne-preis", geste: "lesen",
        satz: "Eine Position ohne Preis wird genannt, statt mit null gerechnet." },
      { id: "verlauf", anker: "projekte.verlauf", geste: "lesen",
        satz: "Der Verlauf des Projekts zeigt jede Änderung mit ihrem Urheber." },
    ],
    merke: ["Ein Nachtrag ist eine Vereinbarung, kein Vermerk: er trägt Stand, Datum und Betrag."],
    fehler: ["Mehrarbeit leisten, bevor der Nachtrag steht."],
  });
}

export function entscheidungenKapitel(profil) {
  return kap(profil, "entscheidungen", {
    modul: "Entscheidungen", ic: "⚖️", minuten: 2,
    titel: "Entscheidungen und ihre Folgen",
    wozu: "Eine Entscheidung hat einen Ursprung, Beteiligte, eine Wirkung und einen Abschluss. Hier liegt die Kette, nicht nur das Ergebnis.",
    schritte: [
      { id: "ursprung", anker: "dossier.ursprung", geste: "lesen",
        satz: "Der Ursprung sagt, woher der Fall kommt." },
      { id: "beteiligte", anker: "dossier.beteiligte", geste: "lesen",
        satz: "Die Beteiligten sind die, die etwas beizutragen haben." },
      { id: "entscheidung", anker: "dossier.entscheidung", geste: "lesen",
        satz: "Die Entscheidung steht mit ihrem Grund, nie allein." },
      { id: "wirkung", anker: "entscheidung.wirkung", geste: "lesen",
        satz: "Die Wirkung sagt, was sich dadurch ändert." },
      { id: "aufschub", anker: "dossier.aufschub", geste: "lesen",
        satz: "Ein Aufschub trägt sein Datum. Er hebt die Pflicht nicht auf." },
      { id: "abschluss", anker: "dossier.abschluss", geste: "lesen",
        satz: "Der Abschluss nennt die Bedingung, unter der der Fall endet." },
    ],
    merke: [
      "Eine Ablehnung trägt ihren Grund; sie löscht keine Pflicht.",
      "Eine korrigierte Wirkung bleibt als Korrektur sichtbar.",
    ],
    fehler: ["Eine Entscheidung ohne Grund eintragen. Später weiß niemand mehr, warum."],
  });
}

export function qmKapitel(profil) {
  return kap(profil, "qm", {
    modul: "QM-Cockpit", ic: "🔍", minuten: 2,
    titel: "Das QM-Cockpit lesen",
    wozu: "Das QM-Cockpit sammelt die Fakten, die eine Prüfung brauchen, und sagt, was davon überfällig ist.",
    schritte: [
      { id: "kopf", anker: "qm.kopf", geste: "lesen",
        satz: "Der Kopf nennt den Zeitraum und die Zahl der offenen Fakten." },
      { id: "fakt", anker: "qm.fakt", geste: "lesen",
        satz: "Ein Fakt ist eine Beobachtung mit Quelle. „Öffnen“ bringt dich zur Stelle." },
      { id: "nachfassen", anker: "qm.nachfassen", geste: "lesen",
        satz: "Nachfassen erinnert, wer noch nicht geantwortet hat." },
      { id: "ausserhalb", anker: "qm.ausserhalb", geste: "lesen",
        satz: "Was außerhalb des Zeitraums liegt, wird genannt, nicht weggelassen." },
    ],
    merke: ["Das Qualitätsmanagement schlägt vor; es ordnet nicht an. Entschieden wird in der Abteilung."],
    fehler: ["Einen Fakt schließen, weil die Frist vorbei ist."],
  });
}

export function auditmappeKapitel(profil) {
  return kap(profil, "auditmappe", {
    modul: "Audit-Mappe", ic: "🗂️", minuten: 3,
    titel: "Eine Audit-Mappe vorbereiten",
    wozu: "Die Audit-Mappe stellt eine Kette von Belegen zusammen: was behauptet wird, und womit es belegt ist.",
    schritte: [
      { id: "anlegen", anker: "auditmappe.anlegen", geste: "lesen",
        satz: "Eine Mappe wird für eine Baustelle und einen Zeitraum angelegt." },
      { id: "kette", anker: "auditmappe.kette", geste: "lesen",
        satz: "Die Kette ist die Reihe der Belege, von der Planung bis zur Abrechnung." },
      { id: "glied", anker: "auditmappe.glied", geste: "lesen",
        satz: "Jedes Glied hat einen Stand: vorhanden, erwartet, in falscher Form." },
      { id: "luecke", anker: "auditmappe.luecke", geste: "lesen",
        satz: "Eine Lücke wird benannt. Sie wird nicht durch eine Vermutung gefüllt." },
      { id: "urteil", anker: "auditmappe.gleis.urteil", geste: "lesen",
        satz: "Das Urteil eines Gleises sagt, ob der Beleg trägt." },
    ],
    merke: ["Eine Mappe ohne Lücken ist kein Freispruch: sie sagt nur, dass die Belege da sind."],
    fehler: ["Ein fremdes Dokument als Beleg übernehmen, ohne seine Herkunft zu prüfen."],
  });
}

export function notationKapitel(profil) {
  return kap(profil, "notation", {
    modul: "Stellungnahme", ic: "📝", minuten: 2,
    titel: "Bewertung und Stellungnahme",
    wozu: "Zu einem Ereignis kann eine Bewertung entstehen. Die betroffene Person bekommt eine Stellungnahme, bevor etwas gilt.",
    schritte: [
      { id: "ereignis", anker: "notation.notation.ereignis-entscheiden", geste: "lesen",
        satz: "Zuerst wird über das Ereignis entschieden, dann über alles Weitere." },
      { id: "schuld", anker: "notation.notation.schuld-entscheiden", geste: "lesen",
        satz: "Die Zurechnung ist ein eigener Schritt, mit eigenem Grund." },
      { id: "antworten", anker: "notation.notation.stellungnahme-antworten", geste: "lesen",
        satz: "Die Stellungnahme der Person wird aufgenommen, bevor die Bewertung gilt." },
      { id: "status", anker: "notation.notation.stellungnahme-status", geste: "lesen",
        satz: "Der Stand sagt, ob die Person geantwortet hat oder noch Zeit hat." },
    ],
    merke: ["Ohne Stellungnahme keine endgültige Bewertung. Die Frist steht dabei."],
    fehler: ["Eine Bewertung festschreiben, solange die Stellungnahme offen ist."],
  });
}

export const FUEHRUNG_KAPITEL = Object.freeze([
  stammdatenKapitel, diagnoseKapitel, verlaufKapitel, speicherKapitel, fuehrungKapitel,
  wirtschaftKapitel, projekteKapitel, entscheidungenKapitel, qmKapitel, auditmappeKapitel,
  notationKapitel,
]);
