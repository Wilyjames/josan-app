import { describe, it, expect } from 'vitest'
import { abdruck, wege } from '../wege.js'
import { teil, wegeSeite } from '../teile/wege.js'
import { teilFehler } from '../lauf.js'
import { leseFehlerMelden, leseFehlerFrei } from '../../../../lib/leseFehler.js'
const TAG = { heute: '2026-03-04', montag: '2026-03-02' }   // Mittwoch
const o = (id, zustand = 'ok', links = [], mehr = {}) => ({ id, name: 'Übung ' + id, stufe: '', zustand, links, ...mehr })
const schicht = (k, t, bed = {}, links = []) => ({ ...o(`schicht:${k}-${t}`, 'ok', [...links, 'baustelle:' + k]), art: 'schicht', name: 'Ort ' + k, bedingungen: ['person', 'einweisung', 'fahrzeug', 'fahrt', 'unterkunft', 'material', 'kraftstoff', 'system'].map((c) => ({ id: c, titel: c, text: c + ' ' + (bed[c] || 'ok'), zustand: bed[c] || 'ok' })) })
const H = (objekte = []) => ({ m: { objekte } })
const welt = (h = {}) => ({ fuhrpark: H(h.fz || [o('fahrzeug:1', 'ok', ['mitarbeiter:a']), o('fahrzeug:2')]), fahrgemeinschaft: H(h.fg || [o('fahrgemeinschaft:9', 'ok', ['fahrzeug:1', 'schicht:0-2'])]), unterkunft: H(h.uk || [o('haus:1', 'ok', ['mitarbeiter:a'])]), material: H(h.mt || [o('artikel:1')]), kraftstoff: H(), mitarbeiter: H(h.ma || [o('mitarbeiter:a')]), 'profil/einsatzleiter': H(h.sch || [0, 1, 2, 3].flatMap((t) => [schicht(0, t, {}, ['mitarbeiter:a', 'fahrzeug:1', 'haus:1']), schicht(1, t, {}, ['mitarbeiter:b'])])) })
const S = (bed0, links0 = ['mitarbeiter:a', 'fahrzeug:1', 'haus:1'], bed1 = {}) => [0, 1, 2, 3].flatMap((t) => [schicht(0, t, bed0, links0), schicht(1, t, bed1, ['mitarbeiter:b'])])
const w = (a, b, ta = TAG, tb = TAG) => wege(abdruck(a, ta), abdruck(b, tb)), kurz = (l) => l.map((x) => [x.von, x.bruecken.join('+'), x.orte.map((q) => q.name + ' ' + q.n).join(), x.art])
const panne = { fz: [o('fahrzeug:1', 'blockiert', ['mitarbeiter:a']), o('fahrzeug:2')], fg: [o('fahrgemeinschaft:9', 'blockiert', ['fahrzeug:1', 'schicht:0-2'])], sch: S({ fahrzeug: 'blockiert', fahrt: 'offen' }) }
describe('Propagation: ein Handgriff, ein Weg', () => {
  it('Panne: Fuhrpark → Brücken Fahrzeug und Fahrt → Baustelle, ein Weg, nur kommende Schichten', () => { const l = w(welt(), welt(panne)); expect(kurz(l)).toEqual([['fuhrpark', 'fahrzeug+fahrt', 'Ort 0 2', 'zu']]); expect(l[0].text).toBe('fahrzeug blockiert') })
  it('wieder frei: derselbe Weg, andere Farbe; danach still', () => { expect(kurz(w(welt(panne), welt()))).toEqual([['fuhrpark', 'fahrzeug+fahrt', 'Ort 0 2', 'frei']]); expect(w(welt(panne), welt(panne))).toEqual([]) })
  it('ein anderes Fahrzeug, ohne gewechselte Bedingung: der Weg beginnt beim neuen Fahrzeug', () => { const l = w(welt(), welt({ sch: S({}, ['mitarbeiter:a', 'fahrzeug:2', 'haus:1']) })); expect(kurz(l)).toEqual([['fuhrpark', 'fahrzeug', 'Ort 0 2', 'anders']]); expect(l[0].id).toBe('fahrzeug:2') })
  it('ein Bett ist weg: die Unterkunft ist der Anfang, auch wenn das Haus selbst gleich bleibt', () => { expect(kurz(w(welt(), welt({ sch: S({ unterkunft: 'offen' }, ['mitarbeiter:a', 'fahrzeug:1']) })))).toEqual([['unterkunft', 'unterkunft', 'Ort 0 2', 'zu']]) })
  it('zwei verschiedene Handgriffe bleiben zwei Wege, der schlimmere zuerst', () => { expect(kurz(w(welt(), welt({ ...panne, mt: [o('artikel:1', 'offen', ['schicht:1-3'])], sch: S({ fahrzeug: 'blockiert', fahrt: 'offen' }, undefined, { material: 'offen' }) }))).map((x) => x[0])).toEqual(['fuhrpark', 'material']) })
  it('neu geplant: Wochenplan → Baustelle', () => { expect(kurz(w(welt(), welt({ sch: S({ person: 'offen' }, ['mitarbeiter:c', 'fahrzeug:1', 'haus:1']) })))).toEqual([['wochenplan', 'person', 'Ort 0 2', 'zu']]) })
  it('keine Ursache gefunden: der Weg beginnt an der Brücke, nichts wird erfunden', () => { expect(kurz(w(welt(), welt({ sch: S({ system: 'blockiert' }) })))).toEqual([[null, 'system', 'Ort 0 2', 'zu']]) })
  it('neuer Tag, neue Woche, erste Lesung, fehlendes Haus: kein Weg', () => {
    expect(w(welt(), welt(panne), TAG, { ...TAG, heute: '2026-03-05' })).toEqual([]); expect(w(welt(), welt(panne), TAG, { heute: '2026-03-09', montag: '2026-03-09' })).toEqual([]); expect(wege(null, abdruck(welt(), TAG))).toEqual([]); expect(w(welt(), { ...welt(panne), 'profil/einsatzleiter': { fehler: 'x' } })).toEqual([])
  })
})
describe('Teil wege', () => {
  const K = (RESS, davor) => ({ RESS, ...TAG, jetzt: Date.parse('2026-03-04T09:00:00Z'), werte: new Map(davor ? [['WEGE', davor]] : []), letzte: new Map() })
  it('hat die Form eines Teils', () => expect(teilFehler(teil)).toEqual([]))
  it('nach dem Ausfall fragt er von selbst noch einmal, ein fehlendes Haus allein tut das nicht', async () => {
    const K = (RESS, WEGE) => ({ ...TAG, RESS, jetzt: 0, werte: new Map(WEGE ? [['WEGE', WEGE]] : []) }); leseFehlerMelden('state:fuhrpark', { status: 503 }); const weg = await teil.rechne(K(welt())); expect(teil.nochmal(weg)).toBe(true)
    leseFehlerFrei('state:fuhrpark'); const da = await teil.rechne(K(welt(), weg.WEGE)); expect([teil.nochmal(da), da.WEGE.nichtGelesen]).toEqual([false, false]); expect(teil.nochmal(await teil.rechne(K({ ...welt(), fuhrpark: { fehler: 'kein Recht' } })))).toBe(false)
  })
  it('eine gefallene Lesung erfindet nichts, und danach wird mit dem letzten guten Stand verglichen', async () => {
    const eins = (await teil.rechne(K(welt()))).WEGE; expect(eins.l).toEqual([]); leseFehlerMelden('state:fuhrpark', { status: 503 })
    const zwei = (await teil.rechne(K(welt({ fz: [], sch: S({ fahrzeug: 'blockiert' }) }), eins))).WEGE; expect([zwei.l, zwei.nichtGelesen]).toEqual([[], true]); expect(wegeSeite(zwei)).toBe(null); leseFehlerFrei('state:fuhrpark')
    const drei = (await teil.rechne(K(welt(), zwei))).WEGE; expect([drei.l, drei.nichtGelesen]).toEqual([[], false]); const vier = (await teil.rechne(K(welt(panne), zwei))).WEGE; expect(wegeSeite(vier).l).toHaveLength(1)
  })
})
