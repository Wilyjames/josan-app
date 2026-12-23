// C2-STUFE4 (23.12.2026) — les manques dits par C2-PREMIUM-TELEFON : la règle par ligne, le nom des trois destinataires hors bureau, les assistants. DONNÉES INVENTÉES.
import { describe, it, expect } from 'vitest'
import { regelVon } from '../einst/regelZeile.js'
import { KATALOG_HAUS, BEREICH_HAUS } from '../einst/tabellen.js'
import { profilName } from '../../../planspiel1215/host/plan1222/regler/katalog.js'
import katalog from '../../../../../docs/ZWILLING-1213/KATALOG-1213.json'

describe('le catalogue', () => {
  const Z = Object.values(katalog.zeilen || katalog)
  it('chaque destinataire des 1 535 lignes a un nom', () => { expect(Z.length).toBeGreaterThan(1500); expect([...new Set(Z.flatMap((z) => z.v))].filter((p) => profilName(p) === 'Unbekanntes Profil')).toEqual([]); expect(['mitarbeiter', 'sakra', 'cockpit'].map(profilName)).toEqual(['Mitarbeiter', 'Sakra', 'Alle Büroprofile']) })
  it('chaque ligne a une règle par profil ; 9 et 10 ne se confondent plus', () => {
    const n = {}; for (const z of Z) for (const p of z.v) { const r = regelVon(p, KATALOG_HAUS[z.m || ''] || BEREICH_HAUS[z.d] || '', z.e); expect(r).toBeGreaterThan(0); expect(r).toBeLessThan(11); n[r] = (n[r] || 0) + 1 }
    for (let r = 1; r <= 10; r += 1) expect(n[r], `Regel ${r}`).toBeGreaterThan(0)
  })
  it('les cas', () => {
    expect(regelVon('fuhrpark', 'fuhrpark')).toBe(1); expect(regelVon('material', 'wochenplan')).toBe(2); expect(regelVon('chefin', 'fuhrpark')).toBe(4); expect(regelVon('qm', 'qm')).toBe(1); expect(regelVon('verwaltung', 'verwaltung', 'Arbeitsunfall gemeldet')).toBe(8); expect(regelVon('sakra', 'berichte')).toBe(10)
  })
})
