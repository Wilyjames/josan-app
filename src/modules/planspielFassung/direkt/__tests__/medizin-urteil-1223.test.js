// C2-PROFILE13 · 23.12.2026 — medizinische Nachweise : ihre KATEGORIE schließt sie (nie der Name) ; das Planspiel rechnet mit dem Ja / Nein des Servers,
// und ohne diese Antwort bleibt das Dossier « nicht gelesen ». Ein Test je Profil des Büros.
import { afterEach, describe, expect, it } from 'vitest'
import { maPlanbarVerdeckt, medizinProfilSetzen, medizinRpcSetzen, medizinServerUrteil, medizinVerdeckt, medizinVorfragen, medizinZuruecksetzen } from '../../../verwaltung/medizinUrteil.js'
import { maPlanbarOhneLohn, medizinRichterSetzen } from '../../../v2/anschluss/juges/dokumente.js'
import { verwaltungAuszug } from '../../../planspiel1215/host/verwaltungLesen1220.js'
import { urteilTage } from '../teile/appstand.js'
import { BUERO } from '../rechte.js'

const heute = new Date(), tag = [heute.getFullYear(), String(heute.getMonth() + 1).padStart(2, '0'), String(heute.getDate()).padStart(2, '0')].join('-'), mittag = new Date(tag + 'T12:00:00')
const TYPEN = [{ id: 'm', name: 'Untersuchung X', kategorie: 'medizinisch', pflicht: true }, { id: 'o', name: 'Harmloser Name', kategorie: '', pflicht: false }, { id: 's', name: 'Schulung', kategorie: 'schulung', pflicht: false }]
const VOLL = ['master', 'chefin', 'verwaltung']
const richter = () => medizinRichterSetzen((...a) => (medizinVerdeckt() && medizinServerUrteil() ? maPlanbarVerdeckt(...a) : null))
afterEach(() => { medizinZuruecksetzen(); medizinRichterSetzen(null) })

describe('das Ja / Nein des Servers', () => {
  it.each(BUERO)('%s: sperrt der Server, sperrt auch der Rechner des Planspiels ; ohne Antwort gilt nichts als gelesen', async (profil) => {
    medizinProfilSetzen(profil); richter()
    if (VOLL.includes(profil)) { expect(await medizinVorfragen([])).toBe(true); return }
    let gefragt = null
    medizinRpcSetzen(async (f) => { gefragt = f; return f.map((x) => ({ ...x, planbar: false, gruende: [{ motiv: 'abgelaufen', funktionen: [] }] })) })
    expect(await medizinVorfragen([{ maId: 'a', datum: tag }])).toBe(true)
    expect(gefragt).toEqual([{ maId: 'a', datum: tag }])
    const u = maPlanbarOhneLohn([], TYPEN, ['100'], mittag, null, { maId: 'a' })
    expect(u.planbar).toBe(false); expect(JSON.stringify(u)).not.toMatch(/Untersuchung X|Harmloser|20\d\d-/)
  })
  it('refus du serveur : pas de réponse, le dossier reste « nicht gelesen »', async () => {
    medizinProfilSetzen('fuhrpark'); medizinRpcSetzen(async () => { throw new Error('42501') })
    expect(await medizinVorfragen([{ maId: 'a', datum: tag }])).toBe(false); expect(medizinServerUrteil()).toBe(false)
  })
  it('une réponse incomplète ne suffit pas ; un autre profil repart de zéro', async () => {
    medizinProfilSetzen('lohn'); medizinRpcSetzen(async (f) => f.map((x, i) => (i ? null : { ...x, planbar: true, gruende: [] })))
    expect(await medizinVorfragen([{ maId: 'a', datum: tag }, { maId: 'b', datum: tag }])).toBe(false)
    medizinRpcSetzen(async (f) => f.map((x) => ({ ...x, planbar: true, gruende: [] })))
    medizinProfilSetzen('qm'); expect(await medizinVorfragen([{ maId: 'a', datum: tag }])).toBe(true)
    medizinProfilSetzen('lohn'); expect(medizinServerUrteil()).toBe(false)
  })
  it('sans juge déposé, la règle locale répond comme hier', () => {
    expect(maPlanbarOhneLohn([], TYPEN, ['100'], mittag, null, { maId: 'a' }).planbar).toBe(true)
  })
})
describe('die Kategorie entscheidet, nicht der Name', () => {
  it('ohne Kategorie oder mit unbekannter Art: weder der Name noch das Dokument geht hinaus', () => {
    const d = (id, typId) => ({ id, typId, mitarbeiterId: 'a', ablaufAm: '2027-01-01' })
    const a = verwaltungAuszug({ dokumentTypen: TYPEN, maDokumente: [d('1', 'm'), d('2', 'o'), d('3', 's'), d('4', 'weg')] })
    expect(a.typen.map((t) => t.id)).toEqual(['s']); expect(a.dokumente.map((x) => x.id)).toEqual(['3'])
  })
})
it('gefragt wird für 23 Tage, von der letzten Woche bis zur übernächsten', () => {
  const t = urteilTage('2026-12-21'); expect([t.length, t[0], t.at(-1)]).toEqual([23, '2026-12-13', '2027-01-04'])
})
