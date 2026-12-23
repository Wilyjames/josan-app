// Verdeckt ist nicht gesperrt. Die Seite malt ohne das Recht auf Beträge „••• €“, aber der Betrag läge weiter in ihren Daten und wäre im Browser lesbar.
// Darum geht jedes Paket erst durch diese Datei, BEVOR es zur Seite geht. Sie legt auch hinein, wer davor sitzt (Z_profil.ich, siehe ich.js).
//   fuerProfil({ d1, d2, d3 }, 'el')  →  neue Blöcke ; die Eingabe bleibt unverändert ; mit dem Recht auf Beträge bleibt jeder Betrag
// Texte: dieselbe Regel wie seite/teile/c2-malen.js. Zahlenfelder: nur das Vorzeichen bleibt (1, 0, −1), damit die Seite weiter weiß,
// OB etwas gebucht oder ein Preis hinterlegt ist, und nicht fälschlich „fehlt“ sagt. Kilometer, Stunden, Mengen und Quoten bleiben.
import { ALLE_SEITEN, ichVonSeite } from './ich.js'

const EURO = /[−-]?\d[\d.]*(?:,\d+)?\s?€/g
// Die Sätze einer Tankanfrage (planspiel1215/lesen/innen/modell1222/domaenen/kraftstoff.js, „geplant“ und „getan“)
const TANK = /Fahrt (?:am \d|ohne Datum)[^"]*?Vorschlag \d/, EURO_TANK = /(Vorschlag |Freigegeben: )?[−-]?\d[\d.]*(?:,\d+)?\s?€/g
// Felder, die immer ein Betrag sind, wo auch immer ein Bauer sie morgen hinlegt
const FELD = /^(?:preis|betrag|miete|kaution|umsatz|budget|stundensatz|kmSatz)|(?:Preis|Betrag|Miete|Satz|Euro|Eur|EurL)$|^kosten(?:Monat|Nacht|Tag)$|^preisPro/
// Sätze der App über Kosten: gleiche Worte wie ohneEuro in seite/kosten.js
const satzOhne = (t) => (typeof t === 'string' ? t.replace(/[−-]?\d[\d.]*(,\d+)?\s*€/g, 'Betrag verdeckt:') : t)
const zeichen = (v) => (typeof v === 'number' ? Math.sign(v) : v)
const felder = (o, namen) => { const neu = { ...o }; for (const n of namen) if (n in neu) neu[n] = zeichen(neu[n]); return neu }
const arten = (l) => (Array.isArray(l) ? l.map(([name, v, ...rest]) => [name, zeichen(v), ...rest]) : l)
const stellen = (z, wo) => z.map((v, i) => (wo.includes(i) ? zeichen(v) : v))

/** Jeder Text und jedes Feld, das ein Betrag ist ; Schlüssel sind Kennungen und bleiben. tank: Die Beträge einer Tankanfrage bleiben. */
export function texteOhne(x, tank = false, inTank = false) {
  if (typeof x === 'string') return !x.includes('€') ? x : inTank ? x.replace(EURO_TANK, (m, vor) => (vor ? m : '••• €')) : x.replace(EURO, '••• €')
  if (Array.isArray(x)) return x.map((y) => texteOhne(y, tank, inTank))
  if (x && typeof x === 'object') {
    // ein Ding der Stadt: Nur wenn einer seiner Sätze die Fahrt einer Anfrage nennt, gehören seine Beträge zum Tankgeld
    const hier = inTank || (tank && Object.values(x).some((v) => (typeof v === 'string' ? TANK.test(v) : Array.isArray(v) && v.some((w) => typeof w === 'string' && TANK.test(w)))))
    return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, typeof v === 'number' && FELD.test(k) ? zeichen(v) : texteOhne(v, tank, hier)]))
  }
  return x
}

const vertragOhne = (v) => ({
  ...felder(v, ['summe', 'verbraucht', 'budget', 'kosten']),
  ...(v.preis ? { preis: felder(v.preis, Object.keys(v.preis)) } : {}), ...(v.arten ? { arten: arten(v.arten) } : {}),
  ...(v.warum ? { warum: satzOhne(v.warum) } : {}),
  ...(v.pos ? { pos: v.pos.map((p) => stellen(p, [3])) } : {}),
})
/** Zeile eines Projekts oder einer Baustelle: Kosten, Erlös, Ergebnis · [Vertrag, Soll-Std., Ist-Std., Anteil] · Kosten je Art */
const buchOhne = (z) => stellen(z, [2, 3, 4]).map((v, i) => (i === 8 && Array.isArray(v) ? stellen(v, [0]) : i === 9 ? arten(v) : i === 7 ? satzOhne(v) : v))

/** Betriebswert in Euro: Ob App und Standard verschieden sind, bleibt erkennbar (1 und 2), der Preis nicht. */
const wertOhne = (z) => z.map((v, i) => (i === 8 && v?.e === '€' ? { ...v, app: zeichen(v.app), std: v.std != null && v.app != null && v.std !== v.app ? 2 : zeichen(v.std) } : v))

/** Kürzel der Seite → sieht dieses Profil Beträge? (das Recht der App, siehe ich.js) */
export const siehtBetraege = (k) => ichVonSeite(k).geld

/** @param wer Kürzel der Seite ('el') oder das Ergebnis von ichVon(profil) */
export function fuerProfil({ d1, d2, d3 }, wer) {
  const ich = typeof wer === 'string' ? ichVonSeite(wer) : wer
  const mitIch = (z) => (z ? { ...z, profil: { ...(z.profil || {}), liste: (z.profil && z.profil.liste) || ALLE_SEITEN.map((k) => [k, null]), ich } } : z)
  if (ich.geld) return { d1, d2, d3: mitIch(d3) }
  const c = d2?.m?.kosten?.c, kern = d3?.kern, betr = d3?.betr
  const c2 = c && { ...c, ...(c.g ? { g: felder(c.g, ['vertraege', 'kostenBekannt', 'kosten', 'erloes', 'ergebnis']) } : {}), ...(c.p ? { p: c.p.map(buchOhne) } : {}), ...(c.b ? { b: c.b.map(buchOhne) } : {}), ...(c.w ? { w: satzOhne(c.w) } : {}), ...(c.lohn ? { lohn: satzOhne(c.lohn) } : {}) }
  const kern2 = kern && {
    ...kern, ...(kern.tarif ? { tarif: felder(kern.tarif, ['preis', 'kmSatz']) } : {}), ...(kern.vertrag ? { vertrag: kern.vertrag.map(vertragOhne) } : {}),
    // aus dem Teil „kosten“: letzter bezahlter Preis je Nacht ; Schätzung gegen Ausgabe ist ein Vergleich von Beträgen, null heißt auf der Seite „Beträge sieht die Geschäftsführung“
    ...(kern.nacht ? { nacht: kern.nacht.map((z) => stellen(z, [1])) } : {}), ...(kern.vergleich ? { vergleich: { fahrt: null, nacht: null } } : {}),
  }
  const b2 = texteOhne(c2 ? { ...d2, m: { ...d2.m, kosten: { ...d2.m.kosten, c: c2 } } } : d2, ich.tank)
  const b3 = texteOhne({ ...d3, ...(kern2 ? { kern: kern2 } : {}), ...(betr?.w ? { betr: { ...betr, w: betr.w.map(wertOhne) } } : {}) }, ich.tank)
  // „zeit“ : Beträge einer Tankanfrage stehen dort als Zahlen in einer Liste, kein Feldname verrät sie ; „bett“ zählt nur Entscheidungen (mitPreis ist eine Anzahl)
  if (b3.zeit) b3.zeit = { ...b3.zeit, bett: d3.zeit.bett, ...(ich.tank ? {} : { tank: null, nichtGelesen: { ...b3.zeit.nichtGelesen, tank: 'für dein Profil nicht sichtbar' } }) }
  return { d1: texteOhne(d1, ich.tank), d2: b2, d3: d3 ? mitIch(b3) : d3 }
}
