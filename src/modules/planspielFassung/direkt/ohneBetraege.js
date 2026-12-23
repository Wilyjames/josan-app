// Verdeckt ist nicht gesperrt. Die Seite malt außerhalb der Geschäftsführung „••• €“, aber der Betrag läge weiter in ihren Daten und wäre im Browser lesbar.
// Darum geht das Paket eines Profils ohne Recht auf Beträge erst durch diese Datei, BEVOR es in die Ablage der Seite kommt.
//   fuerProfil({ d1, d2, d3 }, 'el')  →  neue Blöcke ; die Eingabe bleibt unverändert, für 'gf' kommt sie unberührt zurück
// Texte: dieselbe Regel wie seite/teile/c2-malen.js. Zahlenfelder: nur das Vorzeichen bleibt (1, 0, −1), damit die Seite weiter weiß,
// OB etwas gebucht oder ein Preis hinterlegt ist, und nicht fälschlich „fehlt“ sagt. Kilometer, Stunden, Mengen und Quoten bleiben.
const EURO = /[−-]?\d[\d.]*(?:,\d+)?\s?€/g
// Sätze der App über Kosten: gleiche Worte wie ohneEuro in seite/kosten.js
const satzOhne = (t) => (typeof t === 'string' ? t.replace(/[−-]?\d[\d.]*(,\d+)?\s*€/g, 'Betrag verdeckt:') : t)
const zeichen = (v) => (typeof v === 'number' ? Math.sign(v) : v)
const felder = (o, namen) => { const neu = { ...o }; for (const n of namen) if (n in neu) neu[n] = zeichen(neu[n]); return neu }
const arten = (l) => (Array.isArray(l) ? l.map(([name, v, ...rest]) => [name, zeichen(v), ...rest]) : l)
const stellen = (z, wo) => z.map((v, i) => (wo.includes(i) ? zeichen(v) : v))

/** Jeder Text, auch in Schlüsseln nicht: Schlüssel sind Kennungen. */
export function texteOhne(x) {
  if (typeof x === 'string') return x.includes('€') ? x.replace(EURO, '••• €') : x
  if (Array.isArray(x)) return x.map(texteOhne)
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, texteOhne(v)]))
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

export const siehtBetraege = (k) => k === 'gf'

export function fuerProfil({ d1, d2, d3 }, k) {
  if (siehtBetraege(k)) return { d1, d2, d3 }
  const c = d2?.m?.kosten?.c, kern = d3?.kern, betr = d3?.betr
  const c2 = c && { ...c, ...(c.g ? { g: felder(c.g, ['vertraege', 'kostenBekannt', 'kosten', 'erloes', 'ergebnis']) } : {}), ...(c.p ? { p: c.p.map(buchOhne) } : {}), ...(c.b ? { b: c.b.map(buchOhne) } : {}), ...(c.w ? { w: satzOhne(c.w) } : {}), ...(c.lohn ? { lohn: satzOhne(c.lohn) } : {}) }
  const kern2 = kern && {
    ...kern, ...(kern.tarif ? { tarif: felder(kern.tarif, ['preis', 'kmSatz']) } : {}), ...(kern.vertrag ? { vertrag: kern.vertrag.map(vertragOhne) } : {}),
    // aus dem Teil „kosten“: letzter bezahlter Preis je Nacht ; Schätzung gegen Ausgabe ist ein Vergleich von Beträgen, null heißt auf der Seite „Beträge sieht die Geschäftsführung“
    ...(kern.nacht ? { nacht: kern.nacht.map((z) => stellen(z, [1])) } : {}), ...(kern.vergleich ? { vergleich: { fahrt: null, nacht: null } } : {}),
  }
  const b2 = texteOhne(c2 ? { ...d2, m: { ...d2.m, kosten: { ...d2.m.kosten, c: c2 } } } : d2)
  const b3 = texteOhne({ ...d3, ...(kern2 ? { kern: kern2 } : {}), ...(betr?.w ? { betr: { ...betr, w: betr.w.map(wertOhne) } } : {}) })
  return { d1: texteOhne(d1), d2: b2, d3: b3 }
}
