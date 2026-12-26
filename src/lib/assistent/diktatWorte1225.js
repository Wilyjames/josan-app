// DAS DIKTAT TRENNT WÖRTER (SMART-1, 26.12.2026) — « auf gabe », « tages bericht », « ver schieb », « täg lich » : die Spracherkennung setzt Lücken, wo keine sind.
// Hier wachsen die Stücke wieder zusammen, einmal, vor jedem Leser. Nur kleine, klare Wörter der Firma ; was auch getrennt einen Sinn hat (« ein Satz », « am Ende », « mit Fahrer ») bleibt getrennt. PUR.
const GANZ = new Set(`abbestellen abbrechen abfahrt abfahrtszeit abfragen abgedeckt abgehakt abgelaufen abgelaufenen abgelehnt abgelesen abgerechnet abgerechnete abgerechneten abgesagt abgeschlossen abgeschlossenen abgleich abgleichen abhaken
ablaufdatum ablegen ablehnen ablehnung ablehnungsgrund abläuft abmahnung abnehmen abnicken abrechnen abrechnung absage absagen abschicken abschließen abschluss absender absperrbake absperrbaken absperrgitter
absperrgittern absperrung abteilung abweichung abweisen abziehen adblue anderes anderthalb anerkennen anfahrt anfordern anfrage anfragen angaben angebotsprüfung angelegt angenommen angetreten anhalten anhang anhängen
anhängerkupplung anlegen anmahnen anmelden annehmen anrufen anschrift ansprechpartner anstoß anstoßen antrag anwesend anwesenheit anzeigen arbeitsbescheinigung arbeitserlaubnis arbeitsunfähig arbeitszeit arbeitszeiten
arbeitszeitkonto archiv artikel arzttermin auditprobe aufenthalt aufenthaltstitel auffällig auffälligkeit auffüllen aufgabe aufgaben aufgabenliste aufgebraucht aufgehört aufgelöst aufgestellt aufheben aufhören auflösen
aufmachen aufnehmen aufrechnung aufschreiben aufsetzen auftrag auftraggeber aufträge aufwand ausbezahlen ausführen ausfüllen ausgabe ausgeben ausgebucht ausgefallen ausgegeben ausgelaufen ausgezogen ausgleichen ausmachen
ausnahme ausplanen ausrechnen ausschalten austragen ausweis ausweise auszahlen auszug autobahn automatik backup baustelle baustellen baustellenbericht bauzaun bearbeitungsstand beenden beendet befund beglichen begonnen
behalten behoben beispiel bekommen bekommt belegt belegverlust benutzerkonto bereinigen bereitlegen bericht berichtigen besatzung bescheid beschreibung beschwert besetzen bestand bestell bestellen bestellnummer bestätige
bestätigen bestätigt bestätigung betten bettenzahl beurteilbar bewerten bewertung bewilligen bewohner bezahlt blockieren brandschutz buchhaltung bußgeld bürokondition bürostunden bürozeit checkliste datenschutz
datenschutzhinweis datensicherung dauerauftrag dauerhaft dauermeldung defekt dezember dienstag dienstplan dokument dokumentation dokumenttyp donnerstag doppelte dupliziere duplizieren durchführen durchgeführt
durchgeführte durchrechnen einbehalt einbehaltung einbuchen einfordern eingegangen eingestellt eingeteilt eingetragen eingetragene eingetroffen einladen einladung einplanbar einplanen einsatzleiter einsatzleitung
einsatzplan einschalten einsetzen einspielen einstellen einstufen einteilen eintrag eintragen enddatum entferne entfernen entfernte entkoppeln entscheiden entscheidung entscheidungen entscheidungsfall entscheidungsliste
entschieden entsperren entwurf entziehen erfasse erfassen ergebnis erinnere erinnern erinnerung erklärung erledigt erledigtes ersatz ersatzschlüssel erschienen ersetze erstellen erstmal erteilen eröffne essensgeld export
fahrerwechsel fahrgemeinschaft fahrgemeinschaften fahrzeug fahrzeuganfrage fahrzeuge fahrzeugkosten falsches fassung fehlenden fehlgeld fehlstunden feierabend feierabends feiertag feiertags festhalten folgende fortbildung
freigabe freigeben freigegeben freischalten freitag freiwillig frühschicht frühstück fuhrpark funkgerät funktion fälligkeit führerschein führerscheinkontrolle gearbeitet gebrochen gefahren gegeneinander gegenüber geklärt
geldeingang gelesen geliefert gelöschte gelöschten genehmigen genehmigt genehmigung genommen geplanten gerichtet gerissen gesamte geschlossen geschlossenen gesehen gesperrt gestreut gestrichene gesund getankt gewartet
gewechselt gezählt geändert gleisnummer gleissperrung guthaben gültigkeit güterbahnhof handlampe handlampen hauptbahnhof hauptuntersuchung hinfällig hinweis hochladen import informiere informieren intelligenz irgendein
irrtum jahresende jemand kabeltrommel kalendertermin kalenderwoche kastenwagen kennwort kennzeichen kilometer kilometerstand kleidergröße kleinwagen klärung kmstand komplett kontrollbogen kontrollieren kontrolliert
kopiere kopieren korrigieren korrigiert krankgemeldet krankmeldung krankschein kritisch kundentermin kurzarbeit kurzfristig lageplan laufzeit leiharbeiter leistungsnachweis leistungsnachweise leistungsnachweisen
leistungszeitraum lektion lesbar letzte lexoffice lieferschein lieferung lohnabrechnung lohnabzug lohnbuchhaltung lohnfreigabe lohnregel lohnzettel losfahren losgeht löschen machbarkeit markier markieren maßnahme
maßnahmen melden meldung mietmaterial mietvertrag migräne minusstunden mitarbeiter mitfahr mitfahrgelegenheit mitfahrt mitgenommen mitteilen mittwoch modell monatlich monatsabschluss monatsbericht monatsende montag
nachbar nachbesserung nachbestellen nachbestellung nachfassen nachfordern nachfrage nachfragen nachgezogen nachhaken nachname nachricht nachrichten nachsehen nachtarbeit nachtdienst nachtrag nachtragen nachtschicht
nachtstunden nachweis nachweise nachweisen nachweispaket neujahr niedrig nochmal notenregel notenregeln notenvorschlag notfall notfallkontakt notier november nächtliche oktober papierkorb parkplatz passwort pension
personalliste personalnummer pflichtnachweis pflichtunterweisungen planungsfall plusstunden postleitzahl probelauf probezeit problem projekt projektleiter projektmanager protokoll präsenz punktabzug rausgeben rausgegangen
rausnehmen rausschicken regelmäßig regelmäßige regenhose regenjacke reifenwechsel reparatur resturlaub richtigstellen rottenwarngerät rottenwarngeräte rottenwarngeräten rückfrage rückgabe rückgängig rücklicht rückmeldung
rückwirkend rückzahlung samstag schadensmeldung schichttausch schlafplätze schlechtwetter schließen schlüssel schuldfrage schutzausrüstung schutzbrille sicher sicherheitsschuhe signalhorn simulation sofortmaßnahme
sollstunden sonderfall sonntag sonntagsarbeit speicher sperrpause standard startdatum stattgefunden steinschlag stellungnahme storniere stornieren stornierung strafzettel stundensatz stundenzahl stundenzettel tagesbericht helmpflicht
tagesberichts tageszeit tagschicht tankanfrage tankbeleg tankbelege tankbelegen tankgeld tankkarte tankquittung tankung tankungen tauglichkeit tauschen teilweise teilzeit telefonnummer termin treffpunkt täglich uhrzeit
umbauen umbuchen umgefahren umgesetzt umhängen umlagern umlegen umschreiben umsetzen umstellen umwandeln umziehen unauffälligen unbestätigten unfall unfälle ungefähr ungeplant unklar unterbesetzt unterkunft unterlagen
unterschreiben unterschrieben unterschriebenen unterschrift untersuchung unterwegs unterweisung unverschuldet unvollständig unvollständige urlaub urlaubs urlaubsanspruch urlaubsantrag urlaubsgenehmigung urlaubskonto
urlaubsverfall urlaubsänderung verbrauch verbrauchsmaterial verbraucht verbuchen verfall verfehlt verfügbar verfügbarkeit vergessen verknüpfen verlangen verlauf verlaufseintrag verleg verlegen verlust verlustmeldung
verlängere verlängern verlängert vermerken vermieter verrechnen verschicke verschicken verschieb verschieben verschiebt verschuldet versenden versendet versetze versicherung versus verteilen vertrag vertreten vertretung
verwaltung verwerfen verwirf vollständig vollzeit vollzählig vorarbeiter vorarbeitern vorbereiten vorbereitung vorfall vorgabe vorgang vorgeschlagenen vorlage vorlegen vorrang vorschlag vorschlagen vorschläge vorschuss
vorschussantrag vortragen wareneingang warmwasser warnleuchte warnleuchten warnweste warnwesten waschmaschine weiterführen weitergeben weiterhin werkstatt
werkstatttermin werkstudent widerrufen wiederherstellen winterkleidung winterreifen wirksam wirksamkeit wochenbericht wochenberichts wochenende wochenplan wochenstunden wochenziel
wöchentlich wöchentliche wöchentlichen wörterbuch zahlungseingang zahlungsziel zeitkonto zeitraum zeugnis zugang zugeordnet zugeordnete zugesagt zugestellt zuletzt zuordnen zuordnung zurück zurückbuchen zurückgeben
zurückgegeben zurückgezahlt zurückgezogen zurückholen zurücknehmen zurückrufen zurücksetzen zurückstellen zurückzahlen zurückziehen zusage zusammen zusammenfassen zuschläge zustimmen zusätzliche zuteilen zuweisen
zuweisung zwiling zwischenstopp zwölften änderung öffnen ölwechsel überfällig überfällige überfälligen übergabe übergang übergeben übermorgen übernachtung übernahme übernehmen übernimm übernimmt übersetze übersetzen
übersetzung überstunden übertrag übertragen überweisung überwiesen`.split(/\s+/u));
/** Diese Vorsilben gibt es allein nicht : sie gehören zum nächsten Wort. */
const VORSILBE = /^(?:ver|ent|zer|ge)$/u, KLEIN = /^\p{Ll}+$/u;
/** `namen` : Personen und Orte der Firma (« test dorf », « muster stadt »). Text in Anführungszeichen bleibt, wie er ist. */
export function zusammengesetzt(satz, namen = []) {
  const s = String(satz || ""); if (!/\p{L}\s+\p{Ll}/u.test(s) || /[„“"»«]/u.test(s)) return s; const deutsch = !/[ığşçăâîțșłńśżźćęą]/iu.test(s) && /(?:^|\s)(?:der|die|das|den|dem|bitte|ist|und|auf|für|von|an|am|mit|ich|in|im|mir|wir|nicht|bis|um|vom|zur|zum)(?=\s|$|[,.])/iu.test(s), teile = s.split(/(\s+)/u); let n = null;
  const name = (w) => { if (!n) n = new Map((namen || []).flatMap((x) => String(x || "").split(/[^\p{L}]+/u)).filter((x) => x.length > 5).map((x) => [x.toLowerCase(), x])); return n.get(w); };
  for (let i = 0; i < teile.length - 2; i += 2) for (const k of [3, 2]) {
    const w = teile.slice(i, i + 2 * k - 1).filter((_, j) => j % 2 === 0); if (w.length < k) continue; const m = /^(\p{L}+)([.,!?:;]*)$/u.exec(w[k - 1]); if (!m || !/^\p{L}+$/u.test(w[0]) || !w.slice(1, -1).every((x) => KLEIN.test(x)) || !KLEIN.test(m[1])) continue;
    const g = [...w.slice(0, -1), m[1]].join(""), l = g.toLowerCase(), nn = name(l); if (!nn && !GANZ.has(l) && !(k === 2 && deutsch && VORSILBE.test(w[0]) && m[1].length > 2)) continue;
    teile.splice(i, 2 * k - 1, (nn || g) + m[2]); break;
  }
  return teile.join("");
}
