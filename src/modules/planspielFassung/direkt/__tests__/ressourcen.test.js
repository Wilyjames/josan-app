import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { betroffen, laufen, teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { RESSOURCEN_SCHLUESSEL, RESSOURCEN_TABELLEN, namenAus, spaeter, unterschied } from '../ressourcen.js'
import { teil, RESS_HAEUSER } from '../teile/ressourcen.js'

const Q = { name: 'quellen', braucht: [], liefert: ['Q', 'I', 'IQ'], tabellen: ['app_state#plan:*'], rechne: async () => ({}) }
const bau = { name: 'bau', braucht: ['Q'], liefert: ['BAU'], tabellen: ['spaeter:app_state#state:fuhrpark'], rechne: async () => ({}) }
const ding = (id, mehr = {}) => ({ id, name: id, zustand: 'ok', links: [], ...mehr })
const RESS = (o) => ({ fuhrpark: { m: { objekte: o } } })
const kontext = (innenLesen) => { const K = kontextNeu({ jetzt: Date.UTC(2026, 11, 23, 9) }); for (const [k, v] of Object.entries({ Q: { q: 1 }, IQ: { iq: 1 }, I: { innenLesen } })) K.werte.set(k, v); return K }

describe('planspielFassung · direkt · ressourcen', () => {
  it('Fahrzeug, Fahrt, Bett, Material und Kraftstoff rechnen sofort nur diesen Teil; Quellen und das langsame „bau“ bleiben', () => {
    for (const k of Object.values(RESSOURCEN_SCHLUESSEL).flat()) expect([...betroffen([Q, teil, bau], namenAus({ key: 'state:' + k }))], k).toEqual(['ressourcen'])
    expect([...betroffen([Q, teil, bau], namenAus({ key: 'state:eventlog' }))]).toEqual([])
    expect([...betroffen([Q, teil, bau], namenAus({}))].sort()).toEqual(['quellen', 'ressourcen', 'bau'].sort())   // Signal ohne Schlüssel : alles
  })
  it('zweiter Schritt: „spaeter:“ trifft nur den langsamen Teil, und nie sich selbst noch einmal', () => {
    const n = namenAus({ key: 'state:fuhrpark' }), z = spaeter(n); expect(z).toEqual(['spaeter:app_state#state:fuhrpark']); expect([...betroffen([Q, teil, bau], z)]).toEqual(['bau']); expect(spaeter(z)).toEqual([])
  })
  it('acht Häuser, mit Tag und Profil der Lesung; ein Haus, das nicht lesbar ist, sagt es, die anderen bleiben', async () => {
    const rufe = [], K = kontext(async (ref, o) => { rufe.push([ref, o.heute, o.profil]); if (ref.domaene === 'material') throw new Error('nicht gelesen'); return { art: 'innen', modell: { titel: ref.domaene, objekte: [1, 2], modell1222: { objekte: [ding('a')] } } } })
    expect(teilFehler(teil)).toEqual([]); const { RESS: r } = await teil.rechne(K)
    expect(Object.keys(r)).toEqual([...RESS_HAEUSER]); expect(rufe.every((x) => x[1] === '2026-12-23' && x[2] === 'chefin')).toBe(true); expect(rufe.map((x) => x[0])).toContainEqual({ domaene: 'profil', ziel: 'einsatzleiter' })
    expect(r.material).toEqual({ fehler: 'nicht gelesen' }); expect(r.fuhrpark).toMatchObject({ art: 'innen', alt: { titel: 'fuhrpark', n: 2 } })
  })
  it('kein Haus lesbar: der Teil ist „fehler“, RESS wird nicht als leer geliefert', async () => {
    const K = kontext(async () => { throw new Error('Netz weg') }), { bericht } = await laufen(K, [{ ...teil, braucht: [] }]); expect(bericht[0]).toMatchObject({ zustand: 'fehler' }); expect(bericht[0].grund).toMatch(/Netz weg/); expect(K.werte.has('RESS')).toBe(false)
  })
  it('Unterschied: was anders, neu und weg ist, und welche Menschen und Baustellen es trifft', () => {
    const alt = RESS([ding('fahrzeug:1', { links: ['mitarbeiter:a', { id: 'baustelle:X' }] }), ding('fahrzeug:2', { links: ['mitarbeiter:b'] }), ding('fahrzeug:3', { links: ['mitarbeiter:z'] })])
    const neu = RESS([ding('fahrzeug:1', { zustand: 'blockiert', links: ['mitarbeiter:c'] }), ding('fahrzeug:3', { links: ['mitarbeiter:z'] }), ding('panne:9')])
    const u = unterschied(alt, neu); expect(u.haeuser).toEqual({ fuhrpark: [{ id: 'fahrzeug:1', art: 'anders' }, { id: 'panne:9', art: 'neu' }, { id: 'fahrzeug:2', art: 'weg' }] }); expect(u.mitarbeiter.sort()).toEqual(['a', 'b', 'c']); expect(u.baustellen).toEqual(['X'])
    expect(unterschied(neu, neu)).toEqual({ haeuser: {}, mitarbeiter: [], baustellen: [] }); expect(unterschied(null, neu)).toBe(null)
    expect(unterschied(alt, { fuhrpark: { fehler: 'nicht gelesen' } }).haeuser).toEqual({})   // nicht gelesen ist nicht „weg“
  })
  it('jeder erklärte Name ist ein Schlüssel des Signals, keine Tabelle ohne Echtzeit', () => {
    expect(RESSOURCEN_TABELLEN.every((n) => /^app_state#state:[a-z0-9_]+$/.test(n))).toBe(true); expect(new Set(RESSOURCEN_TABELLEN).size).toBe(RESSOURCEN_TABELLEN.length)
    expect(readFileSync('src/supabase.js', 'utf8')).toMatch(/table: "app_state_signal"/)
  })
})
