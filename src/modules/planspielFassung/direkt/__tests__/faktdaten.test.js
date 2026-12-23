import { describe, expect, it } from 'vitest'
import { berlin } from '../kontext.js'
import { datenAus, datumText, tagAusText } from '../zeit/daten.js'
import { datenForm } from '../bauer/zeitreise.js'
const o = { berlinTag: berlin, heute: '2026-12-23' }, je = (r, id) => Object.fromEntries(r.d[id].map((z) => [z.n, z]))
describe('die Daten eines Fakts', () => {
  it('ein Tag bleibt ein Tag, ein Zeitpunkt wird Berliner Zeit, Unlesbares wird nie geraten', () => {
    expect(datumText('2026-12-23', berlin)).toBe('23.12.2026'); expect(datumText('2026-12-22T23:30:00Z', berlin)).toBe('23.12.2026, 00:30 Uhr'); expect(datumText('2026-07-01T22:30:00Z', berlin)).toBe('02.07.2026, 00:30 Uhr'); expect([datumText('bald', berlin), datumText(null, berlin), tagAusText('irgendwann'), tagAusText('07.10.26'), tagAusText('2026-10-07')]).toEqual([null, null, null, '2026-10-07', '2026-10-07'])
  })
  it('immer vier Zeilen in derselben Reihenfolge; leer und „hält die App nicht fest“ sind zwei Dinge', () => {
    const r = datenAus({ verwaltung: { dokumente: [{ id: 'a', createdAt: '2026-01-02T08:00:00Z', ablaufAm: '2026-12-01' }], medizinisch: () => false } }, o), z = r.d['dokument:a']
    expect(z.map((x) => x.n)).toEqual(['Passiert', 'Gemeldet', 'Eingetragen', 'Gültig']); expect(z.map((x) => x.z)).toEqual(['leer', 'nie', 'da', 'da']); expect(z[3]).toMatchObject({ t: 'bis 01.12.2026', was: 'abgelaufen' })
  })
  it('ein medizinisches und ein gelöschtes Dokument geben nichts preis', () => expect(datenAus({ verwaltung: { dokumente: [{ id: 'm' }, { id: 'l', deletedAt: 'x' }], medizinisch: (d) => d.id === 'm' } }, o).d).toEqual({}))
  it('eine Quelle, die nicht gelesen ist, steht mit Namen da', () => { const r = datenAus({ antraege: [] }, o); expect(r.ng).toContain('Fuhrpark'); expect(r.ng).not.toContain('Abwesenheiten') })
  it('Abwesenheit: morgen steht noch bevor; ohne Ende bleibt das Ende offen', () => { const x = je(datenAus({ antraege: [{ id: 1, von: '2026-12-24', erstellt: '2026-12-22T09:00:00Z' }] }, o), 'abwesenheit:1'); expect(x.Passiert.was).toBe('steht noch bevor'); expect(x['Gültig'].t).toBe('ab 24.12.2026, Ende offen') })
  it('Schicht und Leistungsnachweis: Konstat, Einreichung und erster Eintrag; ohne Verlauf „nicht gelesen“', () => {
    const s = { b: 1, d: 0, tag: '2026-12-21', montag: '2026-12-21', uhrzeit: '22:00–06:00', ende: 10, jetzt: 20 }, r = datenAus({ schichten: [s], konstat: () => '2026-12-22T05:10:00Z', nachweis: () => ({ ts: '2026-12-22T06:00:00Z', geprueftAm: '2026-12-22T07:00:00Z' }) }, o)
    expect(je(r, 'schicht:1-0')).toMatchObject({ Passiert: { was: 'vorbei' }, Gemeldet: { t: '22.12.2026, 06:10 Uhr' }, Eingetragen: { z: 'ng' } }); expect(je(r, 'ln:2026-12-21:1-0')).toMatchObject({ Gemeldet: { t: '22.12.2026, 07:00 Uhr' }, 'Geprüft': { z: 'da' } })
  })
  it('vom Bett zählt die laufende Belegung, nicht eine beendete', () => { const x = je(datenAus({ unterkunft: [{ id: 'u', belegungen: [{ bett: '1', von: '2026-01-01', bis: '2026-02-01' }, { bett: '1', von: '2026-12-20', bis: '2026-12-30' }] }] }, o), 'bett:u:1'); expect(x['Gültig'].t).toBe('20.12.2026 bis 30.12.2026') })
  it('die Seite bekommt Nummern: dieselbe Schicht in jedem Haus', () => { const F = { stand: 1, ng: [], d: { 'schicht:1-0': [{ n: 'Passiert', z: 'da', t: 'x' }], 'weg:1': [] } }; expect(Object.keys(datenForm(F, { 'schicht:1-0': [['a', 0, 7]], 'schicht:2026-12-21:1-0': [['b', 1, 9]] }, '2026-12-21').d)).toEqual(['7', '9']) })
})
