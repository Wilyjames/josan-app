// Das Leitwerk im Voraus: die Lesungen liegen danach unter DENSELBEN Schlüsseln, die seine Übersicht fragt. Alles erfunden.
import { describe, it, expect, vi, afterEach } from 'vitest'
const R = vi.hoisted(() => ({ rufe: [] }))
vi.mock('../../../tagesbericht/schalter.js', async (echt) => ({ ...(await echt()), tagesberichtDesignAn: () => true, tagesberichtDialogAn: () => true, tagesberichtVertretungAn: () => true, tagesberichtUngedecktKachelAn: () => true, tagesberichtFristenAn: () => true }))
vi.mock('../../../tagesbericht/repository.js', async (echt) => { const o = await echt(); return { ...o, tagesberichtRepository: { ...o.tagesberichtRepository, team: async (a) => { R.rufe.push(a); return { personen: [], ...a } }, stammLesen: async () => ({ funktionen: [] }) } } })
vi.mock('../../../tagesbericht/dialogRepository.js', async (echt) => { const o = await echt(); return { ...o, dialogRepository: { ...o.dialogRepository, punkteOffen: async () => [] } } })
vi.mock('../../../tagesbericht/vertretungRepository.js', async (echt) => { const o = await echt(); return { ...o, vertretungRepository: { ...o.vertretungRepository, planLesen: async () => ({ tage: [] }) } } })
vi.mock('../../../tagesbericht/fristenRepository.js', async (echt) => { const o = await echt(); return { ...o, fristenRepository: { ...o.fristenRepository, woche: async () => ({ funktionen: [] }) } } })
import { leitwerkLesen, zeitraum } from '../leitwerk.js'
import { queryClient } from '../../../../data/queryClient.js'
import { teamSchluessel, stammSchluessel, punkteSchluessel } from '../../../tagesbericht/hooks.js'

// ein leeres Dokument: der Vorleser zeichnet nichts, React braucht nur ein Element, an das es sich hängt
const leeresDokument = () => { const f = () => {}, dok = { nodeType: 9, addEventListener: f, removeEventListener: f, hidden: false, visibilityState: 'visible' }; dok.createElement = () => ({ nodeType: 1, nodeName: 'DIV', tagName: 'DIV', namespaceURI: 'http://www.w3.org/1999/xhtml', ownerDocument: dok, addEventListener: f, removeEventListener: f, firstChild: null, lastChild: null, childNodes: [], textContent: '' }); dok.defaultView = { HTMLIFrameElement: class {}, document: dok, addEventListener: f, removeEventListener: f }; return dok }
afterEach(async () => { await new Promise((ok) => setTimeout(ok, 60)); vi.unstubAllGlobals() })   // React räumt erst einen Augenblick später auf
describe('das Leitwerk im Voraus', () => {
  it('der Monat, auch im Februar und im Dezember ; die Matrix ab Januar', () => {
    expect(zeitraum('2028-02-10', true)).toEqual({ von: '2028-02-01', bis: '2028-02-29', jahr: '2028-01-01' }); expect(zeitraum('2026-12-31', false)).toEqual({ von: '2026-12-01', bis: '2026-12-31', jahr: '2026-12-01' })
  })
  it('liest Team (Monat, Jahr, heute), Stamm, Punkte ; danach hört niemand mehr zu', async () => {
    const dok = leeresDokument(); vi.stubGlobal('document', dok); vi.stubGlobal('window', { document: dok, HTMLIFrameElement: class {}, addEventListener: () => {}, removeEventListener: () => {}, storage: globalThis.window && globalThis.window.storage })
    await leitwerkLesen({ heute: '2026-12-24', schrittMs: 20 })
    expect(R.rufe.map((x) => `${x.von}|${x.bis}`).sort()).toEqual(['2026-01-01|2026-12-31', '2026-12-01|2026-12-31', '2026-12-24|2026-12-24'])
    for (const k of [teamSchluessel('2026-12-01', '2026-12-31'), stammSchluessel(), punkteSchluessel()]) expect(queryClient.getQueryData(k), k.join()).toBeTruthy()
    expect(queryClient.getQueryCache().getAll().every((q) => q.getObserversCount() === 0)).toBe(true)
  })
})
