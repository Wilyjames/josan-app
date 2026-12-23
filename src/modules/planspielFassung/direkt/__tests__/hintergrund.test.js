// Die 16 Szenen im Worker: dieselbe Rechnung wie in der Seite; ohne Worker, bei einer Panne oder nach dem Abbruch nie ein Loch.
import { afterEach, describe, it, expect, vi } from 'vitest'
import { szenenImHintergrund, _workerFabrik } from '../hintergrund.js'
import { teil } from '../teile/szenen.js'
import { laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'

let zurueck = null; const mit = (antwort) => { const da = []; zurueck = _workerFabrik(() => { const w = { terminate: vi.fn(), postMessage(m) { this.m = structuredClone(m); if (antwort) antwort(this) } }; da.push(w); return w }); return da }
afterEach(() => { if (zurueck) zurueck(); zurueck = null })
const EIN = () => ({ stand: null, heute: '2027-01-05', jetzt: 1 }), ruhe = () => new Promise((r) => setTimeout(r, 0))

describe('direkt · hintergrund', () => {
  it('gibt die Antwort des Workers und beendet ihn; die Seite schickt nur Zustand, Schlüssel und Namen der Werkzeuge', async () => {
    const da = mit((w) => w.onmessage({ data: { nr: 1, wert: { a: { r: 1 } } } }))
    expect(await szenenImHintergrund(EIN())).toEqual({ a: { r: 1 } }); expect(Object.keys(da[0].m).sort()).toEqual(['EIN', 'karte', 'nr', 'werkzeuge']); expect(da[0].terminate).toHaveBeenCalledTimes(1)
  })
  it('kein Worker, Panne, Fehler, nicht kopierbar, zu langsam: null, die Seite rechnet selbst', async () => {
    for (const a of [(w) => w.onerror({}), (w) => w.onmessage({ data: { nr: 1, fehler: 'x' } }), (w) => w.onmessageerror({})]) { const da = mit(a); expect(await szenenImHintergrund(EIN())).toBe(null); expect(da[0].terminate).toHaveBeenCalled(); zurueck() }
    mit(null); expect(await szenenImHintergrund({ stand: () => 1 })).toBe(null); zurueck(); mit(null); expect(await szenenImHintergrund(EIN(), { maxMs: 5 })).toBe(null); zurueck()
    zurueck = _workerFabrik(null); expect(await szenenImHintergrund(EIN())).toBe(null)
    const { SZERG } = await teil.rechne({ EIN: EIN() }); expect(Object.keys(SZERG)).toHaveLength(16)   // derselbe Teil, ohne Worker
  })
  it('ein verlassener Durchgang beendet den Worker sofort', async () => {
    const da = mit(null), s = new AbortController(), p = szenenImHintergrund(EIN(), { signal: s.signal }); s.abort(new Error('beendet')); await expect(p).rejects.toThrow('beendet'); expect(da[0].terminate).toHaveBeenCalled()
  })
  it('Szenen: ein Lauf je Plan ; der nächste Durchgang nimmt ihn auf, ein neuer Plan beendet ihn, ein verlassener Durchgang auch', async () => {
    const da = mit(null), E = (stand, jetzt = 600) => ({ EIN: { stand, heute: '2027-01-05', jetzt } }), A = { n: 1 }, B = { n: 2 }, wert = { a: { r: 1 } }
    const p = teil.danach(E(A)); expect(da).toHaveLength(1); const q = teil.rechne(E(A, 605)); expect(da).toHaveLength(1); da[0].onmessage({ data: { nr: 1, wert } }); await p; expect(await q).toEqual({ SZERG: wert })
    expect(teil.danach(E(A, 610))).toBe(null); expect(teil.danach(E(A, 616))).not.toBe(null); expect(da).toHaveLength(2)   // nach einer Viertelstunde neu
    const s = new AbortController(), b = teil.danach(E(B), { signal: s.signal }); await ruhe(); expect(da).toHaveLength(3); expect(da[1].terminate).toHaveBeenCalled(); expect(da[2].terminate).not.toHaveBeenCalled()
    s.abort(new Error('zu')); await expect(b).rejects.toThrow('zu'); expect(da[2].terminate).toHaveBeenCalled(); expect(teil.danach(E(A, 612))).toBe(null)
  })
  it('daneben: beginnt, sobald seine Angaben da sind, und nimmt keinem anderen Teil den Platz', async () => {
    const los = [], frei = {}, T = (name, braucht, mehr = {}) => ({ name, braucht, liefert: [name.toUpperCase()], tabellen: [], async rechne() { los.push(name); await new Promise((r) => { frei[name] = r }); return { [name.toUpperCase()]: 1 } }, ...mehr })
    const p = laufen(kontextNeu({ jetzt: 1 }), [T('a', []), T('b', []), T('c', []), T('w', ['A'], { daneben: true })], { gleichzeitig: 1, reihe: new Map([['w', 9000]]), atmen: ruhe })
    await vi.waitFor(() => expect(los).toEqual(['a'])); frei.a(); await vi.waitFor(() => expect(los).toEqual(['a', 'w', 'b'])); frei.b(); await vi.waitFor(() => expect(los).toEqual(['a', 'w', 'b', 'c'])); frei.c(); frei.w()
    expect((await p).bericht.map((e) => e.zustand)).toEqual(['fertig', 'fertig', 'fertig', 'fertig'])
  })
})
