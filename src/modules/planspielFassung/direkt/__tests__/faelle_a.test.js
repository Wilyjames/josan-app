import { describe, expect, it } from 'vitest'
import { faelleWelt, faelleLauf } from './_faelleWelt.js'
import { teil, kastenPfad } from '../teile/faelle_a.js'
import { tageText, sonntagVon } from '../faelle/regeln.js'
const je = (l) => Object.fromEntries(l.map((f) => [f.sorteId, f]))
describe('faelle_a', () => {
  for (const heute of ['2026-12-23', '2027-02-10']) it(`findet jede Sorte in den Daten, Tag ${heute}`, async () => {
    const w = faelleWelt(heute), { FAELLE_A } = await faelleLauf(w), f = je(FAELLE_A), D = (n) => w.tag(n).split('-').reverse().join('.')
    expect(FAELLE_A.map((x) => x.id)).toEqual(['niemand-groesserort', 'posten-testdorf', 'abgesagt-neinheim', 'zusage-fehlt', 'tuev-xxab1'])
    expect(f.niemand).toMatchObject({ was: 'Drei Schichten von Donnerstag bis Samstag haben keine Person.', stunden: 24, weitere: '1 weitere Baustelle dieser Art', objekte: ['schicht:1-3', 'schicht:1-4', 'schicht:1-5'], frist: `${D(3)}, 06:00 Uhr`, rechnung: { ids: [3, 4, 5].map((d) => `${w.wk}|1|${d}`) } })
    expect(f.posten).toMatchObject({ titel: `Testdorf: eine 100 SI fehlt am ${D(4)}`, was: 'Verlangt sind zwei 100 SI, eingeteilt ist eine Person.', stunden: 8 })
    expect(f.abgesagt).toMatchObject({ person: 'Nora Nein', titel: 'Neinheim: zwei Schichten abgelehnt', stunden: 15, was: `Zwei Schichten am ${D(3)} und ${D(5)} sind abgelehnt. Ein Ersatz fehlt.` })
    expect(f.abgesagt.rechnung.ev.map((e) => [e.von, e.bis])).toEqual([[w.tag(3), w.tag(3)], [w.tag(5), w.tag(5)]])   // deux jours séparés : jamais le jour du milieu
    expect(f.zusage).toMatchObject({ titel: '1 Person ohne Zusage', ursache: 'Keine Antwort', frist: `${D(4)}, 06:00 Uhr`, wennKeineAntwort: 'So wirkt es, wenn diese Person ab Donnerstag nicht kommt.' }); expect(f.zusage.rechnung.ev[0]).toMatchObject({ von: w.tag(3), bis: w.tag(6) })
    expect(f.tuev).toMatchObject({ titel: 'XX-AB 1: der TÜV ist abgelaufen', person: 'Vera Wagen', objekte: ['fahrzeug:f1', 'schicht:4-4'], baustelle: 'Wagenau', stunden: 1.5 }); expect(f.tuev.was).toMatch(/an einem Tag vergeben/)
  })
  it('kein Befund, kein Fall: eine Abwesenheit ist keine Absage', async () => { expect((await faelleLauf(faelleWelt('2026-12-23', { leer: true }))).FAELLE_A).toEqual([]) })
  it('ein nicht gelesenes Haus nimmt nur seine Sorten mit, und sagt es', async () => {
    const w = faelleWelt('2026-12-23'); w.werte.BAU.fuhrpark = { m: null }; const r = await faelleLauf(w)
    expect(r.FAELLE_A.map((x) => x.sorteId)).toEqual(['niemand', 'posten', 'abgesagt', 'zusage']); expect(r.nichtGelesen).toEqual([{ sorte: 'TÜV abgelaufen', grund: 'Fuhrpark: nicht gelesen' }])
    expect((await faelleLauf(faelleWelt('2026-12-23'))).nichtGelesen).toEqual([])
  })
  it('ein Fahrzeug-Punkt von heute geht vor dem Vorschlag der Woche; ohne beides kein Fall', async () => {
    const w = faelleWelt('2026-12-23'); w.werte.VORSCHLAG = { optionen: [{ schritte: [{ schichtId: `${w.wk}|4|4`, fahrzeugId: 'f1' }] }] }
    expect(je((await faelleLauf(w)).FAELLE_A).fahrzeug).toMatchObject({ baustelle: 'Wagenau', weitere: '1 Schicht der Woche braucht dafür ein anderes Fahrzeug' })
    w.werte.HEUTEROT = { punkte: [{ id: `SCHICHT|${w.wk}|3|3`, minuten: 480, text: 'Kein Fahrzeug.', gruende: [{ code: 'FAHRZEUG_OFFEN', text: 'Kein Fahrzeug' }] }] }
    expect(je((await faelleLauf(w)).FAELLE_A).fahrzeug).toMatchObject({ baustelle: 'Neinheim', was: 'Kein Fahrzeug.' })
  })
  it('am Sonntag rechnet „ab morgen“ in der nächsten Woche weiter', async () => { expect(sonntagVon('2026-12-27')).toBe('2026-12-27'); expect(sonntagVon('2026-12-28')).toBe('2027-01-03'); expect(tageText(['2026-12-22', '2026-12-24'])).toBe('Dienstag und Donnerstag'); expect(kastenPfad('2027-01-02', 'x|7|5')).toBe('/plan/kw53-2026/kasten-7') })
  it('ist ein Teil des Vertrags', () => { expect(teil).toMatchObject({ name: 'faelle_a', liefert: ['FAELLE_A'], tabellen: [] }) })
})
