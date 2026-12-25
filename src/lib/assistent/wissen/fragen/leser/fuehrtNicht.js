// JOSAN · « Das führt die App nicht » (S1-FRAGEN, 24.12.2026) : koo-f7. Wer nach einer Angabe fragt, für die es kein Feld gibt, bekommt diesen Satz, nie eine Null und nie eine Antwort zu etwas anderem.
// Jede Zeile ist im Code nachgesehen (kein Feld, keine Tabelle). Kommt das Feld dazu, wird die Zeile gelöscht und die Frage bekommt ihren Leser. PUR.
import { satz, txt } from "../werkzeug.js";
import { schalterAn } from "../../../../schalterKarte.js";
import { kontoProfile } from "../../../../lohnKontoProfile.js";

/** 24.12.2026 (lohn:pfaendung_1224) : la Pfändung existe. Où elle se saisit se dit à la Lohnbuchhaltung ; aux autres, seulement qui les voit. */
const pfaendungSatz = (x) => (schalterAn("lohn:pfaendung_1224") !== true ? null : kontoProfile(x.drole).includes("lohn")
  ? satz("Pfändungen stehen im Lohn unter „Abzüge“.", [], { grenze: "Dort trägst du den Betrag vom Steuerbüro ein und siehst, was noch offen ist." })
  : satz("Pfändungen sieht nur die Lohnbuchhaltung.", [], { grenze: "Dazu sage ich hier nichts." }));

/** Schlüssel → [der Satz, was es stattdessen gibt]. */
export const FUEHRT_NICHT = Object.freeze({
  pfaendung: ["Pfändungen einer Person führt die App nicht.", "In den Lohn-Einstellungen steht nur die Pfändungsfreigrenze."],
  bank: ["Bankverbindungen führt die App nicht.", "Sie stehen beim Steuerbüro oder bei der Bank."],
  abgabe: ["Einen Abgabetermin für den Lohn führt die App nicht.", "Was noch fehlt, sage ich dir. Frag mich: „Was blockiert den Abschluss des Monats?“"],
  lohnlauf: ["Einen festen Termin für den Lohnlauf oder für den Abschluss führt die App nicht.", "Ab wann ein Monat geschlossen werden kann und was noch fehlt, sage ich dir. Frag mich: „Was blockiert den Abschluss des Monats?“"],
  mindestlohn: ["Den gesetzlichen Mindestlohn führt die App nicht.", "Der Lohn rechnet mit dem Stundensatz, der je Person und Funktion unter „Stundenlöhne“ eingetragen ist. Welche Schichten keinen Satz haben, sage ich dir."],
  fahrgeld: ["Fahrgeld führt die App nicht, auch keine Tage dafür.", "Wer bei wem mitgefahren ist, steht in der Fahrgemeinschaft. Tage mit Verpflegungspauschale sage ich dir."],
  einmalzahlung: ["Einmalzahlungen wie Weihnachtsgeld führt die App nicht.", "Der Lohn rechnet Stunden, Zuschläge und Abzüge. Eine Einmalzahlung meldest du dem Steuerbüro."],
  aufstockung: ["Aufstockung: Kommt jemand an einem Arbeitstag auf weniger als die eingestellte Mindestzeit, in der Regel 8 Stunden, zahlt der Lohn den Tag bis dahin auf.", "Der Betrag steht im Lohn-Monat in der Spalte „Aufstockung 8 h“ und zählt zum Brutto."],
  urlaubsgeld: ["Ein eigenes Urlaubsgeld führt die App nicht.", "Bezahlter Urlaub steht im Lohn-Monat als bezahlte Abwesenheit und zählt zum Brutto. Den Resturlaub einer Person sage ich dir."],
  abrechnunggelesen: ["Ob jemand seine Lohnabrechnung gelesen hat, führt die App nicht.", "Welche Abrechnung abgelegt ist und welche fehlt, sage ich dir. Frag mich: „Welche Abrechnung fehlt?“"],
  brutto: ["Brutto ist Grundlohn, Zuschläge, bezahlte Abwesenheit und Aufstockung zusammen. Die Auszahlung ist das Brutto ohne die Lohnabzüge, zum Beispiel Vorschuss, Kraftstoff oder Schäden.", "Beides steht vor Steuern und Sozialabgaben. Die rechnet das Steuerbüro, nicht die App."],
  lohnpause: ["Der Lohn zählt die Stunden ohne Pause.", "Sind Ist-Zeiten eingetragen, zählt die Zeit von dort, ohne die eingetragene Pause. Sonst zählt die Schicht aus dem Wochenplan, ohne Pause. Die Pause jedes Tages steht im Stundennachweis."],
  satzgeaendert: ["Eine Liste der geänderten Stundensätze lese ich noch nicht vor.", "Jeder Stundensatz steht mit seinem Datum „gültig ab“ unter „Stundenlöhne“. Dort siehst du auch, was vorher galt. Wo ein Stundensatz fehlt, sage ich dir."],
  satzfunktion: ["Was eine Funktion verdient, steht als Stundensatz je Funktion unter „Stundenlöhne“.", "Den Stundensatz einer Person sage ich dir, wenn du diesen Bildschirm hast. Frag mich: „Wie hoch ist der Stundensatz von …?“"],
  ladung: ["Was ein Auto an Material mitnimmt, führt die App nicht.", "Wer mit welchem Auto fährt, sage ich dir. Welches Material auf einer Baustelle ist, steht in der Materialverfolgung."],
  baujahr: ["Baujahr und Erstzulassung führt die App nicht.", "Das älteste Fahrzeug kann ich deshalb nicht nennen. Die Kilometer kenne ich aus den Übergabe-Protokollen."],
  oel: ["Einen Termin für den Ölwechsel führt die App nicht.", "Termine in der Werkstatt stehen als Wartung mit Datum im Fuhrpark."],
  reifen: ["Den Zustand der Reifen führt die App nicht.", "Ein Reifenwechsel steht als Wartung mit Datum im Fuhrpark."],
  leasing: ["Das Ende eines Leasingvertrags führt die App nicht.", "Im Fuhrpark stehen nur die gebuchten Leasingkosten."],
  mietwagen: ["Ob ein Fahrzeug gemietet ist und wann es zurück muss, führt die App nicht.", "Im Fuhrpark gibt es dafür kein Feld. Gebuchte Leasingkosten stehen bei den Kosten."],
  bestellt: ["Bestellungen für Material führt die App nicht.", "Was unter dem Mindestbestand liegt, sage ich dir. Frag mich: „Was muss ich nachbestellen?“"],
  geraetepruefung: ["Termine für die Prüfung von Geräten führt die App nicht.", "Was als defekt gebucht ist, sage ich dir. Frag mich: „Was ist kaputt?“"],
  lieferung: ["Einen Liefertermin für Material führt die App nicht.", "Was unter dem Mindestbestand liegt, sage ich dir. Frag mich: „Was muss ich nachbestellen?“"],
  ohneanfrage: ["Wer ohne Anfrage tankt, sieht die App nicht.", "Sie kennt nur Tankanfragen und die Belege dazu."],
  tankkarte: ["Eine Liste der Tankkarten führt die App nicht.", "Ob eine Tankkarte im Auto lag, steht im Übergabe-Protokoll des Fahrzeugs."],
  lnstunden: ["Ob die Stunden auf einem Leistungsnachweis stimmen, prüfe ich nicht.", "Das prüfst du beim Öffnen des Nachweises im LN-Management. Geleistete gegen geplante Stunden stehen in der Zeiterfassung."],
  projektleiter: ["Einen Verantwortlichen je Projekt führt die App nicht.", "Im Projekt steht nur, wer es angelegt hat. Wer auf dem Projekt arbeitet, sage ich dir. Frag mich: „Wer ist auf dem Projekt eingeplant?“"],
  kundenpost: ["Nachrichten von Kunden lese ich nicht.", "Der Chat der App ist nur für die Leute im Betrieb. Reklamationen und offene Nachträge kann ich dir sagen."],
  auditdatum: ["Wann das letzte Audit war, führt die App nicht.", "Was bei einem Audit aufgefallen ist, steht als Abweichung im Register. Frag mich: „Was hat der Prüfer bemängelt?“"],
  stundenkosten: ["Was eine Stunde kostet, sage ich nicht.", "Sätze je Stunde nenne ich nie. Kosten und Marge einer Baustelle sage ich dir, wenn du sie sehen darfst."],
  kundenpreis: ["Preise je Funktion sage ich nicht.", "Sätze je Stunde nenne ich nie. Sie stehen im Projekt und im Katalog des Kunden."],
  umsatzperson: ["Umsatz je Mitarbeiter rechnet die App nicht.", "Umsatz gibt es je Baustelle und je Kunde. Frag mich: „Welcher Kunde bringt am meisten Umsatz?“"],
  probezeit: ["Das Ende einer Probezeit führt die App nicht.", "Ich kenne den Tag des Eintritts. Frag mich: „Wer ist neu bei uns?“"],
  vertretung: ["Eine Vertretung für die Zeit einer Abwesenheit führt die App nicht.", "Ersatz für eine Schicht suche ich dir. Frag mich zum Beispiel: „Wer kann morgen für Max Muster einspringen?“"],
  krankgrund: ["Warum jemand krank ist, sage ich nicht.", "Der Grund einer Krankmeldung gehört nur der Person. Frag mich „Wer fehlt heute?“, dann nenne ich dir die Tage ohne den Grund."],
  krankheit: ["Wie oft eine Person krank war, sage ich nicht.", "Wann jemand fehlt, kann ich dir sagen, ohne den Grund. Die Krankmeldungen stehen unter Abwesenheiten, für alle, die sie dort lesen dürfen."],
  nationalitaet: ["Die Nationalität führt die App nicht.", "In den Stammdaten gibt es dafür kein Feld. Welche Nachweise eingetragen sind, sage ich dir."],
  groessen: ["Schuh- und Kleidergrößen einer Person führt die App nicht.", "Was jemand an Schutzausrüstung bekommen hat, sage ich dir. Frag mich zum Beispiel: „Was hat Max Muster an Schutzausrüstung bekommen?“"],
  unterweisungschrift: ["Ob jemand die Unterweisung des Jahres unterschrieben hat, führe ich nicht als Liste.", "Welche Unterweisung abgelaufen ist, sage ich dir. Frag mich: „Wer braucht eine neue Unterweisung?“"],
  sprachen: ["Welche Sprachen jemand spricht, führt die App nicht.", "Dafür gibt es in den Stammdaten kein Feld."],
  bewertung: ["Menschen bewerte ich nicht.", "Wer wie viele Stunden arbeitet, kann ich dir sagen. Ein Urteil über eine Person gibt Wily nicht ab."],
  sicherung: ["Wann die letzte Sicherung war, lese ich nicht.", "Sicherungen legst du auf der Seite Speicher an und siehst sie dort."],
  schalter: ["Welche Schalter an sind, sage ich hier nicht.", "Schalter ändert nur die Technik. Ob das System gesund ist, sage ich dir. Frag mich: „Gibt es Fehler im System?“"],
  version: ["Welche Version auf einem Gerät läuft, führt die App nicht.", "Nach einer neuen Version hilft es, die App einmal ganz zu schließen und neu zu öffnen."],
  passwort: ["Wer sein Passwort vergessen hat, sieht die App nicht.", "In den Stammdaten kannst du beim Konto der Person „Passwort zurücksetzen“ wählen."],
  mails: ["Eine Liste der E-Mails, die nicht rausgegangen sind, führt die App nicht.", "Beim Einladen und beim Passwort zeigt die App den Fehler sofort an."],
  kilometer: ["Alle gefahrenen Kilometer zählt die App nicht zusammen.", "Kilometerstände stehen in den Übergabe-Protokollen der Fahrzeuge, gesparte Kilometer in der Fahrgemeinschaft."],
  bringer: ["Wer das Material mitbringt, führt die App nicht.", "Welches Material zur Schicht gehört, steht im Wochenplan am Tag der Baustelle."],
  autoschluessel: ["Wo ein Autoschlüssel liegt, führt die App nicht.", "Wer das Fahrzeug hat, sage ich dir. Frag mich: „Wer hat welches Auto?“"],
  schichtkosten: ["Was eine einzelne Schicht oder Stunde kostet, sage ich nicht.", "Sätze je Stunde nenne ich nie. Kosten und Marge gibt es je Baustelle, wenn du sie sehen darfst."],
  ausstattung: ["Küche, Internet oder Parkplatz einer Unterkunft führt die App nicht.", "Ich kenne Plätze, Adresse, Entfernung, Preis und Vertrag."],
  zimmer: ["Wer mit wem ein Zimmer teilt, führt die App nicht.", "Eingetragen ist das Haus. Frag mich: „Wer wohnt in den Unterkünften?“"],
  entfernung: ["Eine Entfernung zur Baustelle rechne ich hier nicht aus.", "Die Karte und die Wege zeigt die Seite Fahrgemeinschaft."],
  fahrtkosten: ["Was die Fahrten kosten, führt die App nicht je Fahrt.", "Gesparte Kilometer und Tankbelege kenne ich."],
  lnpruefer: ["Wer einen Leistungsnachweis geprüft hat, sage ich hier nicht.", "Den Stand sage ich dir. Wer etwas geändert hat, steht im Verlauf."],
  lndauer: ["Wie lange es bis zur Unterschrift dauert, misst die App nicht.", "Frag mich: „Welche Leistungsnachweise sind nicht unterschrieben?“"],
  kontrolle: ["Eine Liste der Kontrollen führt die App nicht.", "Was aufgefallen ist, steht als Abweichung im Register. Frag mich: „Was hat der Prüfer bemängelt?“"],
  prozessstand: ["Wann ein Prozess veraltet ist, führt die App nicht.", "Die Unterlagen findest du im Bereich Qualität."],
  meilenstein: ["Baufortschritt und Meilensteine führt die App nicht als Zahl.", "Beginn, Ende, Stunden im Soll und im Plan sage ich dir. Frag mich: „Welche Projekte laufen gerade?“"],
  automatik: ["Eine Liste dafür lese ich nicht.", "Jede Änderung steht im Verlauf. Frag mich: „Was wurde heute geändert?“"],
  glocke: ["Eine Liste der verschickten Benachrichtigungen lese ich nicht.", "Wer eine Schicht noch nicht bestätigt hat, sage ich dir."],
  maillauf: ["Eine Liste der verschickten E-Mails führt die App nicht.", "Verschickte Leistungsnachweise sage ich dir."],
  vertragma: ["Deinen Vertrag kann ich dir hier nicht zeigen.", "Frag im Büro danach. Deine Lohnabrechnungen findest du in deinem Bereich."],
  pausenabzug: ["Ja, bei einer langen Schicht geht die Pause von deiner Arbeitszeit ab.", "Wie viel an einem Tag abgeht, steht auf deinem Blatt „Stunden“. Stimmt etwas nicht, sag es dem Büro."],
  krankzahl: ["Wie viele Tage du krank warst, zähle ich nicht zusammen.", "Deine Krankmeldungen findest du im Bereich Team unter „Anträge & Belege“."],
  attestfrist: ["Schick die Bescheinigung vom Arzt, sobald du sie hast.", "Ein Foto reicht: im Bereich Team unter „Anträge & Belege“, dann „Krankmeldung“. Bis wann sie da sein muss, sagt dir das Büro."],
  pause: ["Eine feste Uhrzeit für die Pause steht nicht im Plan.", "Beginn und Ende deiner Schicht sage ich dir. Die Pause regelt der Sakra auf der Baustelle."],
  abfahrt: ["Wann jemand wirklich losgefahren ist, führt die App nicht.", "Die geplante Abfahrt jeder Fahrt sage ich dir. Wer sich vor Ort gemeldet hat, auch."],
  frueher: ["Ob du früher gehen kannst, entscheidet die Einsatzleitung.", "Schreib ihr im Chat. Wann deine Schicht endet, sage ich dir."],
  wetter: ["Das Wetter lese ich nicht.", "Schau in deine Wetter-App. Baustelle und Uhrzeit sage ich dir."],
  mahnung: ["Mahnungen führt die App nicht.", "Welche Rechnung überfällig ist und seit wann, sage ich dir. Frag mich: „Welche Rechnungen sind überfällig?“"],
  azk: ["Den Stand eines Stundenkontos lese ich hier nicht vor.", "Er steht im Stundennachweis der Person, in der Zeile „AZK“, unter Lohn-Monat. Geplante Stunden und Stunden über 8 am Tag sage ich dir."],
  zuschlagsatz: ["Den Prozentsatz eines Zuschlags lese ich hier nicht vor.", "Die Sätze stehen in den Lohn-Einstellungen. Wie viel Zuschlag im Monat angefallen ist, sage ich dir."],
  zulage: ["Zulagen und Fahrgeld je Person führt die App nicht als eigenes Feld.", "Ein höherer Satz je Funktion steht unter „Stundenlöhne“. Verpflegung und Zuschläge stehen im Lohn-Monat."],
  lohnfortzahlung: ["Ab wann die Krankenkasse zahlt, rechnet die App nicht.", "In der Regel zahlt der Betrieb sechs Wochen. Wie lange jemand krank gemeldet ist, sage ich dir."],
  kraftstoffart: ["Ob ein Fahrzeug Diesel oder Benzin braucht, führt die App nicht.", "Auch AdBlue und die Mehrwertsteuer sind keine eigenen Felder. Die Kraftstoffart steht im Tankdeckel und im Fahrzeugschein."],
  spritbudget: ["Ein Budget für Kraftstoff führt die App nicht.", "Was dieses Jahr getankt wurde, sage ich dir. Frag mich: „Was haben wir dieses Jahr getankt?“"],
  verbrauchverlauf: ["Wie sich der Verbrauch entwickelt, misst die App nicht.", "Am Fahrzeug steht ein fester Wert in Litern auf 100 km. Beträge je Monat sage ich dir."],
  eigentum: ["Ob ein Fahrzeug gekauft, geleast oder gemietet ist, führt die App nicht.", "Im Fuhrpark stehen nur gebuchte Leasingkosten."],
  bewerbung: ["Bewerbungen führt die App nicht.", "Neue Personen stehen in den Stammdaten, sobald sie angelegt sind."],
  autoausstattung: ["Verbandskasten, Feuerlöscher, Anhängerkupplung und Winterreifen führt die App nicht als Feld.", "Eine Notiz am Fahrzeug hilft. Schäden und Termine in der Werkstatt kenne ich."],
  inventur: ["Eine Inventur führt die App nicht.", "Bestand, Mindestbestand und jede Buchung im Lager sage ich dir."],
  ausschreibung: ["Ausschreibungen mit Abgabefrist führt die App nicht.", "Offene Angebote und neue Projektanfragen sage ich dir."],
  siplaversion: ["Welche Version eines Sicherungsplans gilt, führt die App nicht.", "Die Nummern von Betra und SiPla stehen am Tag der Baustelle im Wochenplan, die Dateien im Datencenter."],
  krankfrist: ["Eine feste Frist steht nicht in der App.", "Üblich ist: spätestens am vierten Krankheitstag muss der Schein im Büro sein, wenn dein Vertrag nichts anderes sagt. Schick das Foto gleich hier in der App."],
  zuschlagma: ["Wie viel du für Nacht, Sonntag oder Feiertag mehr bekommst, zeige ich hier nicht.", "Der Zuschlag steht auf deiner Lohnabrechnung. Frag das Lohnbüro nach dem Satz."],
  pauseabzug: ["Der Lohn zählt deine Stunden ohne Pause.", "Welche Pause an einem Tag eingetragen ist, steht in deinem Stundennachweis. Wenn etwas nicht stimmt, melde es dem Büro."],
  psabestellung: ["Wann eine bestellte Kleidung kommt, führt die App für dich nicht.", "Frag im Büro nach. Was du schon bekommen hast, sage ich dir."],
  maauto: ["Den Stand der Firmenautos sehe ich hier nicht.", "Das weiß der Fuhrpark. Welches Auto du hast, sage ich dir."],
  fremderlohn: ["Was andere verdienen, sage ich nicht.", "Deine eigene Abrechnung findest du in deinem Bereich."],
  nachrichtma: ["Deine Nachrichten vom Büro stehen im Chat.", "Neue Nachrichten zeigt die Glocke oben."],
  naehe: ["Wer in der Nähe einer Person wohnt, sage ich nicht.", "Private Adressen nenne ich nicht. Passende Mitfahrten schlägt die Seite Fahrgemeinschaft vor."],
});
const antwort = (x) => {
  const k = (/#([a-z]+)/.exec(txt(x.f.text)) || /^(?:⇢\S+\s+)?([a-z]+)/.exec(txt(x.f.text)) || [])[1], e = Object.hasOwn(FUEHRT_NICHT, k || "") ? FUEHRT_NICHT[k] : null;
  const pf = k === "pfaendung" ? pfaendungSatz(x) : null; if (pf) return pf;
  return e ? satz(e[0], [], { grenze: e[1] }) : satz("Manches führt die App nicht, zum Beispiel Bankverbindungen oder Pfändungen.", [], { grenze: "Frag nach einer Sache, dann sage ich dir, ob es sie gibt." });
};
export const FUEHRT = {
  "ma-f90": { titel: "Das führt die App nicht", quelle: "Felder der App", braucht: [], leser: antwort },   // dieselbe Antwort auf dem Telefon des Mitarbeiters
  "koo-f7": {
    titel: "Das führt die App nicht", quelle: "Felder der App", ansicht: "assistent", nenntSelbst: true, braucht: [],
    leser: antwort,
  },
};
