import { describe, it, expect } from 'vitest'
import { wacheNeu, pruefen, lesungAn, freigeben, aussetzen, alterMin, frischeVon, wacheText, wacheAus } from '../autopilotWache.js'
import { wahreLesung, lesungFuerAutopilot } from '../autopilotLesung.js'
import { laufen, betroffen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { seiteText } from '../../../../../scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs'
const T0 = Date.UTC(2026, 0, 5, 9), M = 60000, mensch = { wer: 'Geschäftsführung', darf: true }
const was = (w) => w.spur.map((e) => e.was)

describe('Autopilot · Wache', () => {
  it('das Alter ist die Zeit seit der wirklichen Lesung ; Grenzen 5 und 60 Minuten', () => {
    const w = wacheNeu({ jetzt: T0, lesung: T0 }); expect([0, 5, 6, 59, 60].map((m) => frischeVon(w, T0 + m * M))).toEqual(['frisch', 'frisch', 'alternd', 'alternd', 'veraltet'])
    expect(alterMin(w, T0 + 59 * M + 59999)).toBe(59); expect(pruefen(w, T0 + 59 * M).laeuft).toBe(true)
  })
  it('zu alt: er setzt sich aus, mit Grund und Spur ; die Runde der Uhr schreibt es nur einmal', () => {
    let w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 60 * M); expect([w.laeuft, w.art]).toEqual([false, 'veraltet']); expect(w.grund).toMatch(/60 Min\. alt/); w = pruefen(pruefen(w, T0 + 61 * M), T0 + 62 * M); expect(was(w)).toEqual(['ausgesetzt'])
  })
  it('dieselbe Kopie noch einmal gelesen macht die Daten nicht jünger, und keine Freigabe gelingt', () => {
    let w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M); const r = lesungAn(w, { gelesen: T0 }, T0 + 71 * M); expect(r.neuer).toBe(false); expect(alterMin(r.w, T0 + 71 * M)).toBe(71)
    const f = freigeben(r.w, mensch, T0 + 71 * M); expect(f.ok).toBe(false); expect(f.w.laeuft).toBe(false); expect(was(f.w)).toEqual(['ausgesetzt', 'gleiche Kopie', 'Freigabe abgelehnt'])
  })
  it('neue Daten allein geben ihn nie frei ; ein Mensch allein auch nicht ; beides zusammen ja', () => {
    const alt = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M); expect(freigeben(alt, mensch, T0 + 70 * M).ok).toBe(false)
    const neu = pruefen(lesungAn(alt, { gelesen: T0 + 71 * M }, T0 + 71 * M).w, T0 + 72 * M); expect(neu.laeuft).toBe(false)
    const ohne = freigeben(neu, { wer: 'Lager', darf: false }, T0 + 72 * M), wer = freigeben(neu, { darf: true }, T0 + 72 * M); expect([ohne.ok, wer.ok]).toEqual([false, false])
    const gut = freigeben(neu, mensch, T0 + 73 * M); expect([gut.ok, gut.w.laeuft]).toEqual([true, true]); expect(gut.w.spur.at(-1)).toMatchObject({ was: 'freigegeben', wer: 'Geschäftsführung', art: 'veraltet', lesung: T0 + 71 * M, um: T0 + 73 * M })
  })
  it('die Freigabe gilt nicht auf Vorrat: Wer vor den neuen Daten freigibt, muss es danach noch einmal tun', () => {
    const w = freigeben(pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M), mensch, T0 + 70 * M).w; expect(lesungAn(w, { gelesen: T0 + 71 * M }, T0 + 71 * M).w.laeuft).toBe(false)
  })
  it('kommt die neue Lesung und wird selbst alt, bevor jemand freigibt, bleibt er ausgesetzt', () => {
    const w = lesungAn(pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M), { gelesen: T0 + 71 * M }, T0 + 71 * M).w; expect(freigeben(w, mensch, T0 + 131 * M).ok).toBe(false)
  })
  it('ein Teil fehlt: ausgesetzt, auch wenn der Rest frisch ist ; wieder da genügt ohne Mensch nicht', () => {
    let w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), { gelesen: T0 + M, fehlt: ['Rechenkern'] }, T0 + M).w; expect([w.laeuft, w.art]).toEqual([false, 'luecke']); expect(freigeben(w, mensch, T0 + M).text).toMatch(/Rechenkern/)
    w = lesungAn(w, { gelesen: T0 + 2 * M }, T0 + 2 * M).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0 + 2 * M).ok).toBe(true)
  })
  it('gar keine Antwort: das Alter bleibt das der letzten Lesung, und nach 60 Minuten setzt er sich aus', () => {
    const w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), {}, T0 + 3 * M).w; expect(alterMin(w, T0 + 3 * M)).toBe(3); expect(was(w)).toEqual(['nicht gelesen']); expect(w.laeuft).toBe(true); expect(pruefen(w, T0 + 60 * M).art).toBe('veraltet')
  })
  it('nie gelesen, oder eine Lesung aus der Zukunft: nicht bewertbar, ausgesetzt, nie „0 Min.“', () => {
    for (const w of [wacheNeu({ jetzt: T0 }), wacheNeu({ jetzt: T0, lesung: T0 + 10 * M }), wacheNeu({ jetzt: T0, lesung: 'gestern' })]) { expect(alterMin(w, T0)).toBe(null); expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0).ok).toBe(false) }
    expect(lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), { gelesen: T0 + 10 * M }, T0).neuer).toBe(false)
  })
  it('die Uhr des Geräts wird zurückgestellt: ohne jüngere Lesung keine Freigabe', () => { const w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M); expect(freigeben(w, mensch, T0 + 10 * M).text).toMatch(/keine neuere Lesung/) })
  it('eine alte Antwort, die spät ankommt, ändert nichts', () => { const w = wacheNeu({ jetzt: T0, lesung: T0 }), r = lesungAn(w, { gelesen: T0 - 90 * M, fehlt: ['x'] }, T0); expect(r.w).toBe(w) })
  it('von Hand angehalten: neue Daten geben ihn nicht frei, ein zweiter Grund überschreibt den ersten nicht', () => {
    let w = aussetzen(wacheNeu({ jetzt: T0, lesung: T0 }), { art: 'hand', grund: 'Von Hand.', wer: 'Einsatzleitung' }, T0 + M); w = lesungAn(w, { gelesen: T0 + 2 * M }, T0 + 2 * M).w; expect([w.laeuft, w.art, w.wer]).toEqual([false, 'hand', 'Einsatzleitung']); expect(freigeben(w, mensch, T0 + 2 * M).ok).toBe(true)
  })
  it('die Probe-Uhr geht vor: die Daten altern mit, eine neue Lesung setzt das Alter wieder auf die echte Zeit', () => {
    const d = 1440 * M; let w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + M, d); expect(w.art).toBe('veraltet'); expect(alterMin(w, T0 + M, d)).toBe(1441); w = lesungAn(w, { gelesen: T0 + 2 * M }, T0 + 2 * M, d).w; expect(alterMin(w, T0 + 3 * M, d)).toBe(1); expect(freigeben(w, mensch, T0 + 3 * M, d).ok).toBe(true)
  })
  it('die Seite wird neu geladen: ausgesetzt bleibt ausgesetzt, die Spur bleibt ; ein kaputter Rest ist keine Erlaubnis', () => {
    const w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M), z = wacheAus(wacheText(w)); expect(z).toEqual(w); expect(lesungAn(z, { gelesen: T0 + 71 * M }, T0 + 71 * M).w.laeuft).toBe(false); for (const k of ['', '{', 'null', '{"laeuft":true}', null]) expect(wacheAus(k)).toBe(null)
  })
  it('viele Lesungen hintereinander verdrängen die Aussetzung nicht aus der Spur', () => {
    let w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M); for (let i = 1; i <= 1000; i++) w = lesungAn(w, { gelesen: T0 + 70 * M + i }, T0 + 70 * M + i).w; expect(was(w)).toEqual(['ausgesetzt', 'gelesen']); expect(w.spur[1].mal).toBe(1000)
    let l = wacheNeu({ jetzt: T0, lesung: T0 }); for (let i = 1; i <= 50; i++) l = lesungAn(l, { gelesen: T0 + i }, T0 + i).w; expect(l.spur).toEqual([])
  })
})

describe('Autopilot · die wirkliche letzte Lesung hinter den Bauern', () => {
  const T = (name, braucht, liefert, tabellen, fn) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, name]))) })
  const teile = () => [T('plan', [], ['PLAN'], ['schichten']), T('rechte', [], ['RECHTE'], ['regeln']), T('faelle', ['PLAN'], ['FAELLE'], []), T('ablaeufe', ['RECHTE'], ['ABLAEUFE'], []), { ...T('rest', ['PLAN', 'RECHTE'], ['D2'], []), gern: ['FAELLE', 'VERLAUF'] }, T('kern', ['PLAN'], ['Z_kern'], []), T('ged', ['RECHTE'], ['Z_ged'], [])]
  it('ein Bauer, der wegen EINER Tabelle neu rechnet, macht die anderen Zutaten nicht jünger', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); expect(lesungFuerAutopilot(K1, t)).toEqual({ gelesen: T0, fehlt: [] })
    const K2 = kontextNeu({ jetzt: T0 + 50 * M, alt: K1 }); await laufen(K2, t, { nur: betroffen(t, ['schichten']) }); expect(K2.zeiten.get('D2')).toBe(T0 + 50 * M); expect(wahreLesung(K2, t, 'D2')).toBe(T0); expect(wahreLesung(K2, t, 'Z_kern')).toBe(T0 + 50 * M); expect(lesungFuerAutopilot(K2, t).gelesen).toBe(T0)
    const K3 = kontextNeu({ jetzt: T0 + 55 * M, alt: K2 }); await laufen(K3, t); expect(lesungFuerAutopilot(K3, t).gelesen).toBe(T0 + 55 * M)
  })
  it('ein Teil scheitert: genannt, und der Rest gibt sich nicht als vollständig aus', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); t[1].rechne = async () => { throw new Error('nicht lesbar') }; const K2 = kontextNeu({ jetzt: T0 + M, alt: K1 }); await laufen(K2, t)
    expect(lesungFuerAutopilot(K2, t)).toEqual({ gelesen: T0 + M, fehlt: ['Abläufe', 'Stand der Seite', 'Rechte und Regeln'] }); expect(lesungFuerAutopilot(null, t).fehlt).toHaveLength(5)
  })
  it('was ein Bauer nur „gern“ nimmt: da zählt sein Alter mit, fehlt es, bleibt der Bauer lesbar, aber die fehlenden Fälle werden genannt', async () => {
    const t = teile(), K = kontextNeu({ jetzt: T0 }); await laufen(K, t); K.zeiten.set('FAELLE', T0 - 9 * M); expect(wahreLesung(K, t, 'D2')).toBe(T0 - 9 * M)
    K.werte.delete('FAELLE'); K.zeiten.delete('FAELLE'); expect(wahreLesung(K, t, 'D2')).toBe(T0); expect(lesungFuerAutopilot(K, t).fehlt).toEqual(['Fälle'])
  })
})

describe('Autopilot · die Fassung für die Seite', () => {
  it('ist dieselbe Regel, ohne import und export', () => {
    const t = seiteText(), W = new Function(t + 'return WACHE')(); expect(t).not.toMatch(/^export |^import /m); const w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M); expect(W.pruefen(W.wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M)).toEqual(w); expect(W.freigeben(w, mensch, T0 + 70 * M)).toEqual(freigeben(w, mensch, T0 + 70 * M))
  })
})
