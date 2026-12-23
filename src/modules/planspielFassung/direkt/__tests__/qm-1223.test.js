// Das Leitwerk des Quality Managers auf dem Weg zur Seite: Teil und Form. Erfundene Daten.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const lager = vi.hoisted(() => ({ r: null }))
vi.mock('../../../../lib/storage.js', async (echt) => ({ ...(await echt()), sGetStand: async () => { if (lager.r instanceof Error) throw lager.r; return lager.r } }))
import { teil } from '../teile/qm.js'
import { qmForm } from '../form/qm.js'
import { s } from '../form/worte.js'
import { pfad } from '../gesten/tabelle.js'
import { menueVon } from '../gesten/menue.js'
const HEUTE = '2026-12-23', fall = { id: 'pflicht_vor_einsatz:1', regel: 'pflicht_vor_einsatz', text: 'Schein <fehlt>', schwere: 'rot', tag: '2026-12-24', sid: 's1', person: 'Person A', baustelle: 'Baustelle A', ziel: 'plan', objekte: [] }
const K = (faelle, x = {}) => ({ heute: HEUTE, FILES: { qm: { faelle, ...x } } }), werk = { s, bsI: (n) => (n === 'Baustelle A' ? 3 : -1), maI: () => -1, schirm: (v) => ({ plan: 'Wochenplan' })[v] || v, offen: (v) => v === 'plan', weg: pfad }
beforeEach(() => { lager.r = { wert: [], gefallen: false } })
describe('Leitwerk des Quality Managers', () => {
  it('rechnet aus seiner Liste und dem Register', async () => {
    const { QM } = await teil.rechne(K([fall])); expect(QM.satz).toBe('Nein: 1 Schicht morgen darf so nicht starten.')
    const q = qmForm(QM, werk); expect(q.t.map((t) => [t.t, t.da, t.l.length])).toEqual([[1, 1, 1], [2, 1, 0], [3, 1, 0], [5, 1, 0]])
    expect(q.t[0].l[0]).toMatchObject({ t: 'Schein &lt;fehlt&gt;', b: 3, v: '/plan/kw52-2026', vn: 'Wochenplan', z: 'x', ue: 0 })
  })
  it('ein Register, das nicht zu lesen ist, ist nicht leer', async () => {
    for (const r of [{ wert: null, gefallen: true }, new Error('weg')]) { lager.r = r; const q = qmForm((await teil.rechne(K([]))).QM, werk); expect(q.t.find((t) => t.t === 3).da).toBe(0) }
  })
  it('ohne Liste: der Grund, keine Null ; ein Bildschirm ohne Recht ist kein Ziel', async () => {
    const { QM } = await teil.rechne({ heute: HEUTE, FILES: { qm: { faelle: null, grund: 'für dein Profil nicht sichtbar' } } }); expect(QM).toEqual({ ng: 'für dein Profil nicht sichtbar' }); expect(qmForm(QM, werk)).toEqual({ ng: 'für dein Profil nicht sichtbar' })
    expect(qmForm((await teil.rechne(K([{ ...fall, ziel: 'finanzen' }]))).QM, werk).t[0].l[0]).toMatchObject({ v: null, vn: null })
  })
  it('das Menü des Quality Managers kennt seine Bildschirme', () => { const m = menueVon('qm'); for (const v of ['qmcockpit', 'abweichungen', 'auditmappe', 'plan']) expect(m.has(v), v).toBe(true) })
})
