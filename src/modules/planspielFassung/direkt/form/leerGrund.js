// WAS EIN LEERER RAUM SAGT (C2-NICHT-GELESEN, 23.12.2026, Auftrag « 65 leere Räume »). Rein.
// Drei Dinge, in dieser Reihenfolge: was hier gerade nicht liegt (die Antwort der App, unverändert, oder WAS) ; das Nächste, wenn die App es kennt
// (« Als Nächstes: … am TT.MM.JJJJ ») ; was hierher kommt und wo es eingetragen wird (KOMMT). « Nicht gelesen » bleibt etwas anderes als « leer » und sagt, was zu tun ist.
import { s } from './worte.js'
const L = (x) => (Array.isArray(x) ? x : [])

const SCHICHT = {
  bedarf: 'Hierher kommt eine Schicht, solange ihre Uhrzeit fehlt. Eintragen im Bildschirm Wochenplan.',
  besetzung: 'Hierher kommt eine Schicht, wenn eine Person fehlt, abwesend oder doppelt eingeteilt ist. Einteilen im Bildschirm Wochenplan.',
  bestaetigung: 'Hierher kommt eine Schicht, solange eine Zusage fehlt. Nachfragen im Bildschirm Offene Bestätigungen.',
  vorbereitung: 'Hierher kommt eine Schicht, wenn Einweisung, Material, Bett oder Fahrt noch zu klären ist.',
  bereit: 'Hierher kommt eine Schicht, sobald vor ihrem Tag nichts mehr fehlt.',
  einsatz: 'Hierher kommt eine Schicht an ihrem Tag, und danach, bis eingetragen ist, dass sie stattgefunden hat. Eintragen im Bildschirm Durchführung.',
  nachweis: 'Hierher kommt eine Schicht nach ihrem Ende, bis ihr Leistungsnachweis angenommen ist. Prüfen im Bildschirm Leistungsnachweise.',
  ablage: 'Hierher kommt eine Schicht, wenn ihr Nachweis angenommen ist oder sie nicht stattfindet.',
}
const BAUSTELLE = Object.fromEntries(Object.entries(SCHICHT).map(([k, t]) => [k, t.replace('eine Schicht', 'eine Baustelle').replace('solange ihre Uhrzeit fehlt', 'solange bei einer Schicht die Uhrzeit fehlt').replace('sobald vor ihrem Tag nichts mehr fehlt', 'sobald für alle ihre Schichten nichts mehr fehlt').replace('an ihrem Tag, und danach', 'an jedem Tag, an dem sie arbeitet, und danach').replace('dass sie stattgefunden hat', 'dass die Schicht stattgefunden hat').replace('nach ihrem Ende, bis ihr Leistungsnachweis', 'nach einer Schicht, bis deren Leistungsnachweis').replace('wenn ihr Nachweis angenommen ist oder sie nicht stattfindet', 'wenn alle ihre Schichten belegt oder abgesagt sind')]))
const PERSON = {
  anmeldung: 'Hierher kommen Anträge und Nachrichten dieser Person.', bedarf: SCHICHT.bedarf, besetzung: 'Hierher kommt eine Schicht, wenn die Person abwesend oder doppelt eingeteilt ist. Ändern im Bildschirm Wochenplan.', bestaetigung: 'Hierher kommt eine Schicht, solange die Person nicht zugesagt hat.',
  vorbereitung: 'Hierher kommen Bett und Fahrt. Eintragen in den Bildschirmen Unterkunft und Fahrgemeinschaft.', bereit: SCHICHT.bereit, einsatz: SCHICHT.einsatz, nachweis: 'Hierher kommen Tagesbericht, Tankbeleg und Leistungsnachweis, bis sie erledigt sind.', ablage: SCHICHT.ablage,
}
const TAGE = 'Der Raum füllt sich von selbst, sobald ein Dokument mit Ablaufdatum so weit ist. Neue Nachweise im Bildschirm Dokumente hinterlegen.'
const KONTO = 'Verglichen werden die Konten der App mit den Personen in den Stammdaten. Bereinigen im Bildschirm Team.'
const NACHTRAG = 'Einreichen im Bildschirm Projekte.', QM = 'Eintragen im Bildschirm Abweichungen.', TANK = 'Bearbeiten im Bildschirm Kraftstoff.'

/** Was hierher kommt, und wo es eingetragen wird: Haus → Raum. */
export const KOMMT = Object.freeze({
  wochenplan: SCHICHT, baustelle: BAUSTELLE, bs: { ...SCHICHT, vorbereitung: 'Hierher kommen Material, Bett und Fahrzeug der Baustelle. Eintragen in den Bildschirmen Material, Unterkunft und Fahrzeuge.', nachweis: 'Hierher kommen Leistungsnachweis und Tagesbericht, bis sie erledigt sind.' }, ma: PERSON,
  einsatzleitung: { bedarf: SCHICHT.bedarf, besetzung: SCHICHT.besetzung, bestaetigung: SCHICHT.bestaetigung, bereitstellung: 'Hierher kommen Fahrzeug, Fahrt, Unterkunft und Material der Woche.', durchfuehrung: SCHICHT.einsatz, nachweis: SCHICHT.nachweis },
  mitarbeiter: {
    abwesend: 'Hierher kommt, wer die ganze Woche genehmigt abwesend ist. Eintragen im Bildschirm Abwesenheiten.', frei: 'Hierher kommt, wer verfügbar ist und noch keine Schicht hat.', besetzung: 'Hierher kommt, wer trotz Abwesenheit oder doppelt eingeteilt ist. Ändern im Bildschirm Wochenplan.',
    bestaetigung: 'Hierher kommt, wer eine Schicht noch nicht zugesagt hat. Nachfragen im Bildschirm Offene Bestätigungen.', bereit: 'Hierher kommt, bei wem für die nächste Schicht nichts mehr fehlt.', einsatz: 'Hierher kommt, wer heute arbeitet und bei wem nichts anderes offen ist.', nachweis: 'Hierher kommt, wem nach der Schicht noch ein Nachweis fehlt.', ablage: 'Hierher kommt, wessen Schichten der Woche alle belegt sind.',
  },
  sakra: { ohne_sakra: 'Hierher kommt eine Schicht ohne Sakra. Bestimmen im Bildschirm Wochenplan.', bereit: 'Hierher kommt eine kommende Schicht, sobald ihr Sakra bestimmt ist.', heute: 'Hierher kommt der Sakra am Tag seiner Schicht.', nachweis: 'Hierher kommt der Nachweis nach der Schicht, bis er da ist.', pruefung: 'Hierher kommt ein eingereichter Nachweis. Prüfen im Bildschirm Leistungsnachweise.', fertig: 'Hierher kommt ein Nachweis, sobald das LN-Management ihn annimmt.' },
  berichte: { kommt: 'Hierher kommt der Nachweis jeder geplanten Schicht, bis sie vorbei ist.', frueher: 'Hierher kommt ein Nachweis, der am Ende seiner Woche noch fehlt.', tagesberichte: 'Hierher kommt, wessen Tagesbericht im Büro noch fehlt.', offen: 'Hierher kommt der Nachweis nach der Schicht, bis er da ist.', pruefung: 'Hierher kommt ein eingereichter Nachweis. Prüfen im Bildschirm Leistungsnachweise.', korrektur: 'Hierher kommt ein abgelehnter Nachweis, bis er verbessert ist.', fertig: 'Hierher kommt ein angenommener Nachweis.' },
  projektmanager: { unklar: 'Hierher kommt ein Projekt ohne Vertragswert oder ohne Preise. Eintragen im Bildschirm Projekte.', vertrag: 'Hierher kommt ein Projekt, das genug vom Vertrag übrig hat.', warnung: 'Hierher kommt ein Projekt, sobald sein Vertrag fast verbraucht ist.', ueber: 'Hierher kommt ein Projekt, das mehr verbraucht als vereinbart. Dann einen Nachtrag erfassen.', nachtrag: `Hierher kommt ein Nachtrag, sobald er erfasst ist. ${NACHTRAG}` },
  projekte: { aufsetzen: 'Hierher kommt ein Projekt ohne Nummer, Zeitraum oder Stunden. Eintragen im Bildschirm Projekte.', ruht: 'Hierher kommt ein laufendes Projekt, für das diese Woche niemand eingeteilt ist.', laeuft: 'Hierher kommt ein Projekt, sobald eine seiner Baustellen im Wochenplan steht.', nt_vorbereiten: `Hierher kommt eine Mehrleistung, die noch belegt werden muss. ${NACHTRAG}`, nt_kunde: 'Hierher kommt ein Nachtrag, sobald er eingereicht ist, bis der Kunde antwortet.', nt_abrechnen: 'Hierher kommt ein Nachtrag, den der Kunde genehmigt hat.', fertig: 'Hierher kommt ein Projekt, das diese Woche endet, und ein abgerechneter Nachtrag.' },
  teamleiter: { signal: 'Sie sieht nur, wer selbst als Teamleiter angemeldet ist.', kommt: 'Hierher kommt eine Aufgabe, deren Vorgänger noch läuft.', dran: 'Hierher kommt eine Aufgabe, sobald sie beim Teamleiter liegt.', fertig: 'Hierher kommt, was der Teamleiter in dieser Woche erledigt.' },
  antraege: { gestellt: 'Hierher kommt jeder neue Antrag und jede neue Abwesenheit aus der App der Mitarbeiter.', kollege: 'Hierher kommt ein Schichttausch, bis der Kollege zusagt.', pruefung: 'Hierher kommt ein Antrag mit „In Prüfung nehmen“. Bearbeiten im Bildschirm Anträge.', eintragen: 'Hierher kommt ein genehmigter Tausch, bis er im Wochenplan steht.', erledigt: 'Hierher kommt jeder Antrag, der eine Antwort hat.' },
  fuhrpark: { anfrage: 'Hierher kommt eine Anfrage, sobald jemand ein Fahrzeug braucht. Beantworten im Bildschirm Fuhrpark-Postfach.', frei: 'Hierher kommt ein Fahrzeug ohne Fahrer und ohne offene Frist.', vergeben: 'Hierher kommt ein Fahrzeug, sobald es einem Fahrer zugeteilt ist. Zuteilen im Bildschirm Fahrzeug zuordnen.', pruefen: 'Hierher kommt ein Fahrzeug, wenn TÜV, Versicherung oder Führerschein abläuft oder fehlt.', werkstatt: 'Hierher kommt ein Fahrzeug nach einer Panne. Melden im Bildschirm Panne und Schaden.', stillgelegt: 'Hierher kommt ein Fahrzeug, das im Bildschirm Fahrzeuge stillgelegt wird.' },
  fahrgemeinschaft: { bedarf: 'Hierher kommt ein Einsatz ohne eingetragene Fahrt. Eintragen im Bildschirm Fahrgemeinschaft.', vorschlag: 'Hierher kommt ein Vorschlag für eine gemeinsame Fahrt, bis er bestätigt oder abgelehnt ist.', anpassen: 'Hierher kommt eine Fahrt, wenn Fahrer, Fahrzeug oder ein Platz fehlt.', zusage: 'Hierher kommt eine Fahrt, solange ein Mitfahrer nicht zugesagt hat.', abfahrt: 'Hierher kommt eine Fahrt, sobald Fahrer, Fahrzeug und Plätze stehen.', gefahren: 'Hierher kommt eine Fahrt nach ihrem Tag.' },
  kraftstoff: { angefragt: `Hierher kommt eine Anfrage nach Tankgeld aus der App der Mitarbeiter. ${TANK}`, freigegeben: 'Hierher kommt eine freigegebene Anfrage bis zum Tag der Fahrt.', beleg: 'Hierher kommt eine Anfrage nach der Fahrt, bis der Tankbeleg da ist.', pruefung: `Hierher kommt ein Tankbeleg, sobald er eingereicht ist. ${TANK}`, rueckzahlung: 'Hierher kommt Geld ohne gültigen Beleg, bis es zurückgezahlt ist.', fertig: 'Hierher kommt eine Anfrage dieser Woche, wenn ihr Beleg geprüft, das Geld zurückgezahlt oder sie abgelehnt ist.' },
  unterkunft: { bedarf: 'Hierher kommt, wer Schichten hat und bei wem offen ist, ob ein Bett gebraucht wird.', zuweisen: 'Hierher kommen freie Betten und Personen ohne Bett. Neue Unterkunft im Bildschirm Unterkunft anlegen.', bewohnt: 'Hierher kommt ein Bett, sobald eine Person dafür eingetragen ist. Eintragen im Bildschirm Unterkunft.', bestaetigen: 'Hierher kommt ein Bett, wenn nachzufragen ist, ob die Person wirklich da war.', problem: 'Hierher kommt ein Bett, wenn es doppelt belegt ist oder die Person nicht antwortet.', klaeren: 'Hierher kommt ein gemeldetes Problem, bis es beantwortet ist.', auszug: 'Hierher kommt ein Bett am Ende des Aufenthalts.' },
  material: { bedarf: 'Hierher kommt, was eine Baustelle braucht und noch nicht hat. Eintragen im Bildschirm Wochenplan.', beschaffen: 'Hierher kommt ein Artikel, dessen Bestand zu klein ist. Den Mindestbestand im Bildschirm Material eintragen.', lager: 'Hierher kommt ein Artikel mit freiem Bestand. Den Bestand im Bildschirm Material eintragen.', unterwegs: 'Hierher kommt eine Übergabe, bis die Person sie in ihrer App bestätigt.', baustelle: 'Hierher kommt Material, sobald es für eine Baustelle ausgegeben ist. Ausgeben im Bildschirm Material.', rueckgabe: 'Hierher kommt zurückgegebenes Material, bis es geprüft ist.', ausfall: 'Hierher kommt ein Artikel, der als defekt oder verloren gemeldet ist.' },
  verwaltung: { empfang: 'Hierher kommt, wer in dieser Woche anfängt oder aufhört. Das Datum steht in den Stammdaten.', ungeprueft: 'Hierher kommt ein neues Dokument, bis es geprüft ist. Prüfen im Bildschirm Dokumente.', gueltig: 'Hierher kommt ein geprüftes Dokument. Hinterlegen im Bildschirm Dokumente.', bald: TAGE, woche: TAGE, abgelaufen: TAGE },
  qm: { vorher: 'Hierher kommen offene Einweisungen, Schulungen und Audit-Mappen.', festgestellt: `Hierher kommt eine neue Abweichung oder ein gemeldeter Unfall. ${QM}`, bewertet: 'Hierher kommt eine Abweichung nach der Bewertung, bis eine Maßnahme festgelegt ist.', massnahme: 'Hierher kommt eine Abweichung, sobald ihre Maßnahme festgelegt ist.', wirksamkeit: 'Hierher kommt eine erledigte Maßnahme, bis geprüft ist, ob sie gewirkt hat.', geschlossen: 'Hierher kommt eine Abweichung, die in dieser Woche geschlossen wird.' },
  kommunikation: { ungelesen: 'Hierher kommt jede neue Nachricht.', frage: 'Hierher kommt, was eine Antwort braucht: Nachricht, Antrag, Abwesenheit oder Bestätigung.', aufgabe: 'Hierher kommt eine Aufgabe, bis sie erledigt ist. Anlegen im Bildschirm Aufgaben.', erledigt: 'Hierher kommt, was gelesen oder beantwortet ist.' },
  finanzen: { vertrag: 'Hierher kommt jedes Projekt mit einem Vertrag. Anlegen im Bildschirm Projekte.', ohne_rechnung: 'Hierher kommt eine Baustelle, sobald gearbeitet und noch nicht abgerechnet ist.', offen: 'Hierher kommt eine Rechnung, bis sie bezahlt ist. Eintragen im Bildschirm Finanzen.', ueberfaellig: 'Hierher kommt eine Rechnung, wenn ihr Zahlungsziel vorbei ist.', bezahlt: 'Hierher kommt eine Rechnung, wenn sie im Bildschirm Finanzen als bezahlt eingetragen wird.', abgeschlossen: 'Hierher kommt eine stornierte Rechnung oder eine Gutschrift.', defizit: 'Hierher kommt eine Baustelle, die mehr kostet, als sie bringt.' },
  statistiker: { zuordnen: 'Hierher kommen Kosten ohne Baustelle. Zuordnen im Bildschirm Kosten-Zuordnung.', ohne_rechnung: 'Hierher kommt eine Baustelle, sobald gearbeitet und noch nicht abgerechnet ist.', defizit: 'Hierher kommt eine Baustelle, die mehr kostet, als sie bringt.', befund: 'Hierher kommt eine auffällige Zahl, die ein Statistiker als Befund anlegt.', vollstaendig: 'Hierher kommt eine Baustelle, wenn alle Kosten und die Rechnung eingetragen sind.' },
  chefin: { signal: 'Hierher kommt ein Signal an dem Tag, an dem es fällig wird.', geld: 'Hierher kommen ein Minus, eine überfällige Zahlung und eine fehlende Rechnung.', qualitaet: 'Hierher kommt eine Abweichung, Einweisung oder Schulung, die nicht weitergeht.', entscheidung: 'Hierher kommt, was nur die Leitung entscheidet: Anträge, Abwesenheiten und Nachträge.' },
  signale: { ohne_frist: 'Hierher kommt ein Signal ohne Termin.', spaeter: 'Hierher kommt ein Signal vor dem Tag seiner Frist.', heute: 'Hierher kommt ein Signal am Tag seiner Frist.', ueberfaellig: 'Hierher kommt ein Signal, wenn seine Frist vorbei ist und noch niemand etwas getan hat.' },
  administrator: { signal: 'Hierher kommt jedes Signal an den Administrator.', ohne_zugang: KONTO, ohne_akte: KONTO, doppelt: KONTO },
  zwilling: { stoerungen: 'Hierher kommen Krankheit, Panne und Planänderung, sobald sie eingetragen sind.', sinne: 'Hierher kommt jede Abweichung, die der Zwilling misst.', regler: 'Hier steht später, wann der Zwilling zuletzt geprüft und was er entschieden hat.', vorausschau: 'Hierher kommt eine Warnung, bevor etwas schiefgeht.', vorschlaege: 'Hierher kommt ein Vorschlag, sobald der Zwilling eine Abweichung lösen kann. Die Antwort gibt ein Mensch.', probe: 'Eine Probe startet jemand aus dem Büro mit „Was wäre, wenn?“.', haende: 'Hierher kommt ein Schritt, den der Zwilling ausführt oder für den er fragt.', stimme: 'Hierher kommt, was der Zwilling als Nachricht verschickt.', gedaechtnis: 'Hierher kommt, was erledigt ist und was es gebracht hat.' },
})
/** Was in einem Raum nicht liegt: nur über diesen Raum gesagt. Eine Schicht mit zwei Mängeln steht beim schwereren ; « überall in Ordnung » wäre falsch. */
const SCHICHT_WAS = {
  bedarf: 'Keine Schicht wartet hier auf ihre Uhrzeit.', besetzung: 'Keine Schicht wartet hier auf eine Person.', bestaetigung: 'Keine Schicht wartet hier auf eine Zusage.', vorbereitung: 'Keine Schicht wartet hier auf Einweisung, Material, Bett oder Fahrt.',
  bereit: 'Keine kommende Schicht steht hier fertig vorbereitet.', einsatz: 'Keine Schicht ist gerade hier: Heute steht keine im Plan, oder sie wartet noch in einem Raum davor.', nachweis: 'Keine Schicht wartet hier auf ihren Leistungsnachweis.', ablage: 'Noch ist hier keine Schicht dieser Woche abgeschlossen.',
}
const BAUSTELLE_WAS = Object.fromEntries(Object.entries(SCHICHT_WAS).map(([k, t]) => [k, t.replace(/Schicht/, 'Baustelle').replace('ihre Uhrzeit', 'eine Uhrzeit').replace('ihren Leistungsnachweis', 'einen Leistungsnachweis')]))
/** Wo die App nur « hier hält nichts », ein halbes Wort oder gar nichts sagt. */
const WAS = {
  bs: SCHICHT_WAS, ma: SCHICHT_WAS, wochenplan: SCHICHT_WAS, baustelle: BAUSTELLE_WAS,
  mitarbeiter: { besetzung: 'Niemand ist hier trotz Abwesenheit oder doppelt eingeteilt.', bestaetigung: 'Auf keine Zusage wird hier gewartet.', bereit: 'Noch ist hier niemand fertig vorbereitet.', einsatz: 'Für heute ist hier niemand eingetragen.', nachweis: 'Bei niemandem wird hier auf einen Nachweis gewartet.', ablage: 'Noch hat hier niemand alle Schichten dieser Woche belegt.' },
  unterkunft: { bedarf: 'Bei niemandem ist hier offen, ob ein Bett gebraucht wird.', zuweisen: 'Kein Bett ist hier frei, und niemand wartet hier auf eines.', bewohnt: 'Kein Bett ist hier als bewohnt eingetragen.', bestaetigen: 'Kein Aufenthalt ist zu bestätigen.', problem: 'Bei keinem Bett ist ein Problem eingetragen.', auszug: 'Kein Bett ist hier zum Auszug eingetragen.' },
  kraftstoff: { freigegeben: 'Keine freigegebene Fahrt steht an.', fertig: 'Diese Woche ist noch keine Anfrage abgeschlossen.' },
  teamleiter: { signal: 'Hier werden keine Signale gezeigt.', kommt: 'Als Nächstes kommt keine Aufgabe auf den Teamleiter zu.', dran: 'Gerade wartet keine Aufgabe auf den Teamleiter.', fertig: 'Diese Woche ist hier noch nichts erledigt.' },
  projektmanager: { vertrag: 'Gerade ist kein Projekt klar innerhalb seines Vertrags.' },
  zwilling: { regler: 'Der Zwilling hat hier noch keine Prüfung aufgezeichnet.', vorschlaege: 'Gerade ist kein Vorschlag offen.', probe: 'In den letzten 28 Tagen gab es keine Probe.', stimme: 'In den letzten 28 Tagen hat der Zwilling nichts verschickt.' },
}
/** Wo WAS die Antwort der App ersetzt: nur diese nichtssagenden Wörter. Jede andere bleibt, wie die App sie gibt. */
const NICHTS = /^$|^Gerade hält hier (keine Schicht|keine Baustelle|niemand)\.?$|^Hier wartet nichts\.?$|^Hier liegt kein Projekt\.?$|^(sieht nur das Profil selbst|nichts unterwegs|nichts wartet|noch nichts|keins offen|noch kein Durchgang aufgezeichnet|kein Vorschlag offen|keine Probe in 28 Tagen|in 28 Tagen nichts verschickt)\.?$/
const punkt = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1).replace(/[\s.]+$/, '') + '.' : '')
const isoVon = (x) => { const t = s(x), d = /(\d{2})\.(\d{2})\.(\d{4})/.exec(t), i = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); return d ? `${d[3]}-${d[2]}-${d[1]}` : i ? i[0] : null }
const deutsch = (iso) => iso.split('-').reverse().join('.')

/** Räume, die sich nach einem Tag füllen: aus welchen Räumen desselben Hauses das Nächste kommt. `plan`: die nächste Schicht der Woche. */
const NAECHSTES = {
  wochenplan: { einsatz: 'plan' }, baustelle: { einsatz: 'plan' }, mitarbeiter: { einsatz: 'plan' }, sakra: { heute: ['bereit'] },
  verwaltung: { woche: ['bald'], bald: ['gueltig'] }, finanzen: { ueberfaellig: ['offen'], bezahlt: ['offen'] }, signale: { heute: ['spaeter'] },
}
/** « Als Nächstes: Beispielhausen Bf am 24.12.2026 (und 2 weitere). » ; '' wenn die App keinen Tag kennt. `ab`: von diesem Tag an. */
function naechstes(l, ab) {
  const mit = l.map((x) => ({ n: s(x.n), t: isoVon(x.t) })).filter((x) => x.n && x.t && x.t >= ab).sort((a, b) => (a.t < b.t ? -1 : a.t > b.t ? 1 : 0)); if (!mit.length) return ''
  const gleich = mit.filter((x) => x.t === mit[0].t).length - 1
  return `Als Nächstes: ${mit[0].n} am ${deutsch(mit[0].t)}${gleich ? ` (und ${gleich === 1 ? '1 weitere' : `${gleich} weitere`} am selben Tag)` : ''}.`
}

/**
 * @param {string} h  Haus (oder « bs » / « ma »: eine Baustelle, eine Person) ; @param {string} r  Raum ; @param {string} leer  was die App dazu sagt ('' = nichts)
 * @param {{ objekte?: object[], schichten?: object[], heute?: string }} o  die Dinge des Hauses, die Schichten der Woche, der Tag
 */
export function leerSatz(h, r, leer, { objekte = [], schichten = [], heute = '' } = {}) {
  const t = s(leer)
  if (/nicht sichtbar|wird gelesen/i.test(t)) return t
  if (/nicht gelesen/i.test(t)) return `${punkt(t)} Das heißt nicht, dass nichts da ist: Die App hat dazu keine Daten bekommen. Seite neu laden; bleibt es so, dem Administrator melden.`
  if (/Du siehst nur einen Teil|^Nichts für dich/.test(t)) return t
  const was = NICHTS.test(t) ? (WAS[h] || {})[r] || t || 'Gerade liegt hier nichts.' : t, q = (NAECHSTES[h] || {})[r], morgen = (x) => x > heute
  const dann = !q || !heute ? '' : q === 'plan' ? naechstes(L(schichten).map((o) => ({ n: o.name || o.titel, t: o.unter })).filter((x) => morgen(isoVon(x.t) || '')), heute) : naechstes(L(objekte).filter((o) => q.includes(o.stufe)).map((o) => ({ n: o.name || o.titel, t: o.frist || (o.stufe === 'gueltig' ? /bis (\d{2}\.\d{2}\.\d{4})/.exec(s(o.grund))?.[1] : null) })), heute)
  return [punkt(was), dann, (KOMMT[h] || {})[r]].filter(Boolean).join(' ')
}
