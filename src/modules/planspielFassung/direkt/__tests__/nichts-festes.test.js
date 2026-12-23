// R3 (contrat du direct, règle 1) : aucune date, semaine, adresse, plaque ni cas choisi à la main dans un Teil ou un Bauer. Les commentaires ne comptent pas.
import { describe, it, expect } from 'vitest'
const DATEIEN = { ...import.meta.glob('../teile/*.js', { query: '?raw', import: 'default', eager: true }), ...import.meta.glob('../bauer/*.js', { query: '?raw', import: 'default', eager: true }) }
const REGELN = [
  ['Tag', /\b20\d{2}-\d{2}-\d{2}\b/], ['Tag', /\b\d{2}\.\d{2}\.20\d{2}\b/], ['Woche', /\bKW ?\d{1,2}\b/], ['eigene Uhr statt K.jetzt', /new Date\(\)/],
  ['E-Mail', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i], ['Kennzeichen', /\b[A-ZÄÖÜ]{1,3}-[A-Z]{1,2} ?\d{2,4}\b/], ['maskierter Fall', /‹[A-ZÄÖÜ]+-/],
]
/** Le code sans ses commentaires ; « :// » dans une adresse n'en ouvre pas un. */
const nackt = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1')
export const festes = (t) => nackt(t).split('\n').flatMap((z, i) => REGELN.filter(([, r]) => r.test(z)).map(([n, r]) => `Zeile ${i + 1}: ${n} „${r.exec(z)[0]}“`))

describe('planspielFassung · direkt · nichts Festes', () => {
  it('findet, was es finden soll, und nur das', () => {
    expect(festes("const a = '2026-12-22', b = 'KW 52'").length).toBe(2); expect(festes("x === '‹ORT-1a2b›'").length).toBe(1); expect(festes("const p = 'KA-AB 123', m = 'a.b@c.de', t = new Date()").length).toBe(3)
    expect(festes("// 22.12.2026\n/* KW 52 */ const k = 'KW ' + K.kw, d = new Date(K.jetzt)")).toEqual([])
  })
  it.each(Object.entries(DATEIEN))('%s', (_pfad, text) => { expect(festes(text)).toEqual([]) })
})
