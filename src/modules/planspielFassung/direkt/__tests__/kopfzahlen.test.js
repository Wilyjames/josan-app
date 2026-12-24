// G11 : die vier Zahlen im Kopf der Stadt. Erfundene Woche; jede Zahl ist die Summe ihrer Liste, jede Schicht zählt einmal.
import { describe, it, expect } from 'vitest'
import { kopfZahlen, schichtenSchmal, GRUND } from '../kopf/rechnen.js'
import { restForm } from '../form/rest.js'
const H = '2026-12-23', S = (id, tag, x = {}) => ({ id, baustelle: 'Testdorf', tag, von: '07:00', bis: '15:30', stunden: 8, ohneJa: 0, plan: 'ja', zusage: 'ja', durch: 'offen', sperre: [], ...x })
const W = [
  S('a', '2026-12-21', { durch: 'ja', zusage: 'offen', ohneJa: 8 }),                       // geleistet ohne Zusage: nicht offen
  S('b', '2026-12-21', { plan: 'nein', zusage: 'offen', ohneJa: 8 }),                       // vorbei, niemand da
  S('c', '2026-12-22', { baustelle: 'Nord' }),                                              // vorbei, nicht eingetragen
  S('d', H, { plan: 'nein', zusage: 'offen', ohneJa: 8 }),                                  // läuft, niemand da
  S('e', H, { von: '20:00', bis: '04:30', stunden: 16, zusage: 'offen', ohneJa: 8 }),       // heute Nacht, eine von zwei hat zugesagt
  S('f', '2026-12-24', { sperre: ['person'], zusage: 'offen', ohneJa: 8 }),                 // zwei Gründe
  S('g', '2026-12-24', { sperre: ['person'] }), S('h', '2026-12-25', { von: null, bis: null, stunden: null, zusage: 'offen' }), S('i', '2026-12-25'),
]
const F = [
  { id: 'niemand', titel: 'Niemand eingeteilt', zustaendig: 'einsatzleiter', objekt: 'd', objekte: ['d'], frist: '23.12.2026, 07:00 Uhr', stunden: 8, optionen: [{ schritte: [{ objekt: 'd', stunden: 1.5 }] }] },
  { id: 'zweiter', titel: 'dieselbe Schicht, anderer Fall', objekt: 'd', frist: '23.12.2026', optionen: [{ schritte: [{ objekt: 'd', stunden: 1 }] }] },
  { id: 'pflicht', titel: 'Nachweis', objekt: 'g', objekte: ['f', 'g'], frist: '23.12.2026', optionen: [{ schritte: [{ objekt: 'g', stunden: 99 }] }] },
  { id: 'beleg', titel: 'Tankbeleg <fehlt>', zustaendig: 'mitarbeiter', frist: '14.11.2026' }, { id: 'ln', titel: 'LN fehlt', zustaendig: 'lnb', objekt: 'a', frist: '23.12.2026', stunden: 8 },
  { id: 'zu', titel: 'erledigt', frist: '14.11.2026', zustand: 'geschlossen' }, { id: 'morgen', titel: 'später', frist: '24.12.2026' },
]
const z = kopfZahlen({ schichten: W, faelle: F, heute: H, uhr: '14:00' }), std = (l) => Math.round(l.reduce((n, x) => n + x.std, 0) * 10) / 10, einmal = (l) => expect(new Set(l.map((x) => x.id)).size).toBe(l.length)
describe('planspielFassung · direkt · Kopfzahlen (G11)', () => {
  it('Lücke: vorbei und kommt getrennt, jede Schicht einmal, Zahl = Liste', () => {
    const { luecke: l } = z; expect(l.vorbei).toMatchObject({ std: 8 + 0 + 0 }); expect(l.vorbei.l.map((x) => x.id)).toEqual(['b']); expect(l.kommt.l.map((x) => [x.id, x.std, x.grund])).toEqual([['d', 8, 'niemand'], ['f', 8, 'person'], ['g', 8, 'person']])
    expect(l.zusage.l.map((x) => [x.id, x.std, x.grund])).toEqual([['e', 8, 'zusage'], ['h', 0, 'zusage']]); expect(l.zusage.std).toBe(8)
    expect(l.kommt.std).toBe(std(l.kommt.l)); expect(l.offen).toBe(l.vorbei.std + l.kommt.std); einmal([...l.vorbei.l, ...l.kommt.l, ...l.zusage.l]); expect(l).toMatchObject({ woche: 72, schichten: 9, ohneDauer: 1 })
  })
  it('möglich: der beste Weg je Schicht, nie zweimal, nie mehr als offen ist; ohne Rechnung steht es für sich', () => {
    const { luecke: l } = z; expect(l.kommt.l.map((x) => x.moeglich)).toEqual([1.5, 0, 8]); expect(l.moeglich).toBe(9.5); expect(l.netto).toBe(9.5 - 24); expect(l.nichtGerechnet).toEqual({ std: 0, n: 0 })
  })
  it('Hauptblockade: die meisten Stunden, die frei werden, wenn nur dieser Grund wegfällt', () => {
    expect(z.blockaden.map((b) => [b.grund, b.frei, b.betroffen, b.schichten])).toEqual([['niemand', 8, 8, 1], ['person', 8, 16, 2], ['zusage', 8, 16, 3]].sort((a, b) => b[1] - a[1] || b[2] - a[2])); expect(z.blockade).toMatchObject({ grund: 'person', wer: 'verwaltung' }); for (const b of z.blockaden) { expect(b.betroffen).toBe(std(b.l)); expect(b.frei).toBe(std(b.l.filter((x) => x.allein))); expect(b.wer).toBe(GRUND[b.grund][1]) }
  })
  it('Dringendes: eine Sache einmal, auch wenn zwei Fälle sie nennen; Späteres und Geschlossenes nicht', () => {
    const { dringend: d } = z; expect(d.l.map((x) => [x.stufe, x.art, x.faelle.join('+')])).toEqual([['jetzt', 'schicht', 'niemand+zweiter'], ['heute', 'schicht', ''], ['heute', 'fall', 'ln'], ['ueberfaellig', 'fall', 'beleg']]); expect(d.n).toBe(d.l.length); expect(d.jetzt + d.heute + d.ueberfaellig).toBe(d.n); einmal(d.l.flatMap((x) => x.schichten))
  })
  it('geplant gegen geleistet: nur was vorbei ist; plan = geleistet + ausgefallen + nicht eingetragen, auch je Baustelle', () => {
    const p = z.planIst; expect(p).toMatchObject({ plan: 24, ist: 8, ausgefallen: 8, unbekannt: 8, schichten: 3 }); for (const x of [p, ...p.je]) { expect(x.plan).toBe(x.ist + x.ausgefallen + x.unbekannt); expect(x.plan).toBe(std(x.l)) }
    expect(p.je.reduce((n, x) => n + x.plan, 0)).toBe(p.plan); expect(p.gruende.map((g) => g.grund).sort()).toEqual(['Durchführung nicht eingetragen', 'Niemand eingeteilt'])
  })
  it('ein leerer Platz zählt: 2 von 3 verlangten Personen eingeteilt → das ganze Team ist offen, wie im Rechenkern (JUMEAU-1, 24.12.)', () => {
    const o = { id: 's-4', name: 'Testdorf', stunden: 15, weg: [{}, { zustand: 'offen' }, { zustand: 'ja' }, { zustand: 'offen' }], bedingungen: [], fuenf: { geplant: ['06:00–14:00 Uhr', 'Name', 'verlangt: 3 Personen', 'Arbeitszeit: 7,5 Std. je Person, zusammen 15 Std.'] } }, w = { tagVon: () => '2026-12-25', ohneJa: () => 0 }
    const [x] = schichtenSchmal([o], w); expect(x).toMatchObject({ stunden: 15, leer: 7.5 }); const q = kopfZahlen({ schichten: [x], faelle: [], heute: H, uhr: '14:00' }).luecke; expect([q.kommt.std, q.woche]).toEqual([22.5, 22.5])
    expect(schichtenSchmal([{ ...o, stunden: 0, weg: [{}, { zustand: 'nein' }] }], w)[0].leer).toBe(22.5); expect(schichtenSchmal([{ ...o, fuenf: { geplant: ['06:00–14:00 Uhr'] } }], w)[0]).not.toHaveProperty('leer')
  })
  it('gearbeitet zählt Person für Person, wie die Kette der Lage: 2 von 3 eingetragen', () => {
    const p = kopfZahlen({ schichten: [S('x', '2026-12-21', { stunden: 22.5, getan: { ja: 15, nein: 0 } }), S('y', '2026-12-22', { stunden: 22.5, getan: { ja: 7.5, nein: 7.5 } })], faelle: [], heute: H, uhr: '14:00' }).planIst
    expect(p).toMatchObject({ plan: 45, ist: 22.5, ausgefallen: 7.5, unbekannt: 15, schichten: 2 }); expect(p.plan).toBe(std(p.l)); for (const a of ['ist', 'ausgefallen', 'unbekannt']) expect(p[a]).toBe(std(p.l.filter((q) => q.art === a)))
  })
  it('vorbei und zum Teil geleistet: offen ist nur der Rest; ohne Zusage zählt nie als offen (JUMEAU-1, 24.12.)', () => {
    const l = kopfZahlen({ schichten: [S('x', '2026-12-21', { stunden: 22.5, sperre: ['fahrzeug'], getan: { ja: 15, nein: 0 } }), S('y', '2026-12-21', { stunden: 22.5, sperre: ['person'], getan: { ja: 22.5, nein: 0 } }), S('v', '2026-12-22', { stunden: 15, zusage: 'offen', ohneJa: 7.5, getan: { ja: 7.5, nein: 0 } })], faelle: [], heute: H, uhr: '14:00' }).luecke
    expect(l.vorbei).toMatchObject({ std: 7.5, l: [{ id: 'x', std: 7.5 }] }); expect([l.kommt.std, l.zusage.std, l.offen]).toEqual([0, 0, 7.5])
  })
  it('Fälle nicht gelesen: nichts Erfundenes, die Lücke bleibt', () => { const o = kopfZahlen({ schichten: W, faelle: null, heute: H, uhr: '14:00' }); expect([o.dringend, o.luecke.moeglich, o.luecke.netto, o.luecke.nichtGerechnet]).toEqual([null, null, null, null]); expect(o.ng).toEqual(['Fälle nicht gelesen']); expect(o.luecke.kommt.std).toBe(24) })
  it('eine Quelle nicht gelesen: „mindestens“, mit ihrem Namen; keine falsche Ruhe', () => {
    const zu = [['person', 'Person'], ['fahrzeug', 'Fahrzeug']], q = (l) => kopfZahlen({ schichten: l, faelle: [], heute: H, uhr: '14:00' }).luecke
    const l = q([S('i', '2026-12-25', { ungelesen: zu }), S('k', '2026-12-25', { ungelesen: [zu[1]], zusage: 'offen', ohneJa: 3 }), S('d', H, { plan: 'nein', ungelesen: zu }), S('a', '2026-12-21', { ungelesen: zu })])
    expect(l.ng).toEqual([{ id: 'person', name: 'Person', schichten: 1, std: 8 }, { id: 'fahrzeug', name: 'Fahrzeug', schichten: 2, std: 13 }]); expect([l.kommt.std, l.zusage.std]).toEqual([8, 3]); expect(q([S('i', '2026-12-25')])).not.toHaveProperty('ng')
    const o = { id: 's', name: 'T', stunden: 8, weg: [], zeit: '07:00–15:00 Uhr', bedingungen: [{ id: 'person', titel: 'Person', zustand: 'offen', text: 'nicht gelesen: Nachweise' }, { id: 'fahrt', titel: 'Fahrt', zustand: 'offen', text: 'noch offen' }, { id: 'system', titel: 'System', zustand: 'offen', text: 'nicht gelesen' }] }
    expect(schichtenSchmal([o], { tagVon: () => H, ohneJa: () => 0 })[0].ungelesen).toEqual([['person', 'Person']])
  })
  it('eine ruhige Woche: keine Blockade, kein falscher Alarm', () => { const o = kopfZahlen({ schichten: [S('i', '2026-12-25')], faelle: [], heute: H, uhr: '14:00' }); expect([o.blockade, o.luecke.offen, o.luecke.netto, o.dringend.n]).toEqual([null, 0, 0, 0]) })
  it('aus dem Ding der Einsatzleitung: Uhrzeit, Stand und Sperre; auch mit der schmalen Form (LEIT)', () => {
    const o = { id: 's-2', name: 'Testdorf', stunden: 8, weg: [{}, { zustand: 'ja' }, { zustand: 'offen' }, { zustand: 'offen' }], bedingungen: [{ id: 'fahrzeug', zustand: 'blockiert' }, { id: 'fahrt', zustand: 'offen' }, { id: 'system', zustand: 'blockiert' }] }, o2 = { ...o, fuenf: { geplant: ['20:00–06:00 Uhr'] } }, w = { tagVon: () => H, ohneJa: () => 4 }
    for (const x of [o2, { ...o, fuenf: { geplant: '20:00–06:00 Uhr · Name · Arbeitszeit: 8 Std.' } }, { ...o, zeit: '20:00–06:00 Uhr' }]) expect(schichtenSchmal([x], w)[0]).toEqual({ id: 's-2', baustelle: 'Testdorf', tag: H, von: '20:00', bis: '06:00', stunden: 8, ohneJa: 4, plan: 'ja', zusage: 'offen', durch: 'offen', sperre: ['fahrzeug'] }); expect(schichtenSchmal([{ ...o, fuenf: { geplant: ['Uhrzeit nicht eingetragen'] } }], w)[0].von).toBe(null)
  })
  it('D2.kz: Schicht → Ding, Baustelle → Platz, Fall → Platz in f; Text sicher; ohne Woche null', () => {
    const KENN = Object.fromEntries(W.map((x, i) => [x.id, [['wochenplan', 0, 50 + i], ['einsatzleitung', 1, i]]])), D1 = { bs: [{ n: 'Testdorf' }, { n: 'Nord' }], ma: [], o: [], bahn: [[], [], [[], [], []]], h: {} }, B = { D1, KENN, mitarbeiter: [], heute: H, kw: 'KW 52', jetzt: Date.UTC(2026, 11, 23, 13), FAELLE: F.map((f) => ({ ...f, objekte: f.objekte || [] })) }
    const { kz } = restForm({ ...B, STUNDE: { schichten: W, bahnhoefe: [], wochen: [] } }); expect(kz.stand).toEqual([H, '14:00']); expect([kz.luecke.kommt, kz.luecke.zusage].map((q) => q.l.map((x) => x.d))).toEqual([[3, 5, 6], [4, 7]]); expect(kz.blockaden[kz.blockade].wer).toBe('vw'); expect(kz.dringend.l[0]).toMatchObject({ b: 0, wer: 'el', faelle: [0, 1] }); expect(kz.dringend.l[3].name).toBe('Tankbeleg &lt;fehlt&gt;'); expect(kz.planIst.je.map((x) => x.b).sort()).toEqual([0, 1]); expect(JSON.stringify(kz)).not.toContain('"id"'); expect(restForm(B).kz).toBe(null)
  })
})
