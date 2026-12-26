// Handgriff → Bildschirm der App. Die Modelle der App geben zu fast jedem Handgriff schon die Adresse mit; diese Tabelle gilt, wo sie fehlt
// (kein Recht im Modell, Handgriff eines Falls), und sagt für jedes Ding ohne Handgriff, wo man es in der App ansieht. Rein.
import { linkAdresse, adresseBauen } from '../../../../lib/navigation/adresse.js'

/** Die Namen aus dem Menü der App (NAVG in legacy/App.jsx). */
export const SCHIRM = Object.freeze({
  lage: 'Lage', plan: 'Wochenplan', datencenter: 'Datencenter', ln: 'Leistungsnachweise', material: 'Material', matverfolgung: 'Material-QR', fuel: 'Kraftstoff', showroom: 'Team', wa: 'WhatsApp', msgs: 'Mitteilungen',
  unbest: 'Offene Bestätigungen', durchfuehrung: 'Durchführung', antr: 'Anträge', abwesenheiten: 'Abwesenheiten', unterkunft: 'Unterkunft', fahrgemeinschaft: 'Fahrgemeinschaft', fzliste: 'Fahrzeugliste', fzzuord: 'Auto ↔ Mitarbeiter',
  fzprotokoll: 'Übergabe-Protokolle', fzfuehrerschein: 'Führerscheine', fzwartung: 'TÜV & Wartung', fzereignis: 'Ereignisse', fzversicherung: 'Versicherung', fzkosten: 'Kfz-Kosten', fzadac: 'ADAC', fzpostfach: 'Fahrzeugpostfach', dokumente: 'Dokumente & Befähigungen',
  schulungen: 'Schulungen', bestaetigungen: 'Bestätigungen', psakleidung: 'PSA & Kleidung', stamm: 'Stammdaten', projekte: 'Projekte & Nachträge', qmcockpit: 'QM-Übersicht', abweichungen: 'Abweichungen & Maßnahmen',
  auditmappe: 'Audit-Mappe', berichte: 'Berichte', finanzen: 'Kosten & Erlöse', rentab: 'Rentabilität je Baustelle', statzuord: 'Kosten-Zuordnung', defizit: 'Wirtschaft', mein_zwilling: 'Mein Überblick', zwilling_regler: 'Zwilling-Steuerung', todos: 'Meine Aufgaben', todosall: 'Alle Aufgaben', ziele: 'Ziele', notation: 'Notation', projektierung: 'Projektierung',
  tagesberichte_team: 'Leitwerk', tagesbericht_stand: 'Tagesbericht · Stand', konto: 'Mein Konto', diagnose: 'System-Health', postfach: 'Baustellen-Postfach', entscheidungen: 'Entscheidungen', medizinisch: 'Medizin. Unterlagen', kosten: 'Kosten', assistent: 'Wily', lohnauto: 'Lohn (automatisch)', lohnmonat: 'Lohn-Monat', tagesbericht: 'Mein Tagesbericht',
})
export const schirmName = (view) => SCHIRM[view] || 'Bildschirm der App'

const NACH_SCHIRM = {
  tagesbericht_stand: ['An den Tagesbericht erinnern'], tagesberichte_team: ['Tagesberichte ansehen'],
  plan: ['Schicht im Wochenplan ansehen', 'Schicht im Plan öffnen', 'In eine Schicht einteilen', 'Schicht besetzen', 'Ersatz einteilen', 'Fehlende Person einteilen', 'Sakra einteilen', 'Plan senden', 'Uhrzeit eintragen', 'Baustelle im Wochenplan ansehen', 'Blockierte Schicht im Wochenplan öffnen', 'Im Wochenplan öffnen', 'Wochenplan öffnen', 'Wochenplan ansehen', 'Schichten im Wochenplan ändern', 'Einweisung eintragen', 'Unterschrift der Einweisung eintragen', 'Den Eintrag im Wochenplan ergänzen', 'Material-Position der Woche bearbeiten', 'Problem ansehen'],
  ln: ['Leistungsnachweis anfordern', 'Leistungsnachweis prüfen', 'Leistungsnachweise öffnen', 'Unterschrift einholen', 'Korrektur nachfassen', 'Nachweis anfordern', 'Nachweis klären', 'Nachweis prüfen', 'Offene Leistungsnachweise ansehen', 'Leistung abrechnen', 'RE-Haken (Rechnungsfreigabe) des Tages setzen', 'Rechnung für den Tag abhaken (RE)'],
  unbest: ['Bestätigung nachfassen', 'Offene Bestätigungen öffnen', 'Bestätigungen öffnen'], bestaetigungen: ['Personalakte ansehen'], durchfuehrung: ['Durchführung feststellen', 'Ist-Zeiten bestätigen', 'Ist-Zeit korrigieren'],
  wa: ['Sakra im Kanal anschreiben'], msgs: ['Nachrichten öffnen', 'Mitteilung öffnen', 'Gespräche öffnen'], showroom: ['Nachricht lesen', 'Anforderung öffnen', 'Aufgabe als erledigt melden', 'Status der Aufgabe setzen'],
  antr: ['Antrag entscheiden', 'Antrag öffnen', 'Anträge öffnen', 'Genehmigen', 'Ablehnen', 'In Prüfung nehmen', 'Rückfrage stellen', 'Entscheidung zurücknehmen', 'Tausch jetzt im Plan eintragen'], abwesenheiten: ['Abwesenheit entscheiden', 'Abwesenheiten öffnen', 'Abwesenheit öffnen'],
  fuel: ['Kraftstoff öffnen', 'Tankanfrage entscheiden', 'Annehmen und Betrag freigeben', 'Anfrage ablehnen', 'Ablehnung zurücknehmen', 'Freigabe korrigieren', 'An den Tankbeleg erinnern', 'Tankbeleg nachfordern', 'Beleg für die Person hochladen', 'Beleg als verloren erfassen', 'Belegverlust zurücknehmen', 'Tankbeleg prüfen', 'Tankbeleg ablehnen', 'Tankbeleg teilweise annehmen', 'Prüfung wieder öffnen', 'Als zurückgezahlt eintragen', 'Als fehlendes Geld eintragen', 'Rückzahlung wieder öffnen', 'Tankbeleg wiederherstellen'],
  fzzuord: ['Fahrer zuordnen', 'Fahrer vom Fahrzeug nehmen', 'Zeitraum mit Fahrer planen', 'Fahrzeug zuordnen', 'Anderes Fahrzeug zuordnen'], fzliste: ['Fahrzeug ansehen', 'Fahrzeugliste öffnen', 'Fahrzeug und Status ändern'], fzwartung: ['Neues TÜV-Datum eintragen', 'Termin für den TÜV eintragen', 'TÜV und Wartung öffnen'],
  fzprotokoll: ['Übernahme-Protokoll aufnehmen', 'Zuordnen und beantworten', 'Anfrage beantworten'], fzfuehrerschein: ['Führerschein eintragen'], fzversicherung: ['Versicherung eintragen'], fzereignis: ['Fahrzeug-Ereignisse öffnen', 'Kosten schätzen', 'Rechnung an die Leitung senden', 'Reparatur freigeben oder ablehnen', 'Panne als erledigt eintragen', 'Ereignis eintragen'], fzadac: ['ADAC-Schutz eintragen'], fzkosten: ['Kfz-Kosten eintragen'], fzpostfach: ['Dokument zum Fahrzeug hochladen'],
  fahrgemeinschaft: ['Fahrt anlegen', 'Fahrt ändern', 'Vorschläge neu berechnen', 'Vorschlag entscheiden', 'Vorschlag ablehnen', 'Fahrgemeinschaft ansehen', 'Fahrgemeinschaft öffnen', 'Fahrgemeinschaft bestätigen', 'Fahrgemeinschaft anpassen', 'Ablehnung aufheben', 'Bestätigung zurücknehmen', 'Treffpunkt und Abfahrt ändern', 'Fahrer wechseln', 'Mitfahrer eintragen', 'Mitfahrer austragen', 'Wieder aktivieren', 'Als durchgeführt markieren', 'Durchführung zurücknehmen', 'Problem melden', 'Problem klären', 'Problem wieder öffnen'],
  unterkunft: ['Unterkunft öffnen', 'Unterkunft ansehen', 'Bett zuweisen', 'Belegung ändern', 'Freies Bett belegen', 'Einquartieren', 'Zeitraum oder Bett anpassen', 'Auszug vorbereiten', 'Auszug heute eintragen', 'Eingetragenen Auszug zurücknehmen', 'Künftigen Aufenthalt entfernen', 'Noch aktuell bestätigen', 'Unterkunft verlängern', 'Adresse ergänzen', 'Zuordnung anpassen', 'Zuordnung beenden', 'Problem übernehmen', 'Problem mit Antwort erledigen', 'Vertrag ändern', 'Vertrag beenden', 'Neue Unterkunft anlegen (mit Vertrag)'],
  matverfolgung: ['Ausgabe buchen', 'Rückgabe buchen', 'Auf andere Baustelle umbuchen', 'Verlust oder Schaden buchen', 'Ausgabe stornieren', 'Als nicht angekommen buchen', 'Fehlschlag aufheben', 'Annahme korrigieren', 'Rückgabe freigeben oder ablehnen', 'Entscheidung ändern', 'Verlustmeldung übernehmen oder ablehnen'],
  material: ['Material öffnen', 'Material klären', 'Bestand anpassen', 'Reparatur buchen oder verschrotten', 'Meldung zurückziehen', 'Rückgabe an den Vermieter bestätigen', 'Mietvorgang ändern'], psakleidung: ['Bestellung eintragen', 'Lieferung eintragen'],
  dokumente: ['Dokumente öffnen', 'Dokument prüfen', 'Neuen Nachweis hinterlegen', 'Nachweis ansehen', 'Dokumentfassung archivieren'], datencenter: ['Datei prüfen', 'Datei ansehen', 'Alle Dateien ansehen', 'Dokument einem Ziel zuordnen'], schulungen: ['Schulung eintragen'],
  projekte: ['Projekte öffnen', 'Projekt öffnen', 'Projekt ansehen', 'Im Projekt ansehen', 'Projektdaten ergänzen', 'Vertragswert eintragen', 'Baustelle einem Projekt zuordnen', 'Nachtrag für Mehrstunden erfassen', 'Nachtrag erfassen', 'Nachtrag einreichen', 'Nachtrag prüfen', 'Nachtrag genehmigen', 'Nachtrag überarbeiten', 'Nachtrag abrechnen'],
  finanzen: ['Finanzen öffnen', 'Rechnung im Rechnungsausgang öffnen'], statzuord: ['Manuell zuordnen', 'Vorschlag übernehmen'], defizit: ['Defizit ansehen und entscheiden'], rentab: ['Kosten der Baustelle öffnen'],
  qmcockpit: ['QM-Übersicht öffnen'], abweichungen: ['Abweichung öffnen', 'Abweichung bewerten', 'Abweichung wieder öffnen', 'Ursachen festhalten', 'Maßnahme als erledigt melden', 'Wirksamkeit prüfen', 'Befund bearbeiten'], auditmappe: ['Audit-Mappe vorbereiten'],
  mein_zwilling: ['In „Mein Überblick“ entscheiden', 'Nächster Schritt', 'Vom Netz gestarteten Schritt als erledigt melden'], stamm: ['Rechte setzen', 'Recht je Konto geben'], lage: ['In „Abläufe“ klären', 'Lage öffnen', 'An der Stelle öffnen'],
}
const VON_NAME = new Map(Object.entries(NACH_SCHIRM).flatMap(([v, l]) => l.map((n) => [n, v])))
export const NAMEN = Object.freeze([...VON_NAME.keys()])

/** Hier gilt die Tabelle auch gegen die Adresse des Modells: Es nennt „Berichte“, wo die Tagesberichte nicht stehen („… stehen im Leitwerk“). */
export const TABELLE_ZUERST = new Set(['An den Tagesbericht erinnern', 'Tagesberichte ansehen'])

/** Der Bildschirm eines Gebäudes, zuletzt der einer Art. „lage“ öffnet jedes Profil. */
const HAUS = { einsatzleitung: 'plan', wochenplan: 'plan', baustelle: 'plan', teamleiter: 'plan', mitarbeiter: 'bestaetigungen', sakra: 'plan', berichte: 'ln', projektmanager: 'projekte', projekte: 'projekte', antraege: 'antr', fuhrpark: 'fzliste', fahrgemeinschaft: 'fahrgemeinschaft', kraftstoff: 'fuel', unterkunft: 'unterkunft', material: 'material', verwaltung: 'dokumente', qm: 'qmcockpit', kommunikation: 'showroom', finanzen: 'finanzen', statistiker: 'finanzen', chefin: 'lage', signale: 'lage', administrator: 'diagnose', zwilling: 'mein_zwilling' }
const ART = { schicht: 'plan', baustelle: 'plan', person: 'bestaetigungen', fahrzeug: 'fzliste', bett: 'unterkunft', material: 'material', dokument: 'dokumente', beleg: 'ln', antrag: 'antr', projekt: 'projekte', rechnung: 'finanzen', nachricht: 'msgs' }
/* In diesen Häusern liegen fremde Dinge: Dort sagt die Art mehr als das Haus. */
const GEMISCHT = new Set(['einsatzleitung', 'baustelle', 'mitarbeiter', 'sakra', 'teamleiter', 'chefin'])
/** Bildschirm für einen Namen; ohne Eintrag nach „… öffnen“, dann nach Ding und Haus. Nie leer. */
export function schirmFuer(name, o = {}, h = '') {
  const n = String(name || '').replace(/\.$/, ''); if (/^In „Abläufe“/.test(n)) return schauSchirm(o, h); if (VON_NAME.has(n)) return VON_NAME.get(n)
  const m = /^(?:In „)?(.+?)(?:“ klären| öffnen)$/.exec(n), v = m && Object.keys(SCHIRM).find((k) => SCHIRM[k] === m[1]); return v || schauSchirm(o, h)
}
/* Meldungen und Abläufe gehören dem, der dran ist: sein Fenster. „Mein Überblick“ wäre der Ort, an dem man schon steht. */
const WER = [[/einsatzleitung|teamleit/i, 'plan'], [/fuhrpark/i, 'fzliste'], [/unterkunft/i, 'unterkunft'], [/fahrgemeinschaft/i, 'fahrgemeinschaft'], [/material/i, 'material'], [/kraftstoff/i, 'fuel'], [/leistungsnachweis|^ln/i, 'ln'], [/verwaltung/i, 'dokumente'], [/projekt/i, 'projekte'], [/qualit/i, 'qmcockpit'], [/statisti/i, 'finanzen'], [/administrat/i, 'diagnose']]
export function schauSchirm(o = {}, h = '') {
  if (o.art === 'signal' || o.art === 'ablauf') { const w = WER.find(([re]) => re.test(String(o.verantwortlich || '').split(',')[0].trim())); if (w) return w[1]; if (h === 'zwilling') return 'lage' }
  if (/^abwesen/.test(o.id || '')) return 'abwesenheiten'
  if (/^fuehrerschein/.test(o.id || '')) return 'fzfuehrerschein'
  return (GEMISCHT.has(h) && ART[o.art]) || HAUS[h] || ART[o.art] || 'lage'
}
export const pfad = (view, montag = null, objekt = null) => adresseBauen({ view, montag, objekt })
export const link = (p) => linkAdresse(p)
