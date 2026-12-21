// ============================================================
//  TUTORIAL · LES CHAPITRES DES DOMAINES QUE TOUT LE BUREAU TRAVERSE. (T33,
//  12.11.2026.)
//
//  UNE SEULE ÉCRITURE, POSÉE CHEZ CHACUN — le motif de `gemeinsam.js`. La
//  Lage, le Wochenplan, le Postfach, le Datencenter, la Dokumentation, les
//  Abweichungen, les chiffres du mois, le Team, les Aufgaben et le Konto sont
//  les mêmes écrans pour les quinze profils ; seule la VUE sous laquelle le
//  chapitre se pose change, et elle vient de la matrice des droits
//  (`sichtFuer`). Une seconde écriture par profil aurait divergé au premier
//  changement d'écran.
//
//  CE QUE CES CHAPITRES ENSEIGNENT, et c'est la règle de la maison : une
//  mesure absente se dit « nicht gemessen » et ne vaut pas zéro ; un geste
//  dépend du droit de la personne, pas de l'écran ; et rien ne se ferme d'un
//  clic qui ne se ferme pas dans le fait.
// ============================================================
import { sichtFuer } from "./domaenen.js";

/** Le squelette d'un chapitre de domaine. La vue vient de la matrice : un
 *  profil qui n'a pas le domaine ne reçoit rien (`null`). */
function kap(profil, domaene, corps) {
  const sicht = sichtFuer(profil, domaene);
  if (!sicht) return null;
  return Object.freeze({ id: profil + "-d-" + domaene, profil, sicht, ...corps });
}

export function lageKapitel(profil) {
  return kap(profil, "lage", {
    modul: "Lage", ic: "🌅", minuten: 2,
    titel: "Die Lage: dein Morgen in einem Bild",
    wozu: "Die Lage ist dein Startbildschirm. Sie sagt, was heute läuft, was auf dich wartet und was noch keine Antwort hat.",
    schritte: [
      { id: "datum", anker: "start.datum", geste: "lesen",
        satz: "Oben stehen Tag und Kalenderwoche. Alles darunter gehört zu diesem Tag." },
      { id: "heute", anker: "start.heute", geste: "lesen",
        satz: "„Heute im Einsatz“ zählt Leute, Baustellen und Schichten des Tages." },
      { id: "beginn", anker: "start.heute.beginn", geste: "lesen",
        satz: "Der erste Beginn sagt, wann der Tag anfängt. Fehlt er, steht das da, statt einer leeren Zeile." },
      { id: "erledigen", anker: "start.erledigen", geste: "lesen",
        satz: "„Jetzt erledigen“ nennt die offenen Punkte mit ihrer Zahl. Ein Tipp öffnet die Stelle." },
      { id: "aufgaben", anker: "start.aufgaben", geste: "lesen",
        satz: "Deine Aufgaben stehen nach Art geordnet, das Dringende oben." },
      { id: "ohne-plan", anker: "start.heute.ohne-plan", geste: "lesen",
        satz: "Was heute ohne Plan ist, wird genannt. Ein leerer Tag und ein ungeplanter Tag sind nicht dasselbe." },
    ],
    merke: [
      "Eine Zahl, die nicht gemessen werden konnte, steht als „nicht gemessen“ da. Sie ist keine Null.",
      "Die Lage rechnet nichts doppelt: sie liest, was die Module schon wissen.",
    ],
    fehler: ["Eine leere Kachel als „nichts zu tun“ lesen, ohne den Hinweis darunter zu lesen."],
  });
}

export function planKapitel(profil) {
  return kap(profil, "plan", {
    modul: "Wochenplan", ic: "🗓️", minuten: 3,
    titel: "Den Wochenplan lesen",
    wozu: "Der Wochenplan zeigt eine Woche: je Baustelle eine Zeile, je Tag eine Spalte, und in jeder Zelle die Schichten mit ihren Leuten.",
    schritte: [
      { id: "raster", anker: "wochenplan.raster", geste: "lesen",
        satz: "Das Raster ist der Plan: eine Zeile je Baustelle, eine Spalte je Tag." },
      { id: "karte", anker: "wochenplan.karte", geste: "lesen",
        satz: "Eine Karte ist eine Schicht. Sie nennt Zeit, Besetzung und offene Posten." },
      { id: "besetzung", anker: "wochenplan.besetzung", geste: "lesen",
        satz: "Die Besetzung sagt, wie viele Leute geplant und wie viele bestätigt sind." },
      { id: "luecken", anker: "wochenplan.luecken", geste: "lesen",
        satz: "Die Lücken zählen, was noch keinen Namen hat. Eine Lücke verschwindet erst, wenn jemand darauf steht." },
      { id: "dichte", anker: "wochenplan.dichte", geste: "lesen",
        satz: "Die Ansicht regelt nur, wie dicht der Plan angezeigt wird. Sie ändert nichts am Plan." },
      { id: "material", anker: "wochenplan.material", geste: "lesen",
        satz: "Das Material einer Schicht steht an der Schicht, nicht an der Baustelle." },
    ],
    merke: [
      "Geplant heißt nicht bestätigt. Erst die Bestätigung der Person macht eine Schicht sicher.",
      "Wer den Plan nur lesen darf, sieht dieselben Zahlen; die Gesten bleiben ihm verschlossen.",
    ],
    fehler: ["Eine dichte Ansicht für einen kürzeren Plan halten. Die Ansicht blendet nur ein, was nicht in die Zeile passt."],
  });
}

export function zahlenKapitel(profil) {
  return kap(profil, "zahlen", {
    modul: "Bilanz", ic: "📊", minuten: 2,
    titel: "Woche, Monat und Quartal lesen",
    wozu: "Die Wochenbilanz, der Monat und das Quartal zeigen dieselben Fakten in drei Fenstern. Sie rechnen nicht neu: sie lesen den Plan und die erfassten Zeiten.",
    schritte: [
      { id: "wochen", anker: "bilanz.wochen", geste: "lesen",
        satz: "Hier wählst du die Woche. Eine Woche ohne Daten sagt es, statt leer zu bleiben." },
      { id: "woche", anker: "bilanz.woche", geste: "lesen",
        satz: "Die Woche nennt Stunden, Schichten und Baustellen nebeneinander." },
      { id: "ungelesen", anker: "bilanz.wochen-ungelesen", geste: "lesen",
        satz: "Was seit deinem letzten Blick dazugekommen ist, ist markiert." },
      { id: "leer", anker: "bilanz.wochen-leer", geste: "lesen",
        satz: "Eine Woche ohne Eintrag wird genannt. Keine Zeile heißt nicht null Stunden." },
    ],
    merke: [
      "Monat und Quartal sind dieselben Zeiten in einem größeren Fenster, nie eine zweite Rechnung.",
      "Eine offene Woche kann sich noch ändern. Ein abgeschlossener Monat nicht mehr.",
    ],
    fehler: ["Zahlen aus zwei Fenstern addieren. Sie überschneiden sich."],
  });
}

export function postfachKapitel(profil) {
  return kap(profil, "postfach", {
    modul: "Baustellen-Postfach", ic: "📬", minuten: 2,
    titel: "Das Baustellen-Postfach",
    wozu: "Im Postfach kommt an, was von der Baustelle zurückkommt: Fotos, Belege, Meldungen. Jedes Stück gehört zu einem Tag und zu einer Baustelle.",
    schritte: [
      { id: "offen", anker: "postfach.zeige-offen", geste: "lesen",
        satz: "„Offen“ zeigt, was noch niemand zugeordnet hat." },
      { id: "archiv", anker: "postfach.zeige-archiv", geste: "lesen",
        satz: "Das Archiv zeigt das Erledigte. Nichts wird gelöscht, es wird abgelegt." },
      { id: "gleicher-tag", anker: "postfach.gleicher-tag", geste: "lesen",
        satz: "Mehrere Stücke vom selben Tag stehen beieinander: so fällt auf, was doppelt ist." },
      { id: "ma-wahl", anker: "postfach.ma-wahl", geste: "lesen",
        satz: "Die Zuordnung zu einer Person wird hier gewählt, nicht geraten." },
    ],
    merke: [
      "Ein Stück ohne Zuordnung bleibt offen. Es verschwindet nicht von selbst.",
      "Zugeordnet heißt nicht geprüft: die Prüfung findet im Fachmodul statt.",
    ],
    fehler: ["Ein unleserliches Foto zuordnen, statt es zurückzuweisen."],
  });
}

export function datencenterKapitel(profil) {
  return kap(profil, "datencenter", {
    modul: "Datencenter", ic: "🗄️", minuten: 3,
    titel: "Das Datencenter: wo ein Fakt herkommt",
    wozu: "Das Datencenter sammelt die Dossiers des Hauses und sagt zu jedem, woher er kommt, wie weit er gedeckt ist und was an ihm auffällt.",
    schritte: [
      { id: "blicke", anker: "datencenter.blicke", geste: "lesen",
        satz: "Die Blicke sind drei Zugänge zu denselben Daten: Dossiers, Dokumente, Situationen." },
      { id: "dossiers", anker: "datencenter.dossiers", geste: "lesen",
        satz: "Ein Dossier bündelt, was zu einem Fall gehört." },
      { id: "deckung", anker: "datencenter.dossiers.deckung", geste: "lesen",
        satz: "Die Deckung sagt, wie viel eines Dossiers belegt ist. Ungedeckt ist nicht falsch, nur unbelegt." },
      { id: "herkunft", anker: "datencenter.fiche.herkunft", geste: "lesen",
        satz: "Die Herkunft nennt die Quelle eines Eintrags. Ohne Quelle steht das da." },
      { id: "auffaelligkeit", anker: "datencenter.auffaelligkeit", geste: "lesen",
        satz: "Eine Auffälligkeit ist eine Frage, keine Schuld. Sie lässt sich zurückstellen, mit Grund." },
      { id: "versionen", anker: "datencenter.fiche.versionen", geste: "lesen",
        satz: "Die Versionen zeigen, was sich wann geändert hat. Nichts wird überschrieben." },
    ],
    merke: [
      "Eine zurückgestellte Auffälligkeit bleibt sichtbar; sie verschwindet nicht.",
      "Das Datencenter ändert keine Fakten. Es zeigt sie und sagt, wo sie herkommen.",
    ],
    fehler: ["Eine Auffälligkeit schließen, ohne ihre Quelle gelesen zu haben."],
  });
}

export function dokumentationKapitel(profil) {
  return kap(profil, "dokumentation", {
    modul: "Dokumentation", ic: "📘", minuten: 2,
    titel: "Die Dokumentation benutzen",
    wozu: "Die Dokumentation erklärt die Abläufe des Hauses: ein Blatt je Ablauf, mit seinen Schritten und seiner Abteilung.",
    schritte: [
      { id: "wahl", anker: "dokumentation.wahl", geste: "lesen",
        satz: "Links wählst du das Blatt. Die Blätter sind nach Abteilung geordnet." },
      { id: "schritte", anker: "dokumentation.schritte", geste: "lesen",
        satz: "Die Schritte sagen, was in welcher Reihenfolge zu tun ist." },
      { id: "meta", anker: "dokumentation.meta", geste: "lesen",
        satz: "Der Kopf nennt Stand und Verantwortung eines Blatts." },
      { id: "ohne-abteilung", anker: "dokumentation.ohne-abteilung", geste: "lesen",
        satz: "Ein Blatt ohne Abteilung steht unter „ohne Abteilung“, statt zu verschwinden." },
      { id: "archiv", anker: "dokumentation.archiv", geste: "lesen",
        satz: "Das Archiv hält die alten Stände. Sie werden abgelegt, nicht gelöscht." },
    ],
    merke: ["Ein Blatt beschreibt, wie es laufen soll. Was wirklich lief, steht im Verlauf."],
    fehler: ["Nach einem veralteten Blatt arbeiten, ohne auf den Stand im Kopf zu sehen."],
  });
}

export function abweichungenKapitel(profil) {
  return kap(profil, "abweichungen", {
    modul: "Abweichungen", ic: "⚠️", minuten: 3,
    titel: "Eine Abweichung von der Meldung bis zum Abschluss",
    wozu: "Eine Abweichung ist ein Fall, der vom Soll abweicht. Sie wird gemeldet, erklärt, mit einer Maßnahme beantwortet und erst dann geschlossen.",
    schritte: [
      { id: "liste", anker: "nk.liste", geste: "lesen",
        satz: "Die Liste zeigt die offenen Fälle, der schwerste oben." },
      { id: "schwere", anker: "nk.schwere", geste: "lesen",
        satz: "Die Schwere sagt, wie dringend der Fall ist, nicht wer schuld ist." },
      { id: "erklaerung", anker: "nk.erklaerung", geste: "lesen",
        satz: "Die Erklärung kommt von der Person, die es betrifft. Sie wird gefragt, nicht vermutet." },
      { id: "massnahme", anker: "nk.massnahme", geste: "lesen",
        satz: "Die Maßnahme nennt, was sich ändert, wer sie trägt und bis wann." },
      { id: "wirksam", anker: "nk.panel.wirksam", geste: "lesen",
        satz: "Die Wirksamkeit wird später geprüft. Erst sie schließt den Fall." },
      { id: "fehlt", anker: "nk.fehlt", geste: "lesen",
        satz: "Was noch fehlt, steht an jedem Fall, damit niemand raten muss." },
    ],
    merke: [
      "Ein Fall schließt sich über seine Wirksamkeit, nie über einen Klick.",
      "Ein wiedereröffneter Fall trägt seinen Grund. Die alte Geschichte bleibt stehen.",
    ],
    fehler: ["Einen Fall schließen, solange die Wirksamkeit nicht bewertet ist."],
  });
}

export function teamKapitel(profil) {
  return kap(profil, "team", {
    modul: "Team", ic: "👥", minuten: 3,
    titel: "Team: schreiben, fragen, weitergeben",
    wozu: "Team ist der Ort für Nachrichten, Anfragen und Aufgaben zwischen Büro und Baustelle. Jede Nachricht gehört zu einem Faden, jeder Faden zu einer Sache.",
    schritte: [
      { id: "rail", anker: "team.rail.set", geste: "lesen",
        satz: "Links stehen deine Fäden: Personen, Gruppen und Sachen." },
      { id: "wand", anker: "team.set.faden-wand", geste: "lesen",
        satz: "Die Wand zeigt den gewählten Faden, die neueste Nachricht unten." },
      { id: "anforderung", anker: "team.anforderung.neu", geste: "lesen",
        satz: "Eine Anforderung ist eine Frage mit Frist und Empfänger. Sie wartet sichtbar auf Antwort." },
      { id: "aufgabe", anker: "team.als-aufgabe", geste: "lesen",
        satz: "Aus einer Nachricht wird eine Aufgabe, wenn jemand sie übernehmen soll." },
      { id: "markiert", anker: "team.markiert", geste: "lesen",
        satz: "Markiertes bleibt oben, bis du es wieder löst." },
      { id: "zugestellt", anker: "team.nachrichteninfo.zugestellt", geste: "lesen",
        satz: "Zugestellt und gelesen sind zwei verschiedene Dinge, und beide stehen da." },
    ],
    merke: [
      "Eine zurückgezogene Nachricht bleibt als zurückgezogen sichtbar; der Faden verliert nichts.",
      "Eine Anforderung ohne Frist wird als „ohne Frist“ geführt, nicht als sofort.",
    ],
    fehler: ["Eine dringende Sache in einen Gruppenfaden schreiben, statt eine Anforderung mit Frist zu stellen."],
  });
}

export function aufgabenKapitel(profil) {
  return kap(profil, "aufgaben", {
    modul: "Aufgaben", ic: "✅", minuten: 2,
    titel: "Aufgaben führen",
    wozu: "Eine Aufgabe hat einen Besitzer, eine Frist und eine Bedingung, unter der sie fertig ist. Hier siehst du alle, die dich betreffen.",
    schritte: [
      { id: "kopf", anker: "aufgabe-panel-kopf", geste: "lesen",
        satz: "Der Kopf nennt die Aufgabe und ihren Stand." },
      { id: "filter", anker: "aufgabe-panel-filter", geste: "lesen",
        satz: "Die Filter trennen deine Aufgaben von denen des Hauses." },
      { id: "beschreibung", anker: "aufgabe-panel-beschreibung", geste: "lesen",
        satz: "Die Beschreibung sagt, was zu tun ist, in ganzen Sätzen." },
      { id: "abhaengigkeit", anker: "aufgabe-panel-abhaengigkeit", geste: "lesen",
        satz: "Eine Aufgabe kann auf eine andere warten. Dann steht hier, auf welche." },
      { id: "blockgrund", anker: "aufgabe-panel-blockgrund", geste: "lesen",
        satz: "Ist sie blockiert, steht der Grund dabei, nicht nur das Wort „blockiert“." },
      { id: "leer", anker: "aufgabe-panel-leer", geste: "lesen",
        satz: "Keine Aufgabe heißt: keine offene. Der Hinweis sagt es ausdrücklich." },
    ],
    merke: ["Eine Aufgabe, die auf eine andere wartet, ist nicht vergessen: sie ist gebunden."],
    fehler: ["Eine blockierte Aufgabe abschließen, ohne den Blockgrund aufzulösen."],
  });
}

export function kontoKapitel(profil) {
  return kap(profil, "konto", {
    modul: "Mein Konto", ic: "👤", minuten: 1,
    titel: "Mein Konto",
    wozu: "Hier stehen dein Zugang, deine Benachrichtigungen und deine eigene Akte. Dieser Eintrag liest kein Recht: jeder, der sich anmeldet, sieht ihn.",
    schritte: [
      { id: "schirm", anker: "konto.schirm", geste: "lesen",
        satz: "Der Schirm zeigt dein Profil und deinen Zugang." },
      { id: "benachrichtigungen", anker: "konto.benachrichtigungen", geste: "lesen",
        satz: "Hier wählst du, worüber dich die App benachrichtigt." },
      { id: "akte", anker: "konto-eigene-akte", geste: "lesen",
        satz: "Deine eigene Akte zeigt, was über dich geführt wird." },
    ],
    merke: ["Was du über dich siehst, siehst du als Person, nicht als Profil."],
    fehler: ["Benachrichtigungen ganz abschalten und dann eine Frist verpassen."],
  });
}

/** Les chapitres des domaines communs, dans l'ordre de la journée. */
export const HAUS_KAPITEL = Object.freeze([
  lageKapitel, planKapitel, zahlenKapitel, postfachKapitel, datencenterKapitel,
  dokumentationKapitel, abweichungenKapitel, teamKapitel, aufgabenKapitel, kontoKapitel,
]);
