// Teil `wochenpruefung` (m4.js) et la règle qui remplace les deux cas choisis à la main (echteStoerungen.js). Semaine INVENTÉE.
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import * as OZ from '../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'
import * as KRI from '../../../planspiel1215/host/plan1222/simkern/krise.js'
import { voll, kasten, bloecke, KARTE, FUHRPARK, MO, MI, DO, TAG, materialWerkzeuge } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'
import { teil } from '../teile/wochenpruefung.js'
import { echteStoerungen } from '../echteStoerungen.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'

const lesen = vi.hoisted(() => ({ bestaetigungen: null }))
vi.mock('../../../planspiel1215/host/innenW1Lesen1222.js', () => ({ W1_LESEN: { bestaetigungen: async () => lesen.bestaetigungen } }))
beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }) })
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren() })

// Süd Mi + Do (p3, p4), F1 bei p3
const woche = (f1 = {}) => voll({ blocks: [bloecke()[0], kasten('Süd', [[2, '06:00-14:00'], [3, '06:00-14:00']], [['SIPO', 'p3'], ['SAKRA', 'p4']])],
  fuhrpark: { fahrzeuge: FUHRPARK.fahrzeuge.map((f) => (f.id === 'F1' ? { ...f, ...f1 } : f)), zuordnungen: [{ id: 'z1', fahrzeugId: 'F1', mitarbeiterId: 'p3', von: MI, bis: DO }] } })
const EIN = (stand, tag = MO, uhr = '10:00') => ({ stand, heute: tag, jetzt: berlinMinuten(tag, uhr) })
const nein = (d, pi, st = 'abgelehnt') => ({ montag: MO, bi: 1, d, pi, st })
const finde = (stand, antworten, tag, uhr) => { const E = EIN(stand, tag, uhr); return echteStoerungen({ stand, woche: OZ.wocheHolen(E), antworten, heute: E.heute }) }

describe('echteStoerungen: die Regel statt der gewählten Fälle', () => {
  it('zwei abgelehnte Tage hintereinander sind ein Ausfall; andere Antworten sind keiner', () => {
    expect(finde(woche(), [nein(2, 0), nein(3, 0), nein(2, 1, 'bestaetigt'), nein(3, 1, 'nicht gelesen')])).toEqual({ nichtGelesen: [], ereignisse: [{ art: 'ausfall', personId: 'p3', von: MI, bis: DO }] })
  })
  it('was schon begonnen hat oder in einer anderen Woche liegt, zählt nicht', () => {
    expect(finde(woche(), [nein(2, 0), nein(3, 0)], MI, '08:00').ereignisse).toEqual([{ art: 'ausfall', personId: 'p3', von: DO, bis: DO }])
    expect(finde(woche(), [{ ...nein(2, 0), montag: '2026-12-14' }]).ereignisse).toEqual([])
  })
  it('TÜV vorbei und Fahrer eingeteilt: ab heute; läuft er mitten in der Woche ab: ab dem Tag danach', () => {
    expect(finde(woche({ tuevBis: '2026-11-30' }), []).ereignisse).toEqual([{ art: 'tuev_ab', fahrzeugId: 'F1', ab: MO }])
    expect(finde(woche({ tuevBis: MI }), []).ereignisse).toEqual([{ art: 'tuev_ab', fahrzeugId: 'F1', ab: DO }])
    expect(finde(woche({ tuevBis: DO }), []).ereignisse).toEqual([])
    expect(finde(woche({ tuevBis: '2026-11-30', status: 'werkstatt' }), []).ereignisse).toEqual([])
  })
  it('eine Quelle, die fehlt, ist genannt', () => {
    expect(finde({ ...woche(), fuhrpark: null }, null)).toEqual({ ereignisse: [], nichtGelesen: ['Antworten auf den Wochenplan', 'Fuhrpark'] })
    expect(echteStoerungen({ woche: { gelesen: false } })).toEqual({ ereignisse: [], nichtGelesen: ['Wochenplan'] })
  })
})

describe('planspielFassung · direkt · wochenpruefung', () => {
  const mit = (stand) => { const K = kontextNeu({ jetzt: berlinMinuten(MO, '10:00') * 60000 }), E = EIN(stand); for (const [n, w] of Object.entries({ EIN: E, OZ, KRI, ZIELE: OZ.zieleVon(E) })) K.werte.set(n, w); return K }
  it('Form des Vertrags', () => expect(teilFehler(teil)).toEqual([]))
  it('Absage und TÜV zugleich: eine Krise mit beiden; die Schwachstellen sind zu Ende gerechnet', async () => {
    lesen.bestaetigungen = [nein(2, 1), nein(3, 1)]
    const r = await teil.rechne(mit(woche({ tuevBis: '2026-11-30' }))); expect(Object.keys(r).sort()).toEqual([...teil.liefert].sort())
    expect(r.SCHWACH.fertig).toBe(true); expect(r.SCHWACH.wert.geprueft).toBeGreaterThan(0); expect(r.ZIELERG[0].ziel.id).toBe('woche')
    expect(r.KRISEECHT.gelesen).toBe(true); expect(r.KRISEECHT.ergebnis.ereignisse).toHaveLength(2); expect(r.KRISEECHT.fristen.map((f) => f.schichtId)).toContain(`${TAG}|1|2`)
  })
  it('nichts stört: null; nicht gelesen: gesagt, nie „nichts“', async () => {
    lesen.bestaetigungen = []; expect((await teil.rechne(mit(woche()))).KRISEECHT).toBeNull()
    lesen.bestaetigungen = null; const k = (await teil.rechne(mit(woche()))).KRISEECHT; expect(k.gelesen).toBe(false); expect(k.satz).toBe('Störungen nicht gelesen: Antworten auf den Wochenplan.')
    const teils = (await teil.rechne(mit(woche({ tuevBis: '2026-11-30' })))).KRISEECHT; expect(teils.gelesen).toBe(true); expect(teils.nichtGelesen).toContain('Antworten auf den Wochenplan')
  })
})
