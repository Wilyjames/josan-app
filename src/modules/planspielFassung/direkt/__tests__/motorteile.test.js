// Teile `wirtschaft`, `autopilot`, `motorstand` (m6.js) et `motorwerte` (m8.js) : la forme, ce qui n'est pas lu, et l'interdit d'écrire.
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { teil as wirtschaft } from '../teile/wirtschaft.js'
import { teil as autopilot } from '../teile/autopilot.js'
import { teil as motorstand } from '../teile/motorstand.js'
import { teil as motorwerte } from '../teile/motorwerte.js'

const { rufe, wirt } = vi.hoisted(() => ({ rufe: [], wirt: { fn: null } }))
vi.mock('../../../../supabase.js', async (alt) => ({ ...(await alt()), supabase: { rpc: async (n) => { rufe.push(n); return { data: null, error: { code: '42501', message: 'nein' } } }, from: () => { throw new Error('kein Netz') } } }))
vi.mock('../../../planspiel1215/host/wirtschaftLesen1222.js', () => ({ wirtschaftLesen: (o) => wirt.fn(o) }))
beforeEach(() => { rufe.length = 0 })
const jetzt = Date.UTC(2026, 11, 21, 9), mit = (werte, profil = 'chefin') => { const K = kontextNeu({ jetzt, profil }); for (const [n, w] of Object.entries(werte)) K.werte.set(n, w); return K }

describe('planspielFassung · direkt · Motorteile', () => {
  it('Form des Vertrags', () => { for (const t of [wirtschaft, autopilot, motorstand, motorwerte]) expect(teilFehler(t)).toEqual([]) })
  it('wirtschaft: eine Lesung je Durchgang; ohne Recht auf Beträge keine Kosten; gefallen = null', async () => {
    wirt.fn = vi.fn(async (o) => ({ o })); const K = mit({}); await wirtschaft.rechne(K); expect((await wirtschaft.rechne(K)).WIRT.o).toEqual({ heute: K.heute, kosten: true, gleich: expect.any(Function) }); expect(wirt.fn).toHaveBeenCalledTimes(1)
    expect((await wirtschaft.rechne(mit({}, 'einsatzleiter'))).WIRT.o.kosten).toBe(false)
    wirt.fn = async () => { throw new Error('weg') }; const r = await wirtschaft.rechne(mit({})); expect(r.WIRT).toBeNull(); expect(r.WM.wirtschaftBild).toBeTypeOf('function')
  })
  it('autopilot: ein Lesefehler ist null, kein leeres Ergebnis ; ist das Aussetzen aus, wird danach nicht gefragt', async () => {
    try {
      schalterLeserSetzen(() => ({ 'zwilling:aussetzen_1222': 'an' })); expect((await autopilot.rechne(mit({ Q: {} }))).AUTO).toEqual({ faelle: null, regler: null, seite: null, seit: null })
      schalterLeserSetzen(() => ({})); expect((await autopilot.rechne(mit({ Q: {} }))).AUTO).toEqual({ faelle: null, regler: null, seite: null, seit: { fehlt: true } })
    } finally { schalterLeserSetzen(null) }
  })
  it('motorstand: liest nie über die Funktion, die Meldungen als gehört ablegt; nicht geladen heißt nicht gelesen', async () => {
    const r = await motorstand.rechne(mit({ Q: {} })); expect(rufe).not.toContain('zwilling_fakten_lesen'); expect(r.MOTL.stand).toBeNull(); expect(r.MOTM.stoerungen.gelesen).toBe(false); expect(r.MOTM.jetzt).toBe(jetzt)
  })
  it('motorwerte: dieselben Ergebnisse wie die Prüfungen, zur Uhrzeit der Lesung; ohne Folgen kein „keine Folgen“', async () => {
    const { MOTL, MOTM } = await motorstand.rechne(mit({ Q: {} })), karte = { 'planspiel:konzept_inverse_1221': 'an', 'planspiel:v2_folgen_1222': 'an' }
    const r = await motorwerte.rechne(mit({ AS: { appStand: () => ({ weeks: [{}] }) }, MACH: null, ZIEL: { gelesen: true, varianten: [{ zustand: 'bereit' }, { zustand: 'zu bestätigen' }] }, FRAG: { gelesen: false }, KRISE: { gelesen: false }, MOTL: { ...MOTL, karte }, MOTM, ROH: null }))
    expect(r.WERTE.ziel).toBe('Damit diese Woche hält: 2 Wege gefunden, 1 davon sofort möglich.'); expect(r.WERTE.um).toBe('10:00'); expect(r.MOTORENZ.zeilen).toHaveLength(9)
    expect(r.MOTORENZ.zeilen.find((z) => z.id === 'folgen').gerade).not.toBe('Gerade hat kein Ereignis Folgen.')
  })
})
