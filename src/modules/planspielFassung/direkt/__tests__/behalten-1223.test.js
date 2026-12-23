// K10, 23.12.2026 — eine Lesung fällt: Fälle, Motoren und Kosten behalten den letzten Stand des Tages mit SEINER Uhr. Sonst gälte ein Fall als erledigt, nur weil er nicht gelesen wurde. Alles erfunden.
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { laufen, alleTeile } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { lesungFuerAutopilot } from '../autopilotLesung.js'
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'

const J = Date.UTC(2026, 0, 5, 9), M = 60000, warte = () => new Promise((r) => setTimeout(r, 0))
let aus = false, verbot = false, wert = 1, plaetze = ['a']
const teile = [
  { name: 'stand', behaelt: ['FOTO'], braucht: [], liefert: ['LIVE', 'FOTO'], tabellen: ['app_state#state:material'], rechne: async () => { await warte(); if (verbot) throw Object.assign(new Error('kein Recht'), { gesperrt: true }); if (aus) leseFehlerMelden('state:material', { status: 503, message: 'aus' }); else leseFehlerFrei('state:material'); return { LIVE: { n: aus ? 'KOPIE' : wert }, FOTO: aus ? 'KOPIE' : wert } } },
  { name: 'mitte', braucht: ['LIVE'], liefert: ['MITTE'], tabellen: [], rechne: async (K) => ({ MITTE: K.LIVE.n }) },
  { name: 'faelle', behaelt: true, braucht: ['MITTE'], liefert: ['FAELLE'], tabellen: [], rechne: async (K) => ({ FAELLE: { liste: [K.MITTE] } }) },
  { name: 'haus', braucht: [], liefert: ['D1'], tabellen: ['bau'], rechne: async () => ({ D1: [...plaetze] }) },
  { name: 'seite', braucht: ['D1'], gern: ['FAELLE', 'FOTO'], liefert: ['D2'], tabellen: [], rechne: async (K) => ({ D2: { f: K.werte.get('FAELLE') || null, foto: K.werte.get('FOTO') ?? null, plaetze: K.D1.length } }) },
]
const K0 = (min, alt = null) => kontextNeu({ jetzt: J + min * M, profil: 'chefin', alt }), von = (r, n) => r.bericht.find((e) => e.name === n)
beforeEach(() => { _leseFehlerVergessen(); aus = verbot = false; wert = 1; plaetze = ['a'] }); afterEach(() => _leseFehlerVergessen())

describe('was die Seite zeigt, bleibt mit seiner Uhr, wenn nur die Lesung fehlt', () => {
  it('Fälle und Foto bleiben, der lebende Stand fehlt, das Übrige wird neu gerechnet', async () => {
    const K1 = K0(0); await laufen(K1, teile); aus = true; plaetze = ['a', 'b']; const K2 = K0(20, K1), r = await laufen(K2, teile)
    expect(K2.werte.get('D2')).toEqual({ f: { liste: [1] }, foto: 1, plaetze: 2 }); expect(K2.werte.has('LIVE')).toBe(false); expect(K2.werte.has('MITTE')).toBe(false)
    expect([K2.zeiten.get('FAELLE'), K2.zeiten.get('FOTO'), K2.zeiten.get('D2')]).toEqual([J, J, J + 20 * M]); expect(K2.gehalten.get('FAELLE')).toEqual(K2.gehalten.get('FOTO')); expect(K2.gehalten.get('FAELLE').length).toBe(1)
    expect(von(r, 'faelle')).toMatchObject({ zustand: 'fertig', kopie: ['state:material'], gehalten: { seit: J } }); expect(von(r, 'stand')).toMatchObject({ zustand: 'fehler', kopie: ['state:material'] }); expect(von(r, 'mitte').zustand).toBe('ausgelassen')
  })
  it('auch beim zweiten Mal, und nach der Rückkehr ist alles frisch', async () => {
    const K1 = K0(0); await laufen(K1, teile); aus = true; const K2 = K0(20, K1); await laufen(K2, teile); const K3 = K0(21, K2); await laufen(K3, teile, { tabellen: ['app_state#state:material'] })
    expect(K3.werte.get('FAELLE')).toEqual({ liste: [1] }); expect(K3.zeiten.get('FAELLE')).toBe(J)
    aus = false; wert = 2; const K4 = K0(22, K3); await laufen(K4, teile, { tabellen: ['app_state#state:material'] })
    expect(K4.werte.get('D2')).toEqual({ f: { liste: [2] }, foto: 2, plaetze: 1 }); expect([K4.gehalten.size, K4.nurKopie.size, K4.zeiten.get('FAELLE')]).toEqual([0, 0, J + 22 * M])
  })
  it('ohne Stand davor, von gestern oder ohne Recht: nichts wird behalten', async () => {
    aus = true; const K1 = K0(0); await laufen(K1, teile); expect(K1.werte.get('D2')).toEqual({ f: null, foto: null, plaetze: 1 }); aus = false
    const K2 = K0(1); await laufen(K2, teile); aus = true; const K3 = K0(24 * 60, K2); await laufen(K3, teile); expect([K3.werte.get('D2').f, K3.gehalten.size]).toEqual([null, 0])
    aus = false; const K4 = K0(2); await laufen(K4, teile); aus = true; const K5 = K0(3, K4); await laufen(K5, teile); verbot = true; const K6 = K0(4, K5); await laufen(K6, teile)
    expect(K6.werte.get('D2')).toEqual({ f: null, foto: null, plaetze: 1 }); expect([K6.gehalten.size, K6.nurKopie.size]).toEqual([0, 0])
  })
  it('die Teile des Hauses: der lebende Stand der App wird nie behalten, was Plätze nennt auch nicht', async () => {
    const { teile: alle } = await alleTeile(), b = Object.fromEntries(alle.filter((t) => t.behaelt).map((t) => [t.name, t.behaelt]))
    expect(b.appstand).toEqual(['APPSTAND']); expect(b.faelle).toBe(true); for (const t of alle.filter((x) => x.behaelt)) expect([t.name, t.braucht.includes('KENN') || t.braucht.includes('D1')]).toEqual([t.name, false])
  })
  it('der Autopilot entscheidet nichts auf behaltenen Werten: das Wort steht in seiner Liste', async () => {
    const o = { braucht: { D2: 'Stand der Seite' }, gutVon: {} }, K1 = K0(0); await laufen(K1, teile); expect(lesungFuerAutopilot(K1, teile, o).fehlt).toEqual([])
    aus = true; const K2 = K0(20, K1); await laufen(K2, teile); expect(lesungFuerAutopilot(K2, teile, o).fehlt).toEqual(expect.arrayContaining(K2.gehalten.get('FAELLE')))
    aus = false; const K3 = K0(21, K2); await laufen(K3, teile); expect(lesungFuerAutopilot(K3, teile, o).fehlt).toEqual([])
  })
})
