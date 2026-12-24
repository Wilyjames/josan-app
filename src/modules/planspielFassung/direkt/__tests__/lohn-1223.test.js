// Haus Lohn : dasselbe Recht wie der Bildschirm Lohn-Monat, Beträge nur mit jePerson, nichts wird abgelegt, die Geste öffnet die richtige Stelle.
import { lohnMonatWunsch } from '../../../lohn/monatWunsch1223.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const st = vi.hoisted(() => ({ an: true, D: null, rufe: 0, seg: [], stelle: [] }))
vi.mock('../../../zwillingNeu/ablaeufe/lohnSchalter.js', () => ({ LOHN_KETTE_SCHALTER: 'zwilling:lohn_kette_1223', lohnKetteAn: () => st.an }))
vi.mock('../../../lohn/kette1223/lesen.js', () => ({ lohnKetteLesen: async ({ profil }) => { st.rufe++; if (st.D instanceof Error) throw st.D; return { ...st.D, profil } } }))
vi.mock('../../../lohn/lohnSegmentMerken.js', async (alt) => ({ ...(await alt()), lohnSegmentMerken: (x) => st.seg.push(x) }))
vi.mock('../../../zwillingNeu/kern/zeigen.js', async (alt) => ({ ...(await alt()), zeigen: (m, o) => st.stelle.push(o.stelle) }))
import { teil } from '../teile/lohn.js'
import { lohnForm } from '../form/lohn.js'
import { ohneLohn } from '../../host/letzte.js'
import { gesteOeffnen } from '../gesten/anschluss.js'
const K = (profil) => ({ profil, wer: profil, heute: '2026-12-23', jetzt: Date.parse('2026-12-23T12:00:00Z') })
const D = (jePerson) => ({ darf: true, jePerson, monat: '2026-11', abschluss: {}, antraege: [], kraftstoffOffen: [{ id: 'k1', maId: 'm1', maName: 'Mia Muster', betrag: 12.5 }], fuhrparkOffen: [], vorschussBeantragt: [], zeilen: [], azk: null, pruefung: null, blocker: null, offen: null, klaerungen: [], freigaben: null, res: null, exporte: null, abrechnungen: null })
const werk = { s: (x) => x, maI: () => 4, schirm: (v) => 'Schirm ' + v, weg: (v) => '/' + v, offen: (v) => v === 'lohnauto' }
beforeEach(() => { Object.assign(st, { an: true, D: D(true), rufe: 0, seg: [], stelle: [] }) })
describe('Haus Lohn', () => {
  it('nur wer den Bildschirm Lohn hat ; sonst wird nichts gelesen', async () => {
    for (const p of ['einsatzleiter', 'qm', 'teamleiter', 'fuhrpark', 'mitarbeiter']) { const k = K(p); expect(teil.danach(k)).toBeNull(); expect(await teil.rechne(k)).toEqual({ LOHN: null }) }
    expect(st.rufe).toBe(0); st.an = false; expect(await teil.rechne(K('lohn'))).toEqual({ LOHN: null }); expect(st.rufe).toBe(0)
  })
  it('zehn Schritte, eine Lesung je Durchgang, der Betrag als Cent ; was nicht gelesen ist, heißt so', async () => {
    const k = K('lohn'); teil.danach(k); const { LOHN } = await teil.rechne(k); expect(st.rufe).toBe(1); const f = lohnForm(LOHN, werk); expect(f.s).toHaveLength(10)
    const a = f.s.find((x) => x.id === 'abzuege'); expect(a).toMatchObject({ d: 'lo', z: 1, me: 1, p: [[4, 'Mia Muster', 'Kraftstoff', 1250]], ge: { v: '/lohnauto', seg: 'abzuege', an: 'lohn-abzuege-kraftstoff-decide' } })
    expect(f.s.find((x) => x.id === 'stunden').st).toBe('nicht_gelesen'); expect(f.s.find((x) => x.id === 'freigabe').nach).toContain('abzuege')
  })
  it('ohne das Recht auf Beträge je Person steht kein Betrag in den Daten ; ein Schirm außerhalb des Menüs hat keine Adresse', async () => {
    st.D = { ...D(false), antraege: [{ typ: 'urlaub', von: '2026-11-03', bis: '2026-11-04', status: 'beantragt', name: 'Mia Muster' }] }; const f = lohnForm((await teil.rechne(K('lohn'))).LOHN, werk)
    expect(JSON.stringify(f)).not.toMatch(/1250|12\.5/); expect(f.s.find((x) => x.id === 'abwesenheit').ge).toMatchObject({ v: null, vn: 'Schirm abwesenheiten' })
  })
  it('ohne Stundensatz ist der Betrag nicht bekannt: keine 0,00', () => { const f = lohnForm({ am: 1, kette: { name: 'L', monat: '2026-11', bis: '2026-12-15', offen: 1, aktuell: null, schritte: [{ id: 'freigabe', name: 'F', stand: 'offen', wort: 'Offen', zahl: 2, dran: 'lohn', grund: [], blockiert: [], geste: null, personen: [{ name: 'A', text: 'ohne Stundensatz', betrag: 0 }, { name: 'B', text: 'bereit', betrag: 10 }] }] } }, werk); expect(f.s[0].p.map((x) => x[3])).toEqual([null, 1000]) })
  it('die Lesung fällt: „nicht gelesen“, nie leer', async () => { st.D = new Error('weg'); expect(lohnForm((await teil.rechne(K('lohn'))).LOHN, werk)).toEqual({ ng: 'nicht gelesen' }) })
  it('der Lohn-Monat wird nie abgelegt', () => { const o = { f: [1], lohn: { m: 'Lohn-Monat', s: [] }, z: 'x' }; expect(JSON.parse(ohneLohn(JSON.stringify(o)))).toEqual({ f: [1], z: 'x' }); const p = JSON.stringify({ m: { kosten: { lohn: 'x' } } }); expect(ohneLohn(p)).toBe(p) })
  it('die Geste: Reiter und Stelle des Lohn-Bereichs, ein fremdes Wort wird nicht verfolgt', () => {
    const f = { history: { state: null, pushState() {} }, dispatchEvent() {}, PopStateEvent: class {} }, hand = () => null
    gesteOeffnen({ pfad: '/lohnauto', lohn: { seg: 'abzuege', anker: 'lohn-freigeben', monat: '2026-11' } }, f, hand); expect(lohnMonatWunsch(), 'der Schirm öffnet auf dem Monat des Hauses').toBe('2026-11'); gesteOeffnen({ pfad: '/lohnauto', lohn: { seg: 5, anker: '"]body' } }, f, hand); gesteOeffnen({ pfad: '/fuel', lohn: { seg: 'monat', anker: 'lohn-freigeben' } }, f, hand)
    expect(st.seg).toEqual(['abzuege']); expect(st.stelle).toEqual(['lohn-freigeben'])
  })
})
