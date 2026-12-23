import { describe, it, expect, afterEach } from 'vitest'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { emptyBlock, weekEinsaetze } from '../../../../lib/woche.js'
import { leereZeile } from '../../../einsatzsteuerung/logic.js'
import { wochenMitLnSchirm, ketteLnSchirmAn } from '../../../ln/ketteLnSchirm1223.js'
import { schichtWeg } from '../../../zwillingRegler/kettePremium/wahrheit.js'
import { lnGeldWoche, rechnungenZaehlen, lnAbweichungen } from '../lnGeldRechnen.js'
import { teil } from '../teile/lnGeld.js'
import { teilFehler } from '../lauf.js'

// une semaine inventée : deux Baustellen, Montag à Mittwoch, une personne chacune, 7,5 Std.
const TAG = '05.01-11.01.26', HEUTE = '2026-01-07'
function woche(kreuze = {}) {
  const blocks = ['Probeheim', 'Testdorf'].map((name, bi) => {
    const b = emptyBlock(), z = leereZeile(); b.pers = [z]
    for (const d of [0, 1, 2]) { b.titles[d] = name; Object.assign(b.days[d], { uhrzeit: '07:00-15:00', anr: `A-${bi}`, kunde: 'Kunde', status: 'Erfolgreich', ln: kreuze[`${bi}|${d}`] || '' }); z.perDay[d] = { ...z.perDay[d], funktion: '150 SA', gemeldet: `Person ${bi}` } }
    return b
  })
  return { tag: TAG, monday: '2026-01-05T11:00:00.000Z', blocks }
}
const k = (bi, d) => `${TAG}|${bi}|${d}`
const REG = (mehr = {}) => ({ rows: [{ nr: 'UE-1', anr: 'A-0', status: 'offen', faellig: '2026-01-02', netto: 1, eingNetto: 0, ...mehr }] })
const an = (x) => _readFromFuerBank(x ? { 'fix:kette_ln_schirm_1223': 'an' } : {})
const wege = (w, lnState) => { const m = new Map(); for (const e of weekEinsaetze(w)) if (e.name) m.set(`schicht:${e.block}-${e.tag}`, schichtWeg({ ...e, unbestaetigt: false }, TAG, { ln: lnState, ist: { [e.id]: { von: '07:00', bis: '15:00' } } })[5] === 'ja'); return m }
afterEach(() => _readFromFuerBank({}))

describe('planspielFassung · direkt · lnGeld', () => {
  it('hat die Form des Vertrags', () => expect(teilFehler(teil)).toEqual([]))

  it('sagt je Schicht, was der LN-Schirm sagt', () => {
    const ln = { [k(0, 0)]: { st: 'geprueft' }, [k(0, 1)]: { st: 'hochgeladen', fileId: 'x' }, [k(1, 0)]: { st: 'abgelehnt' } }
    const g = lnGeldWoche(woche(), { lnState: ln, dokumente: [], rechnreg: REG(), zuordnung: {}, heute: HEUTE }), s = Object.fromEntries(g.schichten.map((x) => [x.id, x.ln]))
    expect(s).toEqual({ 'schicht:0-0': 'akzeptiert', 'schicht:0-1': 'eingereicht', 'schicht:0-2': 'angefordert', 'schicht:1-0': 'abgelehnt', 'schicht:1-1': 'angefordert', 'schicht:1-2': 'angefordert' })
    expect(g.nachgewiesen.schichten).toBe(1); expect(g.nachgewiesen.stunden).toBeGreaterThan(0); expect(g.nichtGelesen).toEqual([])
  })

  it('zählt nach der Uhrzeit des Durchlaufs, nie nach der Uhr des Geräts', () => {
    _readFromFuerBank({ 'fix:ein_fenster_1222': 'an' }); const vorbei = (heute, uhr) => lnGeldWoche(woche(), { lnState: { [k(0, 0)]: { st: 'geprueft' } }, dokumente: [], heute, uhr }).nachgewiesen.stundenVorbei
    expect(vorbei('2026-01-05', '08:00')).toBe(0); expect(vorbei('2026-01-05', '15:01')).toBeGreaterThan(0); expect(vorbei('2026-01-06', '00:30')).toBe(vorbei('2026-01-05', '15:01'))
  })

  it('nicht gelesen ist nie 0', () => {
    const g = lnGeldWoche(woche(), { heute: HEUTE }); expect(g.nachgewiesen).toBe(null); expect(g.berechnet).toBe(null); expect(g.nichtGelesen).toEqual(['Leistungsnachweise', 'Dokumente', 'Rechnungsausgang'])
    expect(g.schichten.every((s) => s.lnText === 'nicht gelesen' && s.rechnungText === 'nicht gelesen' && s.belegt === null)).toBe(true); expect(rechnungenZaehlen(null, {}, HEUTE)).toBe(null); expect(lnAbweichungen(g, new Map())).toBe(null)
  })

  it('folgt der Rechnung: vorgeschlagen, zugeordnet, überfällig, bezahlt', () => {
    const q = { lnState: {}, dokumente: [], zuordnung: {}, heute: HEUTE }, eins = (w, reg, z = {}) => lnGeldWoche(w, { ...q, rechnreg: reg, zuordnung: z }).schichten[0]
    expect(eins(woche(), REG()).rechnung).toBe('vorschlag')
    const w = woche(); w.blocks[0].rechnr = 'UE-1'; expect(eins(w, REG())).toMatchObject({ rechnung: 'zugeordnet', nr: 'UE-1', zahlung: 'ueberfaellig' })
    expect(eins(w, REG({ faellig: '2026-02-01' })).zahlung).toBe('offen'); expect(eins(w, REG({ status: 'bezahlt' })).rechnungText).toBe('Rechnung bezahlt'); expect(eins(woche(), { rows: [] }).rechnungText).toBe('keine Rechnung')
    expect(rechnungenZaehlen({ rows: [...REG().rows, ...REG().rows, { nr: 'UE-2', status: 'storniert' }] }, {}, HEUTE)).toEqual({ bezahlt: 0, offen: 0, ueberfaellig: 1, storniert: 1 })
  })

  it('gibt keinen Betrag und keinen Namen heraus', () => { const w = woche(); w.blocks[0].rechnr = 'UE-1'; expect(JSON.stringify(lnGeldWoche(w, { lnState: {}, dokumente: [], rechnreg: REG({ netto: 98765, eingNetto: 98765, brutto: 98765 }), zuordnung: {}, heute: HEUTE }))).not.toMatch(/98765|Person/) })
})

describe('fix:kette_ln_schirm_1223', () => {
  const faelle = [
    ['angenommen ohne Kreuz', woche(), { [k(0, 0)]: { st: 'geprueft' } }],
    ['per WhatsApp und Excel', woche(), { [k(0, 0)]: { st: 'whatsapp' }, [k(1, 0)]: { st: 'excel' } }],
    ['Kreuz, aber nur eingereicht', woche({ '0|0': 'X' }), { [k(0, 0)]: { st: 'hochgeladen', fileId: 'x' } }],
    ['Kreuz, aber abgelehnt', woche({ '0|0': 'X' }), { [k(0, 0)]: { st: 'abgelehnt' } }],
    ['ganzer Kasten angenommen', woche(), { [`${TAG}|1|box`]: { bestaetigt: true, ts: '2026-01-07T08:00:00.000Z' } }],
  ]
  it.each(faelle)('%s: Kette und LN-Schirm sagen dasselbe', (_, w, ln) => {
    const LG = lnGeldWoche(w, { lnState: ln, dokumente: [], heute: HEUTE })
    an(false); expect(lnAbweichungen(LG, wege(w, ln)).length).toBeGreaterThan(0)   // der Fehler ohne Schalter
    an(true); expect(lnAbweichungen(LG, wege(wochenMitLnSchirm([w], ln, null, [])[0], ln))).toEqual([])
  })
  it('AUS ist der Standard; die gelesene Woche wird nie verändert', () => {
    expect(ketteLnSchirmAn()).toBe(false); const w = woche(), vor = JSON.stringify(w); const [n] = wochenMitLnSchirm([w], { [k(0, 0)]: { st: 'geprueft' } }); expect(n.blocks[0].days[0].ln).toBe('X'); expect(JSON.stringify(w)).toBe(vor)
    expect(wochenMitLnSchirm(null, {})).toBe(null); expect(wochenMitLnSchirm([w], null)[0]).toBe(w)
  })
})
