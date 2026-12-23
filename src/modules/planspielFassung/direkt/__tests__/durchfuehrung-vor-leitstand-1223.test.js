// C2-PROFILE13 · 23.12.2026 — dans le Worker, l'état « Durchführung » est posé AVEC la porte des Bestätigungen : sinon le Leitstand
// l'attend 11 s et retire tout le Wochenplan (préproduction : la ville ne s'ouvrait pas chez Fuhrpark).
import { beforeEach, describe, expect, it, vi } from 'vitest'
const spur = []
vi.mock('../../../../data/repositories/planung.js', () => ({ planungRepository: { listWeeks: async () => { spur.push('wochen'); return ['21.12-27.12.26'] } } }))
vi.mock('../../../zwillingRegler/stundenKetteLaden.js', () => ({ tagFuerMontag: () => '21.12-27.12.26' }))
vi.mock('../../../../data/backendFlag.js', () => ({ konfigWarten: async () => {} }))
vi.mock('../../../bestaetigung/repository.js', async () => { const W = await vi.importActual('../../../../lib/woche.js'); return { bestaetigungRepository: { list: async () => { W.setBestaetigungsTor({ conf: {}, conf2: {} }); return { conf: {}, conf2: {} } } } } })
let antwort = null
vi.mock('../../../../lib/storage.js', () => ({ sGetStand: async (k) => { spur.push(k); return antwort } }))
const { torLaden, durchfuehrungSetzen, teil } = await import('../teile/woche.js')
const { einsatzWeltWert } = await import('../../../../lib/einsatzWelt.js')
const { weltFehlt } = await import('../../../../lib/lesungVollstaendig1222.js')
const K = () => ({ montag: '2026-12-21', einmal: (_n, f) => f() })
beforeEach(() => { spur.length = 0 })

describe('Durchführung vor dem Leitstand', () => {
  it('tombée ou refusée : rien n’est posé, le manque reste dit', async () => {
    const W = { setDurchfuehrung: vi.fn() }
    expect(await durchfuehrungSetzen(W, { stand: async () => ({ wert: {}, gefallen: 'netz' }) })).toBe(false)
    expect(await durchfuehrungSetzen(W, { stand: async () => ({ wert: null, gefallen: null }) })).toBe(false)   // refusée ou absente : pas un 0
    expect(await durchfuehrungSetzen(W, { stand: async () => { throw new Error('weg') } })).toBe(false)
    expect(W.setDurchfuehrung).not.toHaveBeenCalled()
  })
  it('lue : après torLaden, plus rien ne manque à la lecture du Leitstand', async () => {
    expect(weltFehlt()).toContain('Durchführung')
    antwort = { wert: { 'a|b': { schichten: {} } }, gefallen: null }
    const r = await torLaden(K())
    expect(r.tag).toBe('21.12-27.12.26'); expect(einsatzWeltWert('durchfuehrung:geladen')).toBe(true); expect(weltFehlt()).toEqual([])
    expect(spur).toContain('state:durchfuehrung')
  })
  it('un changement de la Durchführung refait ce Teil', () => { expect(teil.tabellen).toContain('app_state#state:durchfuehrung') })
})
