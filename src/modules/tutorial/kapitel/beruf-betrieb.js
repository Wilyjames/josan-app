// ============================================================
//  TUTORIAL · LES DOMAINES D'EXPLOITATION DU BUREAU. (T33, 12.11.2026.)
//
//  Leistungsnachweise, Durchführung, Material, Fuhrpark, Kraftstoff,
//  Unterkunft, Fahrgemeinschaft, Lohn, Personalakte : les domaines par
//  lesquels le bureau EXPLOITE. Même règle que les autres fichiers de ce
//  dossier : une écriture par domaine, posée chez tout profil dont la matrice
//  ouvre une de ses vues, et jamais là où `lib/tutorial/kapitel` a déjà écrit.
//
//  CE QUE CES CHAPITRES NE FONT PAS. Ils ne contiennent ni nom de personne, ni
//  montant, ni donnée de paie : ils montrent les ZONES de l'écran et la règle
//  qui les tient. Les chiffres, eux, restent dans l'app.
// ============================================================
import { sichtFuer } from "./domaenen.js";

function kap(profil, domaene, corps) {
  const sicht = sichtFuer(profil, domaene);
  if (!sicht) return null;
  return Object.freeze({ id: profil + "-d-" + domaene, profil, sicht, ...corps });
}

export function lnKapitel(profil) {
  return kap(profil, "ln", {
    modul: "Leistungsnachweis", ic: "📄", minuten: 3,
    titel: "Leistungsnachweise: vom Eingang bis zur Freigabe",
    wozu: "Ein Leistungsnachweis belegt, was auf einer Baustelle geleistet wurde. Er kommt an, wird vorbereitet, geprüft und freigegeben.",
    schritte: [
      { id: "postfach", anker: "ln-postfach", geste: "lesen",
        satz: "Das Postfach sammelt, was offen ist: Anfragen, Rückläufer, Nachweise ohne Zuordnung." },
      { id: "deckung", anker: "ln-postfach.deckung", geste: "lesen",
        satz: "Die Deckung sagt, wie viel des Plans belegt ist. Ungedeckt heißt: noch kein Nachweis." },
      { id: "anfrage", anker: "ln-postfach.anfrage", geste: "lesen",
        satz: "Eine Anfrage geht an den Kunden oder an die Baustelle und wartet sichtbar auf Antwort." },
      { id: "vorbereitung", anker: "lnw.leitfaden", geste: "lesen",
        satz: "Die Vorbereitung führt Schritt für Schritt: Baustelle, Zeitraum, Zeilen." },
      { id: "pflicht", anker: "lnw.pflicht-offen", geste: "lesen",
        satz: "Offene Pflichtangaben stehen oben. Ohne sie geht nichts weiter." },
      { id: "dossier", anker: "lnd-dossier-status", geste: "lesen",
        satz: "Der Stand eines Dossiers sagt, wo es steht und worauf es wartet." },
    ],
    merke: [
      "Angenommen heißt nicht abgerechnet. Die Abrechnung ist ein eigener Schritt.",
      "Eine Abweichung zum Kunden wird benannt, nicht geglättet.",
    ],
    fehler: ["Einen Nachweis freigeben, solange eine Pflichtangabe offen ist."],
  });
}

export function bestaetigungKapitel(profil) {
  return kap(profil, "bestaetigung", {
    modul: "Durchführung", ic: "☑️", minuten: 3,
    titel: "Durchführung und Bestätigung",
    wozu: "Nach dem Tag zählt, was wirklich lief. Hier siehst du, welche Schicht durchgeführt wurde, welche bestätigt ist und wo sich Angaben widersprechen.",
    schritte: [
      { id: "schichten", anker: "df.schichten", geste: "lesen",
        satz: "Die Schichten des Zeitraums stehen untereinander, mit ihrem Stand." },
      { id: "durchgefuehrt", anker: "df.durchgefuehrt", geste: "lesen",
        satz: "Durchgeführt heißt: sie lief. Das sagt noch nichts über die Stunden." },
      { id: "nicht", anker: "df.nicht-durchgefuehrt", geste: "lesen",
        satz: "Nicht durchgeführt trägt einen Grund. Ohne Grund bleibt die Schicht offen." },
      { id: "widersprueche", anker: "df.widersprueche", geste: "lesen",
        satz: "Ein Widerspruch ist eine Stelle, an der zwei Angaben nicht zusammenpassen." },
      { id: "checkliste", anker: "checkliste.offen", geste: "lesen",
        satz: "Die offene Checkliste sagt, was zur Schicht noch fehlt." },
      { id: "zuruecknehmen", anker: "df.zuruecknehmen", geste: "lesen",
        satz: "Eine Bestätigung lässt sich zurücknehmen; der Vorgang bleibt im Verlauf." },
    ],
    merke: [
      "Geplant, durchgeführt, bestätigt sind drei Zustände. Nur der letzte zählt für die Abrechnung.",
      "Eine Schicht ohne Rückmeldung ist offen, nicht erledigt.",
    ],
    fehler: ["Alles auf einmal bestätigen, ohne die Widersprüche zu lesen."],
  });
}

export function materialKapitel(profil) {
  return kap(profil, "material", {
    modul: "Material", ic: "📦", minuten: 3,
    titel: "Material: Bestand, Ausgabe, Rückgabe",
    wozu: "Material gehört dem Haus und steht bei Menschen und Baustellen. Hier siehst du, was wo ist, was fehlt und was nicht zurückkam.",
    schritte: [
      { id: "bestand", anker: "mat-volet-bestand", geste: "lesen",
        satz: "Der Bestand ist das, was das Lager führt." },
      { id: "ausgabe", anker: "mat-volet-ausgabe-rueckgabe", geste: "lesen",
        satz: "Ausgabe und Rückgabe stehen nebeneinander: offen bleibt, was nicht zurückkam." },
      { id: "engpass", anker: "mat.engpass.liste", geste: "lesen",
        satz: "Ein Engpass ist ein Bedarf ohne Deckung, mit Datum und Baustelle." },
      { id: "abgleich", anker: "mat.abgleich", geste: "lesen",
        satz: "Der Abgleich führt verschiedene Schreibweisen desselben Artikels zusammen." },
      { id: "unbekannt", anker: "mat.abgleich.ohne-artikel", geste: "lesen",
        satz: "Was zu keinem Artikel passt, wird gezeigt, nicht verworfen." },
      { id: "verfolgung", anker: "material-je-baustelle", geste: "lesen",
        satz: "Je Baustelle steht, was dort liegt. So lässt sich ein Stück verfolgen." },
    ],
    merke: [
      "Ausgegeben ist nicht verbraucht. Verbrauch wird eigens gebucht.",
      "Ein Storno hebt eine Buchung auf und bleibt als Storno sichtbar.",
    ],
    fehler: ["Fehlendes Material als Verbrauch buchen, statt es als offen zu führen."],
  });
}

export function fuhrparkKapitel(profil) {
  return kap(profil, "fuhrpark", {
    modul: "Fuhrpark", ic: "🚐", minuten: 3,
    titel: "Fuhrpark: Fahrzeuge, Protokolle, Fristen",
    wozu: "Der Fuhrpark führt die Fahrzeuge des Hauses: wer fährt was, in welchem Zustand, und welche Frist läuft als Nächstes ab.",
    schritte: [
      { id: "fahrzeuge", anker: "fp.fahrzeuge", geste: "lesen",
        satz: "Die Liste nennt jedes Fahrzeug mit Halter und Stand." },
      { id: "uebergabe", anker: "fp.uebergabe", geste: "lesen",
        satz: "Eine Übergabe hält fest, in welchem Zustand ein Fahrzeug weitergegeben wird." },
      { id: "protokolle", anker: "fp.protokolle", geste: "lesen",
        satz: "Die Protokolle sind die Belege dazu, mit Unterschrift." },
      { id: "tuev", anker: "fp.tuev-faellig", geste: "lesen",
        satz: "Fällige Fristen stehen oben. Eine unbekannte Frist wird genannt, nicht geschätzt." },
      { id: "anfragen", anker: "fp.anfragen", geste: "lesen",
        satz: "Anfragen von der Baustelle, etwa eine Panne, laufen hier ein." },
      { id: "effizienz", anker: "fp.effizienz-luecken", geste: "lesen",
        satz: "Lücken in der Auswertung werden benannt, damit keine Zahl mehr verspricht, als sie weiß." },
    ],
    merke: [
      "Ein Fahrzeug ohne gültiges Protokoll gilt als nicht übergeben.",
      "Ein abgelaufener Führerschein sperrt die Planung, er warnt nicht nur.",
    ],
    fehler: ["Eine Panne telefonisch regeln, ohne sie als Ereignis einzutragen."],
  });
}

export function kraftstoffKapitel(profil) {
  return kap(profil, "kraftstoff", {
    modul: "Kraftstoff", ic: "⛽", minuten: 3,
    titel: "Kraftstoff: Anfrage, Beleg, Saldo",
    wozu: "Tankgeld wird angefragt, bewilligt, mit einem Beleg abgerechnet und am Saldo der Person sichtbar.",
    schritte: [
      { id: "anfrage", anker: "kraftstoff.anfrage", geste: "lesen",
        satz: "Eine Anfrage nennt Person, Fahrzeug und Betrag." },
      { id: "ordnung", anker: "kraftstoff.anfragen-ordnung", geste: "lesen",
        satz: "Die Reihenfolge der Anfragen ist festgelegt, damit nichts untergeht." },
      { id: "beleg", anker: "kraftstoff-tankbeleg-pruefen", geste: "lesen",
        satz: "Der Beleg wird geprüft: Datum, Betrag, Fahrzeug." },
      { id: "zuordnung", anker: "kraftstoff-zuordnung-manuell", geste: "lesen",
        satz: "Passt die automatische Zuordnung nicht, wird sie von Hand gesetzt, mit Grund." },
      { id: "belegverlust", anker: "kraftstoff-belegverlust", geste: "lesen",
        satz: "Ein verlorener Beleg ist ein eigener Fall, kein stiller Abzug." },
      { id: "rueckzahlung", anker: "kraftstoff-rueckzahlung-anfordern", geste: "lesen",
        satz: "Was zurückzuzahlen ist, wird angefordert und bleibt offen, bis es erledigt ist." },
    ],
    merke: [
      "Ein Lohnabzug wird vorgeschlagen, nie hier beschlossen: er geht über den Lohn.",
      "Eine zurückgenommene Buchung bleibt mit ihrem Grund sichtbar.",
    ],
    fehler: ["Einen Beleg zuordnen, dessen Datum nicht zur Fahrt passt."],
  });
}

export function unterkunftKapitel(profil) {
  return kap(profil, "unterkunft", {
    modul: "Unterkunft", ic: "🛏️", minuten: 3,
    titel: "Unterkunft: wer ein Bett braucht",
    wozu: "Für jede Woche steht, wer eine Unterkunft braucht, welche Angebote es gibt und was entschieden wurde.",
    schritte: [
      { id: "fall", anker: "unterkunft-entscheidung.fall", geste: "lesen",
        satz: "Ein Fall ist eine Person in einer Woche an einem Ort." },
      { id: "dringlichkeit", anker: "unterkunft-entscheidung.fall.dringlichkeit", geste: "lesen",
        satz: "Die Dringlichkeit kommt aus dem Plan, nicht aus dem Gefühl." },
      { id: "angebot", anker: "unterkunft-entscheidung.fall.angebot.preis", geste: "lesen",
        satz: "Jedes Angebot nennt Preis, Kapazität und Quelle." },
      { id: "geprueft", anker: "unterkunft-entscheidung.fall.angebot.geprueft", geste: "lesen",
        satz: "Geprüft heißt: die automatische Prüfung lief. Sie ersetzt die Entscheidung nicht." },
      { id: "storno", anker: "unterkunft-entscheidung.fall.angebot.storno-bedingungen", geste: "lesen",
        satz: "Die Stornobedingungen stehen vor der Zusage, nicht danach." },
      { id: "bilanz", anker: "unterkunft-entscheidung.bilanz", geste: "lesen",
        satz: "Die Bilanz zeigt, was die Woche an Unterkunft kostet." },
    ],
    merke: [
      "Eine Entscheidung trägt ihren Grund; eine Ablehnung ebenso.",
      "Ein Angebot ohne Preis wird als solches geführt und nicht mit null gerechnet.",
    ],
    fehler: ["Eine Zusage geben, ohne die Stornobedingungen gelesen zu haben."],
  });
}

export function fahrgemeinschaftKapitel(profil) {
  return kap(profil, "fahrgemeinschaft", {
    modul: "Fahrgemeinschaft", ic: "🚗", minuten: 2,
    titel: "Fahrgemeinschaft: die Abfahrten von morgen",
    wozu: "Wer fährt mit wem, in welchem Auto, ab wo. Die App schlägt vor; entschieden wird hier.",
    schritte: [
      { id: "vorschlaege", anker: "fg.reiter-vorschlaege", geste: "lesen",
        satz: "Die Vorschläge kommen aus Plan und Adressen. Sie sind ein Angebot." },
      { id: "fahrten", anker: "fg.reiter-fahrten", geste: "lesen",
        satz: "Die Fahrten sind das, was entschieden ist." },
      { id: "besetzung", anker: "fg.entschieden.besetzung", geste: "lesen",
        satz: "Die Besetzung sagt, wer im Auto sitzt und wer fährt." },
      { id: "nicht-dabei", anker: "fg.entschieden.nicht-dabei", geste: "lesen",
        satz: "Wer nicht dabei ist, wird genannt, damit niemand vergessen wird." },
      { id: "probleme", anker: "fg.reiter-probleme", geste: "lesen",
        satz: "Probleme sind offene Fälle: kein Platz, kein Fahrer, keine Adresse." },
      { id: "nicht-optimiert", anker: "fg.reiter-nichtoptimiert", geste: "lesen",
        satz: "Nicht optimierte Fahrten werden gezeigt, statt still gelassen." },
    ],
    merke: ["Ein Vorschlag wird erst durch die Bestätigung zur Fahrt."],
    fehler: ["Einen Vorschlag für entschieden halten, weil er gut aussieht."],
  });
}

export function lohnKapitel(profil) {
  return kap(profil, "lohn", {
    modul: "Lohn", ic: "🧮", minuten: 3,
    titel: "Lohn: Stunden, Abzüge, Monatsabschluss",
    wozu: "Der Lohnbereich führt die erfassten Zeiten, die Zuschläge und die Abzüge eines Monats bis zum Abschluss.",
    schritte: [
      { id: "zustand", anker: "lohn-abschluss-zustand-offen", geste: "lesen",
        satz: "Ein offener Monat lässt sich noch ändern. Der Zustand steht oben." },
      { id: "zeit", anker: "ze-abr-blick", geste: "lesen",
        satz: "Der Blick auf die Abrechnung zeigt die Zeiten, aus denen gerechnet wird." },
      { id: "abweichung", anker: "ze-abr-abweichung", geste: "lesen",
        satz: "Eine Abweichung zwischen Plan und Erfassung wird gezeigt, nicht geglättet." },
      { id: "kondition", anker: "kondition.gueltig-ab", geste: "lesen",
        satz: "Eine Kondition gilt ab einem Datum. Rückwirkend ändert sie nichts von selbst." },
      { id: "schliessen", anker: "lohn-abschluss-schliessen", geste: "lesen",
        satz: "Der Abschluss schließt den Monat. Danach ist er fest." },
      { id: "oeffnen", anker: "lohn-abschluss-oeffnen-grund", geste: "lesen",
        satz: "Ein geschlossener Monat lässt sich nur mit Grund wieder öffnen, und das steht im Verlauf." },
    ],
    merke: [
      "Eine Korrektur am Lohn geht durch die App, nie an ihr vorbei.",
      "Ein geschlossener Monat ändert sich nicht still: jede Wiedereröffnung trägt Grund und Urheber.",
    ],
    fehler: ["Einen Monat schließen, solange Abweichungen offen sind."],
  });
}

export function personalakteKapitel(profil) {
  return kap(profil, "personalakte", {
    modul: "Personalakte", ic: "📁", minuten: 3,
    titel: "Die Personalakte führen",
    wozu: "In der Akte liegt, was eine Person zum Arbeiten braucht: Nachweise, Schulungen, Ausrüstung, Fristen.",
    schritte: [
      { id: "identitaet", anker: "akte.identitaet", geste: "lesen",
        satz: "Der Kopf der Akte nennt die Person und ihren Stand." },
      { id: "dokumente", anker: "akte.dokumente", geste: "lesen",
        satz: "Die Dokumente stehen nach Art geordnet, mit ihrem Ablauf." },
      { id: "pruefen", anker: "verwaltung-dokument-pruefen", geste: "lesen",
        satz: "Ein eingereichtes Dokument wird geprüft, bevor es gilt." },
      { id: "radare", anker: "verwaltung-radare-dokumente", geste: "lesen",
        satz: "Die Radare melden, was abläuft, bevor es abgelaufen ist." },
      { id: "schulung", anker: "verwaltung-schulung-anlegen", geste: "lesen",
        satz: "Eine Schulung wird mit Datum und Gültigkeit geführt." },
      { id: "fehler", anker: "akte.fehler", geste: "lesen",
        satz: "Was in der Akte fehlt oder widersprüchlich ist, steht benannt da." },
    ],
    merke: [
      "Ein abgelaufener Nachweis sperrt nur, wenn die Sperre dafür eingeschaltet ist. Sonst ist er eine Erinnerung.",
      "Ein Dokument wird nicht gelöscht, sondern entfernt und im Verlauf vermerkt.",
    ],
    fehler: ["Ein Dokument annehmen, dessen Ablauf schon vorbei ist."],
  });
}

export const BETRIEB_KAPITEL = Object.freeze([
  lnKapitel, bestaetigungKapitel, materialKapitel, fuhrparkKapitel, kraftstoffKapitel,
  unterkunftKapitel, fahrgemeinschaftKapitel, lohnKapitel, personalakteKapitel,
]);
