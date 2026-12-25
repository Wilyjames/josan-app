// Ein Passage liest immer neu: ein geänderter Vertrag, eine Rechnung oder eine Tankanfrage steht im nächsten Passage. Kein Merker über den Tag
// (wirtschaftGemerkt ist nur für die Ansicht der App). Erfundene Daten, keine Basis.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const M = vi.hoisted(() => ({ kv: {}, bild: null, gelesen: 0, gemerkt: 0 }))
vi.mock('../../../statistik/baustellenKosten1222.js', () => ({ schluesselLesen: async (k, leer) => structuredClone(M.kv[k] ?? leer), oder: async (f) => { try { return (await f()) ?? null } catch { return null } } }))
vi.mock('../../../planspiel1215/host/wirtschaftLesen1222.js', () => ({ wirtschaftLesen: async () => { M.gelesen += 1; return { bild: structuredClone(M.bild) } }, wirtschaftGemerkt: async () => { M.gemerkt += 1; return { bild: M.bild } } }))
vi.mock('../../../unterkunft/repository.js', () => ({ UNTERKUNFT_ENTSCHEIDUNG_KEY: 'state:unterkunft_entscheidungen', unterkunftEntscheidungRegelnRepository: { lesen: async () => ({ wegToleranzProzent: 5 }) } }))
const { teil } = await import('../teile/kosten.js')

const kontext = () => { const m = new Map(); return { profil: 'chefin', heute: '2026-12-23', einmal: (k, f) => { if (!m.has(k)) m.set(k, f()); return m.get(k) } } }
const passage = async () => (await teil.rechne(kontext())).KOSTENWELT
beforeEach(() => {
  M.gelesen = 0; M.gemerkt = 0
  M.kv = { 'app:stammdaten': { preis: 2, verbrauch: 7, mitarbeiter: [], baustellenAdr: { 'Probe Nord': 'Weg 1' } }, 'state:projekte': [{ id: 'p', titel: 'Probe', baustellen: ['Probe Nord'], budget: { gesamt: 100 } }],
    'state:fuelreq': { anfragen: [{ id: 'a', maId: 'm1', status: 'ausgezahlt', baustellen: [{ baustelle: 'Probe Nord' }], kmEinfach: 40 }], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [] } }
  M.bild = { projekte: [{ projektId: 'p', vertrag: { stundenSoll: 10, stundenIst: 4, verbraucht: 50 }, kosten: { bekannt: 30, arten: [] } }], quellen: {}, wochenFehlen: 0 }
})
describe('planspielFassung · direkt · kosten, jedes Mal neu gelesen', () => {
  it('Vertrag, Rechnung, Kosten, Tankanfrage und Kraftstoffpreis ändern sich im nächsten Passage', async () => {
    const a = await passage(); expect(a.vertrag[0]).toMatchObject({ t: 'Probe', budget: 100, verbraucht: 50, kosten: 30 }); expect(a.km).toEqual([['m1', 'Probe Nord', 40]]); expect(a.tarif.preis).toBe(2)
    Object.assign(M.kv['state:projekte'][0], { titel: 'Neu', budget: { gesamt: 777 } }); M.kv['state:fuelreq'].anfragen[0].kmEinfach = 90; M.kv['app:stammdaten'].preis = 2.5; M.bild.projekte[0].vertrag.verbraucht = 60; M.bild.projekte[0].kosten.bekannt = 45
    const b = await passage(); expect(b.vertrag[0]).toMatchObject({ t: 'Neu', budget: 777, verbraucht: 60, kosten: 45 }); expect(b.km).toEqual([['m1', 'Probe Nord', 90]]); expect(b.tarif.preis).toBe(2.5)
  })
  it('ein Passage liest die Wirtschaft einmal, der nächste wieder; nie über den Merker des Tages', async () => {
    const K = kontext(); await teil.rechne(K); await teil.rechne(K); expect(M.gelesen).toBe(1); await passage(); expect(M.gelesen).toBe(2); expect(M.gemerkt).toBe(0)
  })
  it('eine Baustelle, die nur im Wochenplan steht, hat ihre gemessene Strecke: unter der Adresse aus dem Plan oder unter ihrem Namen', async () => {
    const { distanzSchluessel, MATRIX_ART } = await import('../../../einsatzsteuerung/logic.js'), k = (nach) => distanzSchluessel({ art: MATRIX_ART.MA_BAU, von: 'Weg 9', nach }), e = (km) => ({ km, lage: 'gemessen', quelle: 'Übung', am: '2026-12-01' })
    M.kv['app:stammdaten'].mitarbeiter = [{ id: 'm2', name: 'Probe Person', start: 'Weg 9' }]; M.kv['state:distanzmatrix'] = { eintraege: { [k('Abzweig 5')]: e(37), [k('Weg 1')]: e(12), [k('Halle Probe')]: e(8) } }
    const lauf = async (weeks) => (await teil.rechne({ ...kontext(), Q: { leitstand: { weeks } } })).KOSTENWELT.kmMatrix, block = (ort, addr) => ({ titles: [ort], days: [{}], addr })
    expect(await lauf([])).toEqual([['m2', 'Probe Nord', 12]])
    expect(await lauf([{ monday: '2026-12-21', blocks: [block('Lindental Probe', 'Abzweig 5'), block('Halle Probe', ''), block('Probe Nord', 'Weg 1'), block('Ohne Strecke', 'Weg 77')] }])).toEqual([['m2', 'Probe Nord', 12], ['m2', 'lindental probe', 37], ['m2', 'halle probe', 8]])
  })
})
