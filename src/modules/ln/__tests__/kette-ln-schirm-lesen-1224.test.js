// JUMEAU-3 · 24.12 : la « Kette der Stunde » des Ziele dit au maillon 5 ce que dit l'écran LN (clé fix:kette_ln_schirm_1223, celle de K2).
import { describe, it, expect, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { _readFromFuerBank } from '../../../data/backendFlag.js'
import { emptyBlock } from '../../../lib/woche.js'
import { leereZeile } from '../../einsatzsteuerung/logic.js'
import { ketteWahrMessen } from '../../zwillingRegler/kettePremium/wahrheit.js'
import { wochenWieLnSchirm } from '../ketteLnSchirmLesen1224.js'

// une semaine inventée : une Baustelle, Montag à Mittwoch, une personne, 7,5 Std. par jour
const TAG = '05.01-11.01.26'
function woche() {
  const b = emptyBlock(), z = leereZeile(); b.pers = [z]
  for (const d of [0, 1, 2]) { b.titles[d] = 'Probeheim'; Object.assign(b.days[d], { uhrzeit: '07:00-15:00', anr: 'A-0', kunde: 'Kunde', status: 'Erfolgreich', ln: '' }); z.perDay[d] = { ...z.perDay[d], funktion: '150 SA', gemeldet: 'Person 0' } }
  return { tag: TAG, monday: '2026-01-05T11:00:00.000Z', blocks: [b] }
}
const LN = { [`${TAG}|0|0`]: { st: 'geprueft' }, [`${TAG}|0|1`]: { st: 'hochgeladen', fileId: 'x' } }
const lesen = { sGet: async () => null, dokumente: async () => [] }
const durch = (w) => Object.fromEntries(w.blocks[0].pers.map(() => [`${TAG}_person 0`, { schichten: { 'b0:t0:p0': { st: 'durchgefuehrt' }, 'b0:t1:p0': { st: 'durchgefuehrt' }, 'b0:t2:p0': { st: 'durchgefuehrt' } } }]))
const glied5 = (w) => ketteWahrMessen([w], { von: '2026-01-05', bis: '2026-01-11', durch: durch(w), ist: {}, anwesen: {}, ln: LN }).summe[5]
afterEach(() => _readFromFuerBank({}))

describe('Kette der Stunde · maillon 5 = écran LN', () => {
  it('clé éteinte : les semaines lues, le même objet', async () => {
    const w = [woche()]; expect(await wochenWieLnSchirm(w, LN, lesen)).toBe(w)
  })
  it('clé allumée : un LN « geprüft » est prouvé ; « hochgeladen » attend encore', async () => {
    _readFromFuerBank({ 'fix:kette_ln_schirm_1223': 'an' })
    const vor = glied5(woche()); expect(vor.ja).toBe(0); expect(vor.offen).toBeGreaterThan(0)   // l'état brut : rien de prouvé
    const [w] = await wochenWieLnSchirm([woche()], LN, lesen)
    expect(w.blocks[0].days.slice(0, 3).map((D) => D.ln)).toEqual(['X', '', ''])
    const nach = glied5(w); expect(nach.ja).toBe(7.5); expect(nach.offen).toBe(15); expect(nach.nein).toBe(0)
  })
  it('pas lu : rien n\'est changé, rien n\'est inventé', async () => {
    _readFromFuerBank({ 'fix:kette_ln_schirm_1223': 'an' })
    const w = [woche()]; expect(await wochenWieLnSchirm(w, null, lesen)).toBe(w); expect(await wochenWieLnSchirm(null, LN, lesen)).toBe(null)
    const [x] = await wochenWieLnSchirm([woche()], LN, { sGet: async () => { throw new Error('weg') }, dokumente: async () => { throw new Error('weg') } })
    expect(x.blocks[0].days[0].ln).toBe('X')   // Stammdaten et Dokumente tombés : sans eux, comme le Leitstand
  })
  it('le crochet de la Kette der Stunde passe par la règle', () => {
    const t = readFileSync(new URL('../../zwillingRegler/stundenKetteLaden.js', import.meta.url), 'utf8')
    expect(t).toMatch(/r\.weeks = await wochenWieLnSchirm\(r\.weeks, r\.lnState\)/)
  })
})
