// WAS EIN RAUM ZÄHLT (C2-NICHT-GELESEN, 23.12.2026, D10 bis D16). Rein.
// Die Regel: die große Zahl eines Raums = die Zahl der verschiedenen Dinge, die sein Satz nennt, jedes einmal. Was ein solches Ding nur begleitet (der gültige
// Führerschein, das Foto, das ganze Haus hinter dem Bett) oder nur geführt wird (« 1 Fahrzeug » ohne Anfrage), zählt nicht mit: es wird im Satz genannt
// und bleibt über « Gehört zusammen » erreichbar. Der Satz sagt außerdem, was die Zahl zählt: « Jetzt: 6 Schichten und 9 Personen. »
import { s } from './worte.js'
const L = (x) => (Array.isArray(x) ? x : [])
export const vorsilbe = (o) => String(o.id || '').split(':')[0]
const zu = (o) => L(o.links).map((x) => (typeof x === 'string' ? x : (x && x.id) || ''))
/** Wie ein Ding heißt, in Einzahl und Mehrzahl ; « haus|vorsilbe » geht vor. */
const NAMEN = {
  schicht: 'Schicht|Schichten', mitarbeiter: 'Person|Personen', person: 'Person|Personen', kandidat: 'Person|Personen', unterkunft: 'Person|Personen', baustelle: 'Baustelle|Baustellen', projekt: 'Projekt|Projekte',
  fahrzeug: 'Fahrzeug|Fahrzeuge', haus: 'Unterkunft|Unterkünfte', bett: 'Bett|Betten', panne: 'Panne|Pannen', schein: 'Führerschein|Führerscheine', abwesend: 'Abwesenheitstag|Abwesenheitstage', abwesenheit: 'Abwesenheit|Abwesenheiten',
  antrag: 'Antrag|Anträge', anfrage: 'Anfrage|Anfragen', papierkorb: 'Tankbeleg im Papierkorb|Tankbelege im Papierkorb', rueckzahlung: 'Rückzahlung|Rückzahlungen',
  'ohne-sakra': 'Schicht ohne Sakra|Schichten ohne Sakra', sakra: 'Schicht mit Sakra|Schichten mit Sakra', ln: 'Leistungsnachweis|Leistungsnachweise', 'berichte|ln-woche': 'Baustelle mit offenen Nachweisen|Baustellen mit offenen Nachweisen', tagesbericht: 'Person mit offenem Tagesbericht|Personen mit offenem Tagesbericht',
  ohnefahrt: 'Einsatz ohne Fahrt|Einsätze ohne Fahrt', vorschlag: 'Vorschlag|Vorschläge', problem: 'Problem|Probleme', fahrgemeinschaft: 'gemeinsame Fahrt|gemeinsame Fahrten', selbstfahrt: 'Selbstfahrt|Selbstfahrten', fahrtpruefen: 'Fahrt ohne klare Angabe|Fahrten ohne klare Angabe',
  'unterkunft|bedarf': 'Person|Personen', 'qm|bedarf': 'offener Bedarf (Bett oder Material)|offene Bedarfe (Bett oder Material)', 'material|bedarf': 'Artikel für eine Baustelle|Artikel für Baustellen', artikel: 'Artikel|Artikel', psa: 'PSA-Artikel|PSA-Artikel', draussen: 'Artikel auf einer Baustelle|Artikel auf Baustellen', miete: 'gemietetes Gerät|gemietete Geräte', uebergabe: 'Übergabe|Übergaben',
  rueckgabe: 'Rückgabe|Rückgaben', nichterhalten: 'Meldung „nicht erhalten“|Meldungen „nicht erhalten“', verlust: 'gemeldeter Verlust|gemeldete Verluste', defekt: 'defekter Artikel|defekte Artikel', stueckdoppelt: 'doppelt gebuchtes Stück|doppelt gebuchte Stücke',
  belegung: 'Belegung ohne Bett|Belegungen ohne Bett', ueberbelegt: 'überbelegtes Haus|überbelegte Häuser', zweibetten: 'Person mit zwei Betten|Personen mit zwei Betten', ohnebett: 'Person ohne Bett|Personen ohne Bett', ohnehaus: 'Person ohne Bett|Personen ohne Bett', zuordnung: 'Zuordnung|Zuordnungen', vertrag: 'Vertrag|Verträge',
  dokument: 'Dokument|Dokumente', abweichung: 'Abweichung|Abweichungen', mitteilung: 'Nachricht|Nachrichten', bestaetigung: 'offene Bestätigung|offene Bestätigungen', rechnung: 'Rechnung|Rechnungen', ergebnis: 'Baustelle|Baustellen', kosten: 'Kostenposten|Kostenposten',
  signal: 'Signal|Signale', stoerungen: 'Störung|Störungen', voraus: 'Warnung|Warnungen', ablauf: 'Ablauf|Abläufe', foto: 'Foto|Fotos', mietvertrag: 'Mietvertrag|Mietverträge',
  aufgabe: 'Aufgabe|Aufgaben', ziel: 'Ziel|Ziele', dossier: 'Dossier|Dossiers', planungsfall: 'Planungsfall|Planungsfälle', sicherungsplan: 'Sicherungsplan|Sicherungspläne', bilanz: 'Wochenbilanz|Wochenbilanzen', dringend: 'dringende Nachricht|dringende Nachrichten', gruppe: 'Gruppennachricht|Gruppennachrichten',
  erfassen: 'Hinweis, was noch fehlt|Hinweise, was noch fehlt', josan: 'Vorbereitung von Wily|Vorbereitungen von Wily', note: 'Note|Noten', stellungnahme: 'Stellungnahme|Stellungnahmen', lnanfrage: 'LN-Anfrage|LN-Anfragen', 'kosten-gruppe': 'Kostenposten|Kostenposten',
}
const wort = (o, h) => NAMEN[h + '|' + vorsilbe(o)] || NAMEN[vorsilbe(o)] || 'Eintrag|Einträge'
const reihe = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`)
/** Wie viele Dinge eine Karte ist: eine gebündelte Kostenkarte ist jeder ihrer Posten (A6, 26.12.2026: der Satz sagte 4, der Knopf 11). */
export const dingzahl = (o) => (vorsilbe(o) === 'kosten-gruppe' && L(o.bedingungen).filter((b) => /^k:/.test(b.id)).length) || 1
export const dinge = (l) => l.reduce((n, o) => n + dingzahl(o), 0)
/** « 6 Schichten und 9 Personen » : jede Sorte mit ihrer Zahl, die Reihenfolge des Raums. */
export function zaehlt(l, h) {
  const je = new Map(); for (const o of l) { const w = wort(o, h), e = je.get(w) || { n: 0, wer: new Set() }; e.n += dingzahl(o); e.wer.add(zu(o).find((x) => /^mitarbeiter:/.test(x)) || s(o.name).toLowerCase() || o.id); je.set(w, e) }
  // dieselbe Person auf zwei Baustellen ist eine Person mit zwei Fällen : « 21 Fälle bei 19 Personen », dieselbe 19 wie im Satz des Hauses
  return reihe([...je].map(([w, { n, wer }]) => (w === 'Person|Personen' && wer.size < n ? `${n} Fälle bei ${wer.size} ${wer.size === 1 ? 'Person' : 'Personen'}` : `${n} ${w.split('|')[n === 1 ? 0 : 1]}`)))
}
/** Eine Fahrt, die nicht losfahren darf, ist nicht « bereit zur Abfahrt ». */
const RAUM = { fahrgemeinschaft: (o) => (o.stufe === 'abfahrt' && o.zustand === 'blockiert' ? 'anpassen' : o.stufe) }
/** Das Lager zeigt jeden Artikel, von dem etwas frei ist ; der Rest des Verzeichnisses ist ein Satz. */
const auf = (o) => (o.id !== 'artikel-ruhig' || !L(o.teile).some((t) => 'frei' in t) ? [o]
  : L(o.teile).filter((t) => t.frei > 0).map((t) => ({ id: t.id, art: 'material', name: t.name, stufe: o.stufe, zustand: 'ok', grund: t.grund && `${t.grund}.`, verantwortlich: o.verantwortlich, links: L(t.links) })))
const bsVon = (o) => zu(o).filter((x) => /^(artikel|baustelle):/.test(x)).sort().join('|')

/** Begleitet `o` in diesem Raum nur ein anderes Ding? */
function begleitet(o, h, raum) {
  const v = vorsilbe(o), hier = (id) => raum.some((x) => x !== o && x.id === id)
  if (v === 'bestand' || v === 'artikel-ruhig') return true
  if (h === 'wochenplan') return v === 'abwesend'
  if (h === 'fuhrpark') return (v === 'schein' && o.zustand === 'ok') || (v === 'panne' && zu(o).some((x) => /^fahrzeug:/.test(x) && hier(x))) || ((v === 'foto' || v === 'rechnung') && zu(o).some((x) => /^panne:/.test(x) && hier(x)))
  if (h === 'unterkunft') return v === 'haus' && o.stufe === 'bewohnt'
  if (h === 'material') return v === 'foto' || v === 'mietvertrag' || (v === 'bedarf' && o.stufe === 'baustelle' && raum.some((x) => vorsilbe(x) === 'draussen' && bsVon(x) === bsVon(o)))
  return false
}
/** Was ein Raum dazu sagt, wenn etwas nur begleitet. */
const DAZU = { 'fuhrpark|schein': (n) => `Geprüft und gültig: ${n}.`, 'kraftstoff|bestand': (n) => `Außerdem geführt, ohne offene Aufgabe: ${n}.`, 'unterkunft|haus': (n) => `Das sind Betten in ${n.replace(/ Unterkünfte$/, ' Unterkünften')}.` }
function dazuSatz(l, h) {
  const je = new Map(); for (const o of l) { const v = vorsilbe(o); je.set(v, [...(je.get(v) || []), o]) }
  return [...je].map(([v, m]) => {
    const n = v === 'bestand' ? reihe(m.map((o) => s(o.name))) : zaehlt(m, h)
    return (DAZU[h + '|' + v] || (v === 'bestand' ? DAZU['kraftstoff|bestand'] : (x) => `Dazu ${x}.`))(n)
  }).join(' ')
}

/**
 * @param {string} h  das Haus ; @param {object[]} objekte  alle seine Objekte
 * @returns {(stufe: string) => { zahl: object[], dazu: object[], satz: string }}  zahl: was der Satz nennt ; dazu: was nur begleitet ; satz: was die Zahl zählt
 */
export function raumInhalt(h, objekte) {
  const alle = L(objekte).map((o) => (RAUM[h] ? { o, st: RAUM[h](o) } : { o, st: o.stufe }))
  return (stufe) => {
    const roh = alle.filter((x) => x.st === stufe).map((x) => x.o), ruhig = roh.find((o) => o.id === 'artikel-ruhig'), raum = roh.flatMap(auf)
    const dazu = raum.filter((o) => begleitet(o, h, raum)), zahl = raum.filter((o) => !dazu.includes(o)), ohne = ruhig && L(ruhig.teile).some((t) => 'frei' in t) ? L(ruhig.teile).filter((t) => 'frei' in t && !(t.frei > 0)).length : 0
    const satz = [zahl.length && `Jetzt: ${zaehlt(zahl, h)}.`, dazu.length && dazuSatz(dazu, h), ohne && `Ohne freien Bestand im Verzeichnis: ${ohne} Artikel.`].filter(Boolean).join(' ')
    return { zahl, dazu, satz }
  }
}

/** Ein Tag, gleich ob TT.MM.JJJJ oder JJJJ-MM-TT ; ohne Tag ganz hinten. */
const tagVon = (x) => { const d = /(\d{2})\.(\d{2})\.(\d{4})/.exec(s(x)), i = /^(\d{4})-(\d{2})-(\d{2})/.exec(s(x)); return d ? `${d[3]}-${d[2]}-${d[1]}` : i ? i[0] : '9999' }
const deutsch = (x) => { const t = tagVon(x); return t === '9999' ? '' : t.split('-').reverse().join('.') }
const punkt = (t) => t.replace(/[\s.]+$/, '') + '.'
/** Der nächste Handgriff. « Ablehnen » allein ist kein Rat: Die andere Wahl steht dabei. */
const schritt = (o) => { const [a = '', b] = L(o.gesten).map((g) => s(g && g.name)).filter(Boolean); return !/ablehnen$/i.test(a) ? a : b ? `${a} oder ${b}` : `${a} oder den Grund beheben` }
/** Das Dringendste zuerst, mit Ursache, Zuständigem, Handgriff und Frist, soweit die App sie kennt (INFO-STANDARD: was, warum, wer, was tun, bis wann). */
function zuerst(l, h) {
  const o = [...l].sort((a, b) => (tagVon(a.frist) < tagVon(b.frist) ? -1 : tagVon(a.frist) > tagVon(b.frist) ? 1 : 0))[0]
  if (!o || !s(o.name) || !s(o.grund)) return ''
  const grund = s(o.grund), was = grund.startsWith(s(o.name)) ? grund : `${s(o.name)}: ${grund}`, gleich = l.filter((y) => s(y.grund) === grund), bis = deutsch(o.frist), tut = schritt(o)
  return [`${l.length > 1 ? 'Zuerst ' : ''}${gleich.length > 1 ? `${was.replace(/[\s.]+$/, '')} (betrifft ${zaehlt(gleich, h)}).` : punkt(was)}`, s(o.verantwortlich) && `Dran: ${s(o.verantwortlich)}.`, tut && `Nächster Schritt: ${tut}.`, bis && `Frist: ${bis}.`].filter(Boolean).join(' ')
}
/** Was noch zu tun ist, nach dem nächsten Handgriff: « Führerschein eintragen (1 Führerschein) ». Die drei häufigsten, der Rest gezählt. */
function zuTun(l, h) {
  const je = new Map(); for (const o of l) { const t = schritt(o); je.set(t, [...(je.get(t) || []), o]) }
  const mit = [...je].filter(([t]) => t).sort((a, b) => b[1].length - a[1].length), zeigen = mit.slice(0, 3), rest = [...mit.slice(3).flatMap(([, x]) => x), ...(je.get('') || [])]
  return [zeigen.length && `Noch zu tun: ${reihe(zeigen.map(([t, x]) => `${t} (${zaehlt(x, h)})`))}.`, rest.length && `${zeigen.length ? 'Außerdem noch nicht erledigt' : 'Noch nicht erledigt'}: ${zaehlt(rest, h)}.`].filter(Boolean).join(' ')
}

/**
 * Die Antwort des Hauses in Dingen statt in « Stellen » und « Sachen ». Ersetzt wird nur die allgemeine oder fehlende Antwort ; eine, die ihre Dinge schon nennt, bleibt
 * und bekommt nur das Dringendste dazu, wenn etwas blockiert ist.
 * Der Zwilling ist ausgenommen : die Seite legt seinen Räumen noch Abläufe und Signale dazu und zählt sie selbst.
 * @param {string} antwort  die Antwort der App ; @param {object[]} zahl  was die Räume zählen, jedes einmal
 */
export function antwortMitDingen(antwort, zahl, h) {
  if (h === 'zwilling') return antwort
  const da = new Set(), einmal = zahl.filter((o) => !da.has(o.id) && da.add(o.id))
  const x = einmal.filter((o) => o.zustand === 'blockiert'), w = einmal.filter((o) => o.zustand === 'offen')
  if (antwort && !/^An \d+ Stellen? geht es nicht weiter|^\d+ Sachen? (ist|sind) noch offen/.test(antwort)) { const z = zuerst(x, h); return z ? `${punkt(antwort)} ${z}` : antwort }
  return [x.length && `Geht nicht weiter: ${zaehlt(x, h)}.`, zuerst(x, h), zuTun(w, h)].filter(Boolean).join(' ') || antwort
}
