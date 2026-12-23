// C2-STUFE4, ordre COORD2 17:40 : la page sait simuler la semaine d'après. Vrai Bauer `kern`, vrai kern.js de la page, contre le moteur de l'app. Semaines inventées.
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import vm from 'node:vm'
import { kernBauen } from '../../../../../scripts/planspiel-fassung/kern-bauen.mjs'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { planungRepository } from '../../../../data/repositories/planung.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { rechnen } from '../../../planspiel1215/host/plan1222/simkern/index.js'
import { voll, kasten, bloecke, IDS, TAG, MO, DI, KARTE } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'
import { faelleDanach, ohneSchichten } from '../kern/faelle.js'
import { teil } from '../bauer/kern.js'

const MO2 = '2026-12-28', SO2 = '2027-01-03', TAG2 = '28.12-03.01.27', TAGE2 = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', SO2, '2027-01-04']
const zwei = (blocks) => { const st = voll({ verf: Object.fromEntries(IDS.map((id) => [id, Object.fromEntries(TAGE2.map((t) => [t, 'ja']))])) }); return { ...st, weeks: [{ ...st.weeks[0], blocks: bloecke() }, ...(blocks ? [{ tag: TAG2, monday: `${MO2}T11:00:00.000Z`, blocks }] : [])] } }
const plan2 = [kasten('Nord', [[1, '06:00-14:00']], [['SIPO', 'p1'], ['SAKRA', 'p2']]), kasten('Ost', [[3, '08:00-16:00']], [['SIPO', 'p3'], ['SAKRA', 'p4']])]
let KERN
beforeAll(async () => { KERN = vm.runInNewContext((await kernBauen()).code + ';KERN', { Intl, Date, Map, Set, TextEncoder, console }); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); _readFromFuerBank(KARTE) }, 60000)
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); vi.restoreAllMocks() })

const D1 = { ma: IDS.map((n) => ({ n })), bs: [{ n: 'Nord' }, { n: 'Süd' }, { n: 'West' }, { n: 'Ost' }] }, KENN = { 'schicht:0-1': [['einsatzleitung', 0, 7]], 'schicht:1-3': [['einsatzleitung', 0, 8]], 'fahrzeug:F1': [['fuhrpark', 0, 5]] }
const FAELLE = { faelle: [{ id: 'n', sorte: 'Nachweis abgelaufen', zustand: 'blockiert', personId: 'p1', objekt: 'schicht:0-1' }, { id: 'a', sorte: 'Zusage abgelehnt', personId: 'p1', objekt: 'schicht:0-1' }, { id: 'l', sorte: 'Niemand eingeteilt', objekt: 'schicht:1-3' }] }
async function bauen(APPSTAND) {
  const merk = new Map(), K = { APPSTAND, D1, KENN, IQ: { mitarbeiter: IDS.map((id) => ({ id })) }, montag: MO, heute: DI, jetzt: KERN.berlinMinuten(DI, '12:00') * 60000, profil: 'chefin', werte: new Map([['FAELLE', FAELLE]]), einmal: (k, f) => { if (!merk.has(k)) merk.set(k, f()); return merk.get(k) } }
  return JSON.parse(JSON.stringify((await teil.rechne(K)).Z_kern))
}
const zahlen = (r) => JSON.parse(JSON.stringify(r.gelesen ? { v: r.lage.vorher, d: r.lage.danach, o: r.optionen.map((o) => [o.titel, o.minutenGerettet, o.minutenSicher, o.minutenOffen]) } : r.grund))
/** Ce que fait rechner.js#los avec un kern : le monde, les noms ; la semaine sort de kern.heute. */
const seite = (z, person) => { KERN.weltSetzen({ welt: z.welt, fremd: z.fremd, schein: z.schein, mehrdeutig: z.mehrdeutig, nichtGelesen: z.nichtGelesen, namen: new Map(z.p.map((m, r) => ['p' + String(r).padStart(3, '0'), IDS[m]])) })
  return KERN.rechnen({ heute: z.heute, jetzt: z.jetzt, wege: null, gruppen: null, huellen: null, ln: null, katalog: null, stand: { weeks: [{ tag: 'x' }] } }, [{ art: 'ausfall', personId: 'p' + String(z.p.indexOf(IDS.indexOf(person))).padStart(3, '0'), von: z.heute, bis: KERN.plusTage(z.heute, 6) }], { anzahl: 3 }) }

describe('Z_kern.naechste: die Woche danach', () => {
  it('fällt jemand nächste Woche aus, rechnen Seite und App dasselbe; diese Woche bleibt, wie sie war', async () => {
    const st = zwei(plan2), z = await bauen(st), n = z.naechste; expect(n).toMatchObject({ montag: MO2, sonntag: SO2, grund: null, schichten: 2 }); expect(n.kern).toMatchObject({ heute: MO2, wk: TAG2, jetzt: z.jetzt }); expect(z).toMatchObject({ heute: DI, wk: TAG })
    let etwas = 0
    for (const p of IDS) { const app = zahlen(rechnen({ heute: MO2, jetzt: z.jetzt, wege: null, gruppen: null, huellen: null, ln: null, katalog: null, stand: st }, [{ art: 'ausfall', personId: p, von: MO2, bis: SO2 }], { anzahl: 3 })); expect(zahlen(seite(n.kern, p)), p).toEqual(app); if (app.o && app.o.length) etwas += 1 }
    expect(etwas).toBeGreaterThan(0); const ohne = await bauen(zwei(null)); delete z.naechste; delete ohne.naechste; expect(Object.keys(z).sort()).toEqual(Object.keys(ohne).sort()); expect(z.eo).toEqual(ohne.eo); expect(z.faelle).toEqual(ohne.faelle)
  })
  it('keine Schicht der nächsten Woche zeigt auf ein Ding dieser Woche; nur was weiter gilt, wird ein Fall', async () => {
    const { naechste: { kern }, eo } = await bauen(zwei(plan2)); expect(Object.keys(eo).length).toBeGreaterThan(0); expect(kern.eo).toEqual({}); expect(Object.keys(kern.faelle)).toEqual(['n']); expect(kern.faelle.n.ev[0]).toMatchObject({ art: 'ausfall', bis: SO2 }); expect(kern.f).toContain(5)
    expect(faelleDanach([{ id: 'x', sorte: 'TÜV abgelaufen', objekt: 'fahrzeug:F1', objekte: ['schicht:0-1'], rechnung: { ids: ['alt'] } }])).toEqual([{ id: 'x', sorte: 'TÜV abgelaufen', objekt: 'fahrzeug:F1', objekte: [], rechnung: null }]); expect(Object.keys(ohneSchichten(KENN))).toEqual(['fahrzeug:F1'])
  })
  it('wer am Sonntag bis 22 Uhr arbeitet, wird für Montag 6 Uhr nicht vorgeschlagen: der Sonntag davor steht in der nächsten Woche', async () => {
    const wer = async (sonntag) => { const st = zwei([kasten('Ost', [[0, '06:00-14:00']], [['SIPO', 'p3'], ['SAKRA', 'p4']])]); st.weeks[0].blocks = sonntag ? [kasten('Nord', [[6, '14:00-22:00']], [['SIPO', 'p5'], ['SAKRA', 'p6']])] : []
      const n = (await bauen(st)).naechste; expect(n.schichten).toBe(1); return { schichten: n.kern.welt.engagements.length, wege: seite(n.kern, 'p3').optionen.length } }
    expect(await wer(false)).toEqual({ schichten: 1, wege: 3 }); expect(await wer(true)).toEqual({ schichten: 2, wege: 2 })
  })
  it('nie geplant und nicht gelesen sind zweierlei; eine leere Woche wird nie als „alles in Ordnung“ gerechnet', async () => {
    const index = vi.spyOn(planungRepository, 'listWeeks'); const grund = async () => { const n = (await bauen(zwei(null))).naechste; expect(n.kern).toBe(null); return n.grund }
    index.mockResolvedValue([TAG]); expect(await grund()).toBe('Für die nächste Woche gibt es noch keinen Plan.'); index.mockResolvedValue([TAG, TAG2]); expect(await grund()).toBe('Die nächste Woche ist nicht gelesen.'); index.mockRejectedValue(new Error('weg')); expect(await grund()).toBe('Die nächste Woche ist nicht gelesen.')
  })
})
