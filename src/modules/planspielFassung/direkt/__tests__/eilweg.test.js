import { describe, it, expect } from 'vitest'
import { dauerlaufNeu } from '../dauerlauf.js'
import { kontextNeu } from '../kontext.js'
import { eilen, eilig, mitEilweg, EIL_MAX_ZIELE } from '../eilweg.js'

const warte = (ms) => new Promise((r) => setTimeout(r, ms))
const FZ = 'app_state#state:fuhrpark'
/** Eine kleine Stadt: `welt.fz` ist der Stand des Fahrzeugs in der App, `bau` ist langsam, D2 zeigt auf den Rang in D1. */
function stadt({ bauMs = 120, maZahl = 3 } = {}) {
  const welt = { fz: 'ok', bett: 'frei', ressFehler: null, rufe: [] }, haus = () => ({ m: { objekte: [{ id: 'fahrzeug:1', zustand: welt.fz, links: Array.from({ length: maZahl }, (_, i) => 'mitarbeiter:m' + i) }] } })
  const T = (name, braucht, liefert, tabellen, fn) => ({ name, braucht, liefert, tabellen, rechne: async (K) => { welt.rufe.push(name); return fn(K) } })
  const teile = [
    T('quellen', [], ['Q', 'I', 'IQ'], ['app_state#plan:*'], async () => ({ Q: {}, I: {}, IQ: {} })),
    T('bau', ['Q'], ['BAU'], ['app_state'], async () => { const h = haus(); await warte(bauMs); return { BAU: { fuhrpark: h, finanzen: { m: { objekte: [] } } } } }),
    T('einzel', ['Q'], ['EINZEL', 'STAMM'], [FZ], async () => ({ EINZEL: { bs: {}, ma: Object.fromEntries(Array.from({ length: 40 }, (_, i) => ['m' + i, { fz: welt.fz }])) }, STAMM: {} })),
    T('ressourcen', ['Q'], ['RESS'], [FZ], async () => { if (welt.ressFehler) throw new Error(welt.ressFehler); return { RESS: { fuhrpark: haus(), material: { fehler: 'nicht gelesen' } } } }),
    T('sakra', ['Q'], ['SAKRA'], ['app_state#state:unterkunft'], async () => ({ SAKRA: welt.bett })),
    T('haeuser', ['BAU', 'EINZEL', 'STAMM'], ['D1', 'KENN'], [], async (K) => ({ D1: { fz: K.BAU.fuhrpark.m.objekte[0].zustand, ma: K.EINZEL.ma.m0.fz, sakra: K.SAKRA }, KENN: {} })),
    T('rest', ['D1'], ['D2'], [], async (K) => ({ D2: { zu: K.D1.fz } })),
    T('langsam', ['Q'], ['LANGSAM'], [FZ], async () => { await warte(bauMs); return { LANGSAM: 1 } }),
  ]
  const viele = async () => ({ lies: async () => ({ art: 'innen', modell: { modell1222: { fz: welt.fz } } }) }), aus = []
  const d = mitEilweg({ teile, kontext: async (alt) => kontextNeu({ alt }), fertig: (s) => aus.push(s), ruheMs: 5, ruheMaxMs: 20, viele, wiederMs: [], atmen: null }, dauerlaufNeu)
  return { welt, teile, d, aus, viele }
}
const bis = async (f, ms = 3000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('kommt nicht'); await warte(5) } }

describe('planspielFassung · direkt · Eilweg', () => {
  it('eilig sind nur benannte Ressourcen; ein Signal ohne Schlüssel braucht den ganzen Durchgang', () => {
    expect([[FZ], ['app_state#state:material'], ['app_state#state:unterkunft_zuordnungen'], ['app_state#state:conf2'], ['app_state'], ['uhr'], ['spaeter:' + FZ]].map(eilig)).toEqual([true, true, true, false, false, false, false])
  })
  it('die Karte folgt vor dem langsamen Teil: Haus, Person und D2 passen zusammen, der ganze Durchgang kommt danach', async () => {
    const { welt, d, aus } = stadt(); await d.start(); expect(aus.length).toBe(1); welt.fz = 'blockiert'; welt.rufe.length = 0; d.geaendert([FZ]); await bis(() => aus.length >= 2)
    expect(aus[1].eil).toBe(true); expect(aus[1].K.D1).toMatchObject({ fz: 'blockiert', ma: 'blockiert' }); expect(aus[1].K.D2.zu).toBe('blockiert'); expect(welt.rufe).toEqual(['ressourcen', 'haeuser', 'rest'])   // weder bau noch sakra
    expect(aus[1].K.BAU.finanzen).toBeTruthy(); expect(aus[1].K.BAU.material).toBeUndefined()   // ein Haus, das nicht lesbar war, ersetzt nichts
    await bis(() => aus.length >= 3); expect(aus[2].eil).toBeUndefined(); expect(aus[2].K.D1).toEqual(aus[1].K.D1); d.halt()
  })
  it('ein Bett liest auch das Haus Unterkunft neu', async () => {
    const { welt, d, aus } = stadt(); await d.start(); welt.bett = 'belegt'; d.geaendert(['app_state#state:unterkunft']); await bis(() => aus.length >= 2); expect(aus[1].K.D1.sakra).toBe('belegt'); d.halt()
  })
  it('ein Durchgang, der vor der Änderung begann, bringt den alten Stand nicht zurück', async () => {
    const { welt, d, aus } = stadt({ bauMs: 250 }); await d.start(); d.geaendert(['app_state#state:conf2']); await bis(() => welt.rufe.filter((x) => x === 'bau').length === 2)   // bau hat „ok“ schon gelesen
    welt.fz = 'blockiert'; d.geaendert([FZ]); await bis(() => aus.some((s) => s.K.D1.fz === 'blockiert')); const n = aus.findIndex((s) => s.K.D1.fz === 'blockiert'); await bis(() => aus.filter((s) => !s.eil).length >= 2, 5000)
    expect(aus.slice(n).map((s) => s.K.D1.fz)).not.toContain('ok'); expect(d.stand().K.D1.fz).toBe('blockiert'); d.halt()
  })
  it('während der Eilweg rechnet, beginnt der ganze Durchgang keinen neuen Teil', async () => {
    const { welt, teile, d, aus } = stadt({ bauMs: 60 }); await d.start(); const r = teile.find((t) => t.name === 'ressourcen'), echt = r.rechne; r.rechne = async (K) => { const x = await echt(K); await warte(200); welt.rufe.push('ressourcen fertig'); return x }
    d.geaendert(['app_state#state:conf2']); await bis(() => welt.rufe.filter((x) => x === 'bau').length === 2); welt.rufe.length = 0; welt.fz = 'blockiert'; d.geaendert([FZ]); await bis(() => aus.some((s) => s.eil)); expect(welt.rufe.slice(0, 3)).toEqual(['ressourcen', 'ressourcen fertig', 'haeuser']); d.halt()
  })
  it('zwei Änderungen nacheinander: die zweite baut auf der ersten auf', async () => {
    const { welt, d, aus } = stadt({ bauMs: 300 }); await d.start(); welt.fz = 'blockiert'; d.geaendert([FZ]); await bis(() => aus.length >= 2); welt.bett = 'belegt'; d.geaendert(['app_state#state:unterkunft']); await bis(() => aus.length >= 3)
    expect(aus[2].K.D1).toMatchObject({ fz: 'blockiert', sakra: 'belegt' }); d.halt()
  })
  it('Ressource nicht lesbar: kein eiliger Stand, der ganze Durchgang sagt den Grund', async () => {
    const { welt, d, aus } = stadt(); await d.start(); welt.ressFehler = 'Netz weg'; d.geaendert([FZ]); await bis(() => aus.length >= 2); expect(aus[1].eil).toBeUndefined(); expect(aus[1].nichtGelesen.find((x) => x.name === 'ressourcen').grund).toMatch(/Netz weg/); d.halt()
  })
  it('zu viele Personen betroffen: die Karte kommt trotzdem, die Zimmer später', async () => {
    const { welt, d, aus } = stadt({ maZahl: EIL_MAX_ZIELE + 1 }); await d.start(); welt.fz = 'blockiert'; d.geaendert([FZ]); await bis(() => aus.length >= 2); expect(aus[1]).toMatchObject({ eil: true, einzelSpaeter: true }); expect(aus[1].K.D1).toMatchObject({ fz: 'blockiert', ma: 'ok' }); d.halt()
  })
  it('anderer Tag oder noch nichts gelesen: kein Eilweg', async () => {
    const { teile, viele, d } = stadt(); expect(await eilen({ basis: null, teile, kontext: async () => null, viele })).toBe(null); await d.start(); const K = d.stand().K
    expect(await eilen({ basis: K, teile, viele, kontext: async (alt) => kontextNeu({ alt, jetzt: K.jetzt + 86400000 }) })).toBe(null); d.halt()
  })
  it('nach halt() kommt nichts mehr', async () => { const { welt, d, aus } = stadt(); await d.start(); welt.fz = 'blockiert'; d.geaendert([FZ]); d.halt(); await warte(200); expect(aus.length).toBe(1) })
})
