// C2-KONZEPT-RECHTE (23.12.2026) : die sieben Bahnhöfe für ein Profil ohne Einsatzleitung. DONNÉES INVENTÉES.
import { describe, it, expect, vi } from 'vitest'
const lesen = vi.fn(), modell = vi.fn()
vi.mock('../../../planspiel1215/host/innenModellEinsatz1222.js', () => ({ einsatzModellLesen: (...a) => lesen(...a) }))
vi.mock('../../../planspiel1215/lesen/innen/modell1222/einsatzleitung.js', () => ({ einsatzleitungModell: (...a) => modell(...a) }))
import { teil } from '../teile/wochenkette.js'
import { direktAn } from '../schalterDirekt.js'
import { ansichtenVon } from '../../../../lib/roles.js'
const zu = { 'profil/einsatzleiter': { art: 'verweigert' } }
const SCHICHT = { id: 'schicht:1-0', art: 'schicht', name: 'Probe Nord', stunden: 16, unter: 'Mo, 06:00', zustand: 'offen', links: ['baustelle:1', 'person:7', 'fahrzeug:3'], personen: [{ name: 'Erfunden Eins' }], gesten: [{ id: 'x' }],
  weg: [{ name: 'Geplant', text: 'ja', zustand: 'ja', wer: 'Erfunden Eins' }], bedingungen: [{ id: 'fahrzeug', titel: 'Fahrzeug', text: 'nicht gelesen: kein Recht', zustand: 'neutral' }, { id: 'person', titel: 'Person', text: 'gut', zustand: 'ok' }] }
describe('wochenkette', () => {
  it('Einsatzleitung offen: nichts wird ein zweites Mal gelesen', async () => { expect(await teil.rechne({ BAU: { 'profil/einsatzleiter': { art: 'modell' } } })).toEqual({ LEIT: { schichten: null } }); expect(lesen).not.toHaveBeenCalled() })
  it('sonst: mit den Rechten DIESES Profils, ohne Person und ohne Geste; eine verdeckte Bedingung ist zu', async () => {
    lesen.mockResolvedValue({ gelesen: true }); modell.mockReturnValue({ objekte: [SCHICHT, { id: 'person:7', art: 'person', name: 'Erfunden Eins' }] })
    const { LEIT } = await teil.rechne({ BAU: zu, IQ: { q: 1 }, profil: 'fuhrpark', heute: '2031-03-05' })
    expect(lesen).toHaveBeenCalledWith({ q: 1 }, { profil: 'fuhrpark', heute: '2031-03-05', uhr: undefined, rechte: ansichtenVon('fuhrpark'), an: direktAn, merk: null }); expect(LEIT.schichten).toHaveLength(1)
    expect(JSON.stringify(LEIT)).not.toMatch(/Erfunden|person:7|gesten/); expect(LEIT.schichten[0].links).toEqual(['baustelle:1']); expect(LEIT.schichten[0].bedingungen.map((b) => !!b.zu)).toEqual([true, false])
  })
  it('das Haus fehlt, weil eine Quelle gefallen ist: die Schichten kommen aus dem Plan, mit ihren Personen; die Bedingung sagt es selbst und ist nicht „zu“', async () => {
    lesen.mockResolvedValue({ gelesen: true }); modell.mockReturnValue({ objekte: [{ ...SCHICHT, links: ['baustelle:1', 'mitarbeiter:7', 'fahrzeug:3'] }] }); const luecke = vi.fn()
    const { LEIT } = await teil.rechne({ BAU: { 'profil/einsatzleiter': { art: 'fehler', m: null, fehlt: ['Material'] } }, IQ: {}, profil: 'chefin' }, { gefallen: () => ['state:material'], luecke })
    expect(LEIT.schichten[0].links).toEqual(['baustelle:1', 'mitarbeiter:7']); expect(LEIT.schichten[0].bedingungen[0]).toMatchObject({ text: 'nicht gelesen: kein Recht' }); expect(LEIT.schichten[0].bedingungen.some((b) => b.zu)).toBe(false)
    expect(luecke).toHaveBeenCalledWith(['state:material'], { worte: ['Material'], seit: null }); expect(JSON.stringify(LEIT)).not.toMatch(/Erfunden|gesten/)
  })
  it('das Haus wird noch gelesen: hier wird nichts gelesen', async () => { lesen.mockClear(); expect(await teil.rechne({ BAU: { 'profil/einsatzleiter': { fehler: 'wird gelesen', offen: true } } })).toEqual({ LEIT: { schichten: null } }); expect(lesen).not.toHaveBeenCalled() })
  it('nicht gelesen ist keine leere Woche', async () => { lesen.mockResolvedValue(null); await expect(teil.rechne({ BAU: zu, profil: 'qm' })).rejects.toThrow('nicht gelesen') })
})
