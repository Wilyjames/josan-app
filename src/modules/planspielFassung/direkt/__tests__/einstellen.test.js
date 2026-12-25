// Les quatre Teile des réglages (données inventées). L'égalité avec les scripts d'origine se prouve à part : scripts/planspiel-direkt-1223/gleich-einstellen.mjs
import { beforeAll, describe, it, expect, vi } from 'vitest'
import { RECHTE_ALLE } from '../../../planspiel1215/host/plan1222/regler/_probe.js'
import { probeStand } from '../../../planspiel1215/host/plan1222/stunde/_probe.js'
const gelesen = vi.hoisted(() => ({ args: [] }))
vi.mock('../../../planspiel1215/host/plan1222/regler/lesen.js', async (echt) => ({ ...(await echt()), reglerLesen: async (o) => { gelesen.args.push(o); return (await import('../../../planspiel1215/host/plan1222/regler/_probe.js')).probeQuellen() }, reglerRechte: () => RECHTE_ALLE }))
import { kontextNeu } from '../kontext.js'
import { laufen, betroffen } from '../lauf.js'
import { teil as katalog, FRISCH } from '../teile/einst_katalog.js'
import { teil as auswahl } from '../teile/einst_auswahl.js'
import { teil as wirkung, probeWerte, wirkungenRechnen } from '../teile/einst_wirkung.js'
import { teil as einstellen, sauber, tagText } from '../teile/einstellen.js'

const TEILE = [einstellen, wirkung, auswahl, katalog], gib = (name, liefert, wert) => ({ name, braucht: [], liefert: [liefert], tabellen: ['x_' + name], rechne: async () => ({ [liefert]: wert }) })
const lauf = async (jetzt, mit = true) => { const K = kontextNeu({ jetzt }), r = await laufen(K, [...TEILE, gib('quellen', 'Q', { soll: 'alt', leitstand: { weeks: [] } }), ...(mit ? [gib('graph', 'STUNDE', probeStand())] : [])]); return { K, r, E: K.werte.get('EINSTELLEN') } }

describe('direkt · einstellen', () => {
  beforeAll(() => lauf(Date.UTC(2026, 11, 23, 9)), 120000)   // le premier chargement des modules prend 18 à 20 s à lui seul : il ne compte pas dans le temps d'un essai
  it('Tag und Woche kommen aus der Uhr der Lesung ; jede Zeile hat Wert, Herkunft und Wirkung oder Grund', async () => {
    const { r, E } = await lauf(Date.UTC(2027, 0, 1, 9)); expect(r.bericht.filter((e) => e.zustand !== 'fertig')).toEqual([])
    expect(E).toMatchObject({ heute: '2027-01-01', kw: 'KW 53', stand: '2027-01-01T09:00:00.000Z' }); expect(E.zahlen.gezeigt).toBeGreaterThan(20)
    for (const g of Object.values(E.gebaeude)) { expect(g.einstellungen.length).toBeLessThanOrEqual(6); expect(g.einstellungen.length > 0 || !!g.hinweis).toBe(true); for (const z of g.einstellungen) { expect(z.wirkung.length > 0 || !!z.wirkungHinweis, z.id).toBe(true); expect(z.text, z.id).toBeTruthy() } }
    expect(JSON.stringify(E)).not.toMatch(/undefined|\[object|NaN/)
  })
  it('jede Zeile eines Hauses trägt ihre Kennung im Feld 18 : die Seite nennt der App genau diese Einstellung, ohne über den Namen zu suchen', async () => {
    const { E } = await lauf(Date.UTC(2026, 11, 23, 9)), { restForm } = await import('../form/rest.js'), D2 = restForm({ D1: { b: [], m: [], p: [], f: [], w: [], s: [], fz: [], bs: [], ma: [] }, KENN: new Map(), mitarbeiter: [], heute: '2026-12-23', kw: 52, jetzt: Date.UTC(2026, 11, 23, 9), EINSTELLEN: E })
    expect(D2.ei, JSON.stringify(D2.ng)).toBeTruthy(); let n = 0
    for (const [h, g] of Object.entries(E.gebaeude)) g.einstellungen.forEach((z, i) => { n++; expect(D2.ei.g[h].l[i][18]).toBe(z.id); expect(D2.ei.g[h].l[i][0]).toBeTruthy() }); expect(n).toBeGreaterThan(20)
  })
  it('Lohn hat hier keine Einstellung, und niemand rechnet eine Wirkung für ihn', async () => {
    const { K, E } = await lauf(Date.UTC(2026, 11, 23, 9)); expect(E.gebaeude.lohn).toMatchObject({ einstellungen: [], moeglich: 0 }); expect(E.gebaeude.lohn.hinweis).toBeTruthy()
    const nurLohn = K.EAUS.lohn.filter((x) => !Object.entries(K.EAUS).some(([b, l]) => b !== 'lohn' && l.some((y) => y.id === x.id))); for (const x of nurLohn) expect(K.EWIRK[x.id]).toBeUndefined()
  })
  it('die Werte der Einstellungen werden frisch gelesen, nicht aus Q übernommen', async () => { gelesen.args.length = 0; await lauf(Date.UTC(2026, 11, 23, 9)); const q = gelesen.args[0].quellen; for (const n of FRISCH) expect(q[n]).toBeNull(); expect(q.leitstand).toEqual({ weeks: [] }) })
  it('eine geänderte Frist rechnet nur diese vier Teile neu ; neue Fälle nur die Wirkung und die Anzeige', () => {
    const alle = [...TEILE, gib('quellen', 'Q', {}), gib('graph', 'STUNDE', {})]; expect([...betroffen(alle, ['zwilling_frist'])].sort()).toEqual(['einst_auswahl', 'einst_katalog', 'einst_wirkung', 'einstellen']); expect([...betroffen(alle, ['zwilling_fakten'])].sort()).toEqual(['einst_wirkung', 'einstellen'])
  })
  it('ohne die Stunden der Woche: ausgelassen, mit Grund', async () => { const { r, E } = await lauf(Date.UTC(2026, 11, 23, 9), false); expect(E).toBeUndefined(); expect(r.bericht.find((e) => e.name === 'einst_wirkung')).toMatchObject({ zustand: 'ausgelassen', grund: 'es fehlt STUNDE' }) })
  it('eine Wirkung, die hängt oder scheitert, hält keine andere auf und nennt ihren Grund', async () => {
    const r = (id, wert) => ({ id, form: 'zahl', art: 'frist', heute: { wert }, grenzen: { min: 0, max: 9, schritt: 1 } }), aus = await wirkungenRechnen([r('a', 4), r('b', 4), r('c', 4)], (x) => (x.id === 'a' ? new Promise(() => {}) : x.id === 'b' ? Promise.reject(new Error('nicht lesbar')) : Promise.resolve({ berechenbar: true, satz: 'ok' })), { gleichzeitig: 2, jeWert: 20, gesamt: 1000 })
    expect(aus.a).toEqual([2, 6].map((wert) => ({ wert, berechenbar: false, grund: 'dauert zu lange' }))); expect(aus.b[0].grund).toBe('nicht lesbar'); expect(aus.c.every((x) => x.berechenbar)).toBe(true)
    expect((await wirkungenRechnen([r('d', 4)], async () => ({ berechenbar: true }), { gesamt: 0 })).d.every((x) => x.grund === 'dauert zu lange')).toBe(true)
  })
  it('welche Werte probiert werden', () => {
    const z = (o) => probeWerte({ heute: { wert: 1 }, grenzen: {}, ...o }); expect(z({ empfohlen: { wert: 7 } })).toEqual([7]); expect(z({ form: 'zahl', grenzen: { min: 1, max: 9 } })).toEqual([2]); expect(z({ form: 'zahl', heute: { wert: null } })).toEqual([])
    expect(z({ form: 'stufe', grenzen: { min: 1, max: 5 } })).toEqual([2]); expect(z({ form: 'wahl', grenzen: { optionen: [{ wert: 1 }, { wert: 2, gesperrt: true }, { wert: 3 }] } })).toEqual([3])
  })
  it('Datum in Berliner Zeit ; Einzahl und Mehrzahl stimmen', () => { expect(tagText('2026-12-31T23:30:00Z')).toBe('01.01.2027'); expect(tagText('2026-12-01')).toBe('01.12.2026'); expect(tagText('')).toBeNull(); expect(sauber('Mit 1 Tage: 1 von 3 Fälle zu spät')).toBe('Mit 1 Tag: 1 von 3 Fällen zu spät') })
})
