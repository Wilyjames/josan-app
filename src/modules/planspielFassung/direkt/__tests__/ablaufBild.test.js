// Ce que la page montre des Abläufe : rien de faux quand une lecture manque, le bon véhicule, les 437 suites, aucune règle de paie.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { fahrzeugZu, uuidTeil, laufendVon } from '../ablaufBauen.js'
import { akteurLeserSetzen } from '../../../../lib/akteurKarte.js'
import { teil } from '../teile/ablaufBild.js'
import { teil as katalog } from '../teile/ablaufKatalog.js'
import '../../../../lib/verlauf.js'   // zuerst geladen: beim Laden setzt es seinen eigenen Leser, nicht mitten im Test
const aufruf = vi.hoisted(() => vi.fn())
vi.mock('../../../../lib/vernetzung/leserRpc.js', async (echt) => ({ ...(await echt()), leserAufruf: aufruf }))
const SCHRITT = { nr: 1, titel: 'Prüfen', profile: ['fuhrpark'], position: '1/1', von: 1 }
const punkt = (id, frist = null) => ({ id, ablauf: 'fahrzeug_schaden', schritt: SCHRITT, schritte: [SCHRITT], seit: '2026-12-30', zustand: 'offen', motive: [], traeger: null, frist })
const MODELL = { id: 'fahrzeug_schaden', name: 'Fahrzeugschaden (Ergänzung zur Kette)', ort: null, schritte: [] }
async function rechnen(ABL, innen = vi.fn(), sb = null) {
  const K = kontextNeu({ sb, jetzt: Date.UTC(2027, 0, 1, 9), profil: 'chefin' }); for (const [k, v] of Object.entries({ ABL: { modelle: [MODELL], links: [], ...ABL }, Q: {}, IQ: {}, I: { innenLesen: innen }, ...(await katalog.rechne()) })) K.werte.set(k, v)
  return { ...(await teil.rechne(K)), innen }
}
beforeEach(() => { akteurLeserSetzen(() => ({ drole: 'chefin' })); aufruf.mockReset(); aufruf.mockResolvedValue({ stufen: {} }) })

describe('planspielFassung · direkt · ablaufBild', () => {
  it('Woche und Tag kommen aus der Uhr der Lesung, auch am Jahreswechsel', async () => {
    const { ABLAEUFE: A } = await rechnen({ punkte: [] }); expect([A.heute, A.kw]).toEqual(['2027-01-01', 'KW 53']); expect(A.laufend).toEqual([]); expect(A.zahlen.laufend).toBe(0); expect('nichtGelesen' in A).toBe(false)
  })
  it('Vorgänge nicht gelesen: null und gesagt, nicht 0', async () => {
    const { ABLAEUFE: A } = await rechnen({ punkte: null }); expect(A.laufend).toBeNull(); expect(A.zahlen.laufend).toBeNull(); expect(A.nichtGelesen).toEqual(['Laufende Abläufe'])
  })
  it('Stufen: die gelesene steht da; nicht gelesen heißt keine Stufe und ein Wort dazu', async () => {
    const id = (await katalog.rechne()).KH.ablaeufe[3].id; aufruf.mockResolvedValue({ stufen: { [id]: { stufe: 2, quelle: 'eigen' } } })
    expect((await rechnen({ punkte: [] })).ABLAEUFE.katalog.filter((x) => x.st != null).map((x) => [x.id, x.st])).toEqual([[id, 2]])
    aufruf.mockRejectedValue(new Error('Nicht freigegeben.')); const { ABLAEUFE: A } = await rechnen({ punkte: [] }); expect(A.katalog.some((x) => 'st' in x)).toBe(false); expect(A.nichtGelesen).toEqual(['Stufen der Abläufe'])
  })
  it('noch kein Akteur bekannt: keine Wartezeit, der Server antwortet selbst, eine Ablehnung wird gesagt', async () => {
    akteurLeserSetzen(null); const id = (await katalog.rechne()).KH.ablaeufe[3].id, rpc = vi.fn().mockResolvedValueOnce({ data: { stufen: { [id]: { stufe: 1 } } }, error: null }).mockResolvedValueOnce({ data: null, error: { code: '42501' } })
    expect((await rechnen({ punkte: [] }, vi.fn(), { rpc })).ABLAEUFE.katalog.find((x) => x.id === id).st).toBe(1); expect(aufruf).not.toHaveBeenCalled(); expect((await rechnen({ punkte: [] }, vi.fn(), { rpc })).ABLAEUFE.nichtGelesen).toEqual(['Stufen der Abläufe'])
  })
  it('das Fahrzeug eines Vorgangs: gefunden über seine Kennung, und nur dann wird der Fuhrpark gelesen', async () => {
    const objekte = [{ art: 'fahrzeug', id: 'f1', name: 'Bus 1', enthaelt: ['fahrzeug:a'] }, { art: 'fahrzeug', id: 'f2', name: 'Bus 2', enthaelt: ['panne:0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d'] }], innen = vi.fn().mockResolvedValue({ modell: { modell1222: { objekte } } })
    const r = await rechnen({ punkte: [punkt('funktion_folge:fahrzeug_schaden:panne_0a1b2c3d_4e5f')] }, innen); expect(r.ABLAEUFE.laufend[0]).toMatchObject({ objekt: 'f2', name: 'Bus 2', ort: 'fuhrpark' }); expect(innen).toHaveBeenCalledTimes(1)
    const ohne = await rechnen({ punkte: [punkt('x:ohne_kennung')] }); expect(ohne.innen).not.toHaveBeenCalled(); expect(ohne.ABLAEUFE.laufend[0].objekt).toBeNull()
    const weg = await rechnen({ punkte: [punkt('x:panne_0a1b2c3d_4e5f')] }, vi.fn().mockRejectedValue(new Error('weg'))); expect(weg.ABLAEUFE.laufend.length).toBe(1); expect(weg.ABLAEUFE.nichtGelesen).toEqual(['Fahrzeuge der Vorgänge'])
  })
  it('die Suiten: alle zeigen auf vorhandene Abläufe, je Weg gezählt, die Summe stimmt', async () => {
    const { ABLAEUFE: A, KHN } = await rechnen({ punkte: [] }); expect(A.zahlen.folgen).toBe(437); expect(A.folgenJeWeg.reduce((n, x) => n + x.zahl, 0)).toBe(A.folgen.length)
    expect(A.folgen.every(([v, n]) => A.katalog[v] && A.katalog[n])).toBe(true); expect(KHN.size).toBe(A.katalog.length)
  })
  it('kein Lohn-Ablauf trägt eine Obergrenze', async () => { const { ABLAEUFE: A } = await rechnen({ punkte: [] }); expect(A.katalog.some((x) => x.l && x.dk != null)).toBe(false); expect(A.katalog.some((x) => x.dk != null)).toBe(true) })
  it('kleine Teile: Kennung, Verzug, kein Träger', () => {
    expect(uuidTeil('a:panne_0a1b2c3d_4e5f')).toBe('0a1b2c3d-4e5f'); expect(uuidTeil('a:panne_5')).toBeNull(); expect(fahrzeugZu('a:panne_0a1b2c3d_4e5f', null)).toEqual({ objekt: null, name: null })
    expect(laufendVon(punkt('x', { rest: -3, tag: '2026-12-29', text: 'überfällig' }))).toMatchObject({ verzugWerktage: 3, frist: '29.12.2026', traeger: null }); expect(laufendVon(punkt('x', { rest: 2, tag: '2027-01-05', text: 'in 2 Tagen' })).verzugWerktage).toBe(0)
  })
  it('hat die Form des Vertrags, und die Signale stammen aus dem Katalog von heute', () => {
    expect(teilFehler(teil)).toEqual([]); expect(execFileSync(process.execPath, [path.resolve('scripts/planspiel-direkt-1223/ablauf-signale-bauen.mjs'), '--pruefen'], { encoding: 'utf8' })).toMatch(/aktuell/)
  })
})

describe('Namen der Abläufe', () => {
  it('die Seite zeigt die Sätze aus heute/worte.js, kein technisches Wort', async () => {
    const [{ klarName }, { ablaeufeBauen: bauen }] = await Promise.all([import('../../../planspiel1215/host/plan1222/heute/worte.js'), import('../ablaufBauen.js')])
    const A = [{ id: 'a.b', name: 'Geplante Dispo-Erinnerung (sichtbar_ab) und Push-Zustellung', bereich: 'plan', bereichName: 'Plan', schritte: [{ titel: 'nachweis_erneuern (Kern)', funktion: 'system' }] }]
    const { ABLAEUFE } = bauen({ KH: { ablaeufe: A }, ABL: { modelle: [], punkte: [], links: [] }, stufen: null, deckel: null, folgen: [], fahrzeuge: null, profilName: (x) => x, jetzt: 0, heute: '2030-01-02', kw: 1, wort: klarName })
    expect(ABLAEUFE.katalog[0]).toMatchObject({ n: 'Geplante Erinnerung zur richtigen Zeit zustellen', s: [['Nachweis erneuern', 'system']] })
  })
})
