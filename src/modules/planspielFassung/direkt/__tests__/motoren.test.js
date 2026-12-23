import { describe, it, expect } from 'vitest'
import { teil, kriseTitel, optionsTitel, weitereWochen } from '../teile/motoren.js'
import { wocheTag } from '../motoren/hilfen.js'
import { spiele, krise } from './_motorenwelt.js'
const e = (K, id) => K.MOTTEIL[id].ergebnis
describe('direkt · motoren (1 bis 5)', () => {
  it('schreibt die fünf Motoren; „braucht“ ist vollständig', async () => {
    const { K, schlecht } = await spiele([teil]); expect(schlecht).toEqual([]); expect(Object.keys(K.MOTTEIL)).toEqual(['ziel', 'geht', 'folgen', 'plan', 'halt'])
    expect(e(K, 'ziel').ziele[0].braucht.personen[0]).toMatchObject({ name: 'Erfunden Eins', schichten: 1, offen: ['Zusage'] }); expect(e(K, 'geht')).toMatchObject({ kw: 'KW 1', schichten: 2, sicher: 8, zuBestaetigen: 2 })
    expect(e(K, 'geht').baustellen[0]).toMatchObject({ name: 'Nord', blockiert: 1, offen: 1 }); expect(e(K, 'geht').baustellen[0].bedingungen['bed.person_regel'].fehlt[0]).toMatchObject({ text: 'niemand', zahl: 1 })
    expect(e(K, 'folgen').jeArt).toEqual({ Ausfall: 2 }); expect(e(K, 'folgen').liste[0].schichten).toEqual(['schicht:0-1']); expect(e(K, 'plan').optionen[0].schritte[0]).toMatchObject({ objekt: 'schicht:0-1', fahrzeug: 'ZZ-T 1' })
  })
  it('die Krise bekommt ihren Titel aus ihren Ereignissen, nie aus einem festen Fall', () => {
    expect(kriseTitel(krise)).toBe('Zwei Störungen zugleich: zwei Schichten in Nord ohne Person, ZZ-T 1 ohne TÜV'); expect(kriseTitel(null)).toBe('Heute keine zwei Störungen zugleich'); expect(kriseTitel({ ergebnis: { ereignisse: [{ art: 'panne', satz: 'ZZ-T 1 fällt aus.' }] } })).toBe('Eine Störung: ZZ-T 1 fällt aus')
  })
  it('die folgenden Wochen sagen, ob ein Plan da ist, auch über den Jahreswechsel', () => {
    expect(wocheTag('2026-12-28')).toBe('28.12-03.01.27')
    const w = weitereWochen({ montag: '2026-12-21', wochen: [{ tag: '28.12-03.01.27' }], engagements: [{ engagementId: '28.12-03.01.27|0|1' }] }); expect(w.map((x) => x.kw)).toEqual(['KW 53', 'KW 1']); expect(w[0].stand).toMatch(/1 Schicht\. Geprüft/); expect(w[1]).toMatchObject({ von: '04.01.2027', bis: '10.01.2027' }); expect(w[1].stand).toMatch(/keinen Wochenplan/)
    expect(weitereWochen({ montag: '2026-12-21', wochen: null })[0].stand).toMatch(/nicht gelesen/)
  })
  it('zählt verschiedene Fahrzeuge und nennt nie einen Grund für einen Ausfall', async () => {
    expect(optionsTitel({ titel: '3 Fahrzeuge wechseln', schritte: [{ fahrzeugId: 'a' }, { fahrzeugId: 'a' }, { fahrzeugId: 'a' }] })).toBe('1 Fahrzeug wechselt (in 3 Schichten)'); expect(optionsTitel({ titel: '1 Person springt ein', schritte: [] })).toBe('1 Person springt ein')
    const { K } = await spiele([teil]), s = e(K, 'halt').szenarien[0].schritte[0]; expect(s).toMatchObject({ t: 'Ausfall', satz: 'Eine Person fällt aus.', verloren: 1, offen: 0, orte: ['berichte'] }); expect(JSON.stringify(K.MOTTEIL)).not.toMatch(/krank/i)
  })
  it('was nicht gelesen ist, wird gesagt und nie als Null gezeigt', async () => {
    const { K, schlecht } = await spiele([teil], { VORG: null, ROH: null, KRISEECHT: null, WO: { welt: null }, Q: {}, SCHWACH: { wert: null, grund: 'Der Wochenplan ist nicht gelesen.', welt: null }, BAU: {}, VORSCHLAG: { gelesen: false, grund: 'Der Wochenplan ist nicht gelesen.', lage: null, optionen: [], nichtGelesen: [] } })
    expect(schlecht).toEqual([]); expect(e(K, 'folgen')).toMatchObject({ ereignisse: null, vorgaenge: null, nichtGelesen: ['Folgen der Ereignisse: nicht gelesen'] }); expect(e(K, 'geht')).toMatchObject({ satz: 'Der Wochenplan ist nicht gelesen.', schichten: null, stunden: null, sicher: null }); expect(e(K, 'halt')).toMatchObject({ geprueft: null, satz: 'Der Wochenplan ist nicht gelesen.' }); expect(e(K, 'plan').krise.satz).toBe('Nicht gelesen.')
  })
  it('eine Woche ohne Schicht ist nicht „voll besetzt“', async () => {
    const V = { ueberblick: 'Diese Woche ist jede Stunde besetzt. Nichts zu tun.', lage: { danach: { schichten: 0, schichtenOffen: 0, minutenGedeckt: 0, minutenZuBestaetigen: 0 } } }, { K } = await spiele([teil], { VORSCHLAG: V })
    expect(e(K, 'geht').satz).toMatch(/noch keine Schicht im Plan/); expect(e(K, 'plan').satz).toBe(e(K, 'geht').satz)
  })
})
