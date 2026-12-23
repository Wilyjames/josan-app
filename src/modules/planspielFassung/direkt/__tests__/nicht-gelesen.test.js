import { describe, it, expect } from 'vitest'
import { laufen, betroffen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { nichtGelesenListe, nichtLesbar, zuletztMerken, KEIN_RECHT } from '../nichtGelesen.js'
const T = (name, braucht, liefert, fn, tabellen = []) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, 1]))) })
const kaputt = (e) => async () => { throw e }
describe('planspielFassung · direkt · nicht gelesen', () => {
  it('eine Panne ist eine Zeile; was daran hängt, nennt sie, auch über eine Zwischenstufe', async () => {
    const t = [T('quellen', [], ['Q'], kaputt(new Error('boom'))), T('zwischen', ['Q'], ['XY']), T('fall', ['XY'], ['FAELLE']), T('signale', [], ['SIGNALE'])]
    const { bericht } = await laufen(kontextNeu({}), t), l = nichtGelesenListe(bericht, t)
    expect(l.map((x) => x.teil)).toEqual(['quellen', 'fall']); expect(l[1]).toMatchObject({ kurz: 'nicht gelesen', weil: ['quellen'], satz: 'Fälle: nicht gelesen. Es fehlt: Wochenplan und Regeln.' })
  })
  it('ein Verbot ist keine Panne, auch nicht für das, was daran hängt', async () => {
    const t = [T('a', [], ['BAU'], kaputt(new Error('app_state: permission denied for table app_state'))), T('b', ['BAU'], ['FAELLE'])]
    const { bericht } = await laufen(kontextNeu({}), t); expect(nichtGelesenListe(bericht, t).map((x) => x.kurz)).toEqual([KEIN_RECHT, KEIN_RECHT])
  })
  it('der alte Wert steht nur mit der Uhrzeit SEINER Lesung da', async () => {
    let an = true; const t = [T('a', [], ['BAU'], async () => { if (!an) throw new Error('Failed to fetch'); return { BAU: 1 } }, ['ta']), T('s', [], ['SIGNALE'], null, ['ts'])], t1 = Date.UTC(2026, 11, 22, 23, 30), t2 = t1 + 600000
    const K = kontextNeu({ jetzt: t1 }), z = zuletztMerken((await laufen(K, t)).bericht, t1); an = false
    const { bericht } = await laufen(K, t, { nur: betroffen(t, ['ta']) }); zuletztMerken(bericht, t2, z); expect(K.werte.has('BAU')).toBe(false)
    expect(nichtGelesenListe(bericht, t, z)).toEqual([{ teil: 'a', was: 'Zahlen der Häuser', wo: 'alle Häuser', kurz: 'nicht gelesen', satz: 'Zahlen der Häuser: nicht gelesen. Letzter Stand: 23.12.2026 00:30.', weil: [], zuletzt: '23.12.2026 00:30' }]); expect(z.get('s')).toBe(t1)
  })
  it('« gesperrt » (Verbot des Servers) heißt: für dein Profil nicht sichtbar', () => { const t = [T('a', [], ['BAU']), T('b', ['BAU'], ['FAELLE'])]; expect(nichtGelesenListe([{ name: 'a', zustand: 'gesperrt', grund: 'x' }, { name: 'b', zustand: 'ausgelassen', grund: 'es fehlt BAU' }], t).map((x) => x.kurz)).toEqual([KEIN_RECHT, KEIN_RECHT]) })
  it('alles gelesen: keine Zeile', async () => { const t = [T('a', [], ['BAU'])]; expect(nichtGelesenListe((await laufen(kontextNeu({}), t)).bericht, t)).toEqual([]) })
  it('die Gründe in den Worten der Seite', () => {
    expect(nichtLesbar({ code: '42501' })).toBe(KEIN_RECHT); expect(nichtLesbar({ code: 'PGRST202', message: 'x' })).toMatch(/kennt diese Lesung noch nicht/); expect(nichtLesbar({ code: 'PGRST301' })).toMatch(/Anmeldung/); expect(nichtLesbar(new TypeError('Failed to fetch'))).toMatch(/keine Antwort/); expect(nichtLesbar(null)).toBe('nicht gelesen')
  })
})
