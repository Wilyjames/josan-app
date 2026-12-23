// Verdeckt ist nicht gesperrt. Die Seite malt außerhalb der Geschäftsführung „••• €“, aber der Betrag läge weiter in ihren Daten und wäre im Browser lesbar.
// Darum geht das Paket eines Profils ohne Recht auf Beträge erst durch diese Datei, BEVOR es in die Ablage der Seite kommt.
//   fuerProfil({ d1, d2, d3 }, 'el')  →  neue Blöcke ; die Eingabe bleibt unverändert, für 'gf' kommt sie unberührt zurück
// Texte: dieselbe Regel wie seite/teile/c2-malen.js. Zahlenfelder: nur das Vorzeichen bleibt (1, 0, −1), damit die Seite weiter weiß,
// OB etwas gebucht oder ein Preis hinterlegt ist, und nicht fälschlich „fehlt“ sagt. Kilometer, Stunden, Mengen und Quoten bleiben.
const EURO = /[−-]?\d[\d.]*(?:,\d+)?\s?€/g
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
  ...(v.pos ? { pos: v.pos.map((p) => stellen(p, [3])) } : {}),
})
/** Zeile eines Projekts oder einer Baustelle: Kosten, Erlös, Ergebnis · [Vertrag, Soll-Std., Ist-Std., Anteil] · Kosten je Art */
const buchOhne = (z) => stellen(z, [2, 3, 4]).map((v, i) => (i === 8 && Array.isArray(v) ? stellen(v, [0]) : i === 9 ? arten(v) : v))

/** Betriebswert in Euro: Ob App und Standard verschieden sind, bleibt erkennbar (1 und 2), der Preis nicht. */
const wertOhne = (z) => z.map((v, i) => (i === 8 && v?.e === '€' ? { ...v, app: zeichen(v.app), std: v.std != null && v.app != null && v.std !== v.app ? 2 : zeichen(v.std) } : v))

export const siehtBetraege = (k) => k === 'gf'

export function fuerProfil({ d1, d2, d3 }, k) {
  if (siehtBetraege(k)) return { d1, d2, d3 }
  const b2 = texteOhne(d2), b3 = texteOhne(d3), c = b2?.m?.kosten?.c, kern = b3?.kern
  if (c) {
    if (c.g) c.g = felder(c.g, ['vertraege', 'kostenBekannt', 'kosten', 'erloes', 'ergebnis'])
    for (const l of ['p', 'b']) if (c[l]) c[l] = c[l].map(buchOhne)
  }
  if (kern?.tarif) kern.tarif = felder(kern.tarif, ['preis'])
  if (kern?.vertrag) kern.vertrag = kern.vertrag.map(vertragOhne)
  if (b3?.betr?.w) b3.betr.w = b3.betr.w.map(wertOhne)
  return { d1: texteOhne(d1), d2: b2, d3: b3 }
}
