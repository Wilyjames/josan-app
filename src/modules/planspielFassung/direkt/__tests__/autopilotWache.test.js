import { describe, it, expect } from 'vitest'
import { wacheNeu, pruefen, lesungAn, freigeben, aussetzen, vorHandeln, alterMin, frischeVon, hindernis, offeneQuellen, wacheText, wacheAus, WACHE_REGEL } from '../autopilotWache.js'
import { wahreLesung, lesungFuerAutopilot, autopilotLesungNeu } from '../autopilotLesung.js'
import { laufen, betroffen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { leseFehlerListe, aufLeseFehler, leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'
import { seiteText } from '../../../../../scripts/planspiel-direkt-autopilot-1223/seite-bauen.mjs'
const T0 = Date.UTC(2026, 0, 5, 9), M = 60000, mensch = { wer: 'Geschäftsführung', darf: true }
const was = (w) => w.spur.map((e) => e.was), voll = (gelesen, fehlt = [], mehr = {}) => ({ gelesen, fehlt, ...mehr })   // eine vollständige Antwort nennt immer Uhrzeit UND Liste
/** Er steht, weil die Lesung direkt vor dem Handeln misslungen ist (24.12. : Das Alter allein hält ihn nie an). */
const gestoppt = (min = 70) => vorHandeln(wacheNeu({ jetzt: T0, lesung: T0 }), undefined, T0 + min * M).w

describe('Autopilot · Wache', () => {
  it('das Alter ist die Zeit seit der wirklichen Lesung ; kein Alter hält ihn an (Chef, 24.12.: die Grenze von 60 Min. ist weg)', () => {
    const w = wacheNeu({ jetzt: T0, lesung: T0 }); expect([0, 5, 6, 59, 60, 600, 100000].map((m) => frischeVon(w, T0 + m * M))).toEqual(['frisch', 'frisch', 'alternd', 'alternd', 'alternd', 'alternd', 'alternd']); expect(WACHE_REGEL).not.toHaveProperty('veraltetMin')
    expect(alterMin(w, T0 + 59 * M + 59999)).toBe(59); for (const m of [59, 60, 61, 600, 100000]) { expect(pruefen(w, T0 + m * M)).toBe(w); expect(hindernis(w, T0 + m * M)).toBe(null) }
  })
  it('direkt vor dem Handeln neu gelesen: gelungen = er handelt, wie alt die Daten davor auch waren ; misslungen = er setzt sich aus und sagt es, nur einmal', () => {
    const w0 = wacheNeu({ jetzt: T0, lesung: T0 }), j = T0 + 600 * M, gut = vorHandeln(w0, voll(j, [], { um: j }), j, { ab: j }); expect([gut.darf, gut.text, gut.w.laeuft, alterMin(gut.w, j)]).toEqual([true, '', true, 0])
    for (const [d, satz] of [[undefined, /Die App hat nicht geantwortet\./], [{}, /keine gültige Uhrzeit und keine Liste der Quellen/], [{ gelesen: j }, /keine Liste der Quellen/], [voll(T0), /die Lesung von vorher/], [voll(j - M, [], { um: j - M }), /die Lesung von vorher/]]) {
      const r = vorHandeln(w0, d, j, { ab: j }); expect([r.darf, r.w.laeuft, r.w.art]).toEqual([false, false, 'lesung']); expect(r.text).toMatch(satz); expect(r.w.grund).toBe(r.text); expect(r.text).toMatch(/^Vor dem Handeln nicht neu gelesen/)
    }
    const luecke = vorHandeln(w0, voll(j, ['Wochenplan'], { um: j }), j, { ab: j }); expect([luecke.darf, luecke.w.art, luecke.text]).toEqual([false, 'luecke', 'Nicht gelesen: Wochenplan.'])
    let w = gestoppt(); w = pruefen(pruefen(w, T0 + 71 * M), T0 + 72 * M); expect(was(w)).toEqual(['nicht gelesen', 'ausgesetzt']); expect(vorHandeln(w, voll(T0 + 73 * M, [], { um: T0 + 73 * M }), T0 + 73 * M, { ab: T0 + 73 * M }).darf).toBe(false)   // steht er, handelt er nicht: Erst gibt ein Mensch ihn frei
  })
  it('dieselbe Kopie noch einmal gelesen macht die Daten nicht jünger, und keine Freigabe gelingt', () => {
    let w = gestoppt(); const r = lesungAn(w, voll(T0), T0 + 71 * M); expect(r.neuer).toBe(false); expect(alterMin(r.w, T0 + 71 * M)).toBe(71)
    const f = freigeben(r.w, mensch, T0 + 71 * M); expect(f.ok).toBe(false); expect(f.w.laeuft).toBe(false); expect(f.text).toMatch(/noch nicht wieder ganz gelesen/); expect(was(f.w)).toEqual(['nicht gelesen', 'ausgesetzt', 'gleiche Kopie', 'Freigabe abgelehnt'])
  })
  it('neue Daten allein geben ihn nie frei ; ein Mensch allein auch nicht ; beides zusammen ja', () => {
    const alt = gestoppt(); expect(freigeben(alt, mensch, T0 + 70 * M).ok).toBe(false)
    const neu = pruefen(lesungAn(alt, voll(T0 + 71 * M), T0 + 71 * M).w, T0 + 72 * M); expect(neu.laeuft).toBe(false)
    const ohne = freigeben(neu, { wer: 'Lager', darf: false }, T0 + 72 * M), wer = freigeben(neu, { darf: true }, T0 + 72 * M); expect([ohne.ok, wer.ok]).toEqual([false, false])
    const gut = freigeben(neu, mensch, T0 + 73 * M); expect([gut.ok, gut.w.laeuft]).toEqual([true, true]); expect(gut.w.spur.at(-1)).toMatchObject({ was: 'freigegeben', wer: 'Geschäftsführung', art: 'lesung', lesung: T0 + 71 * M, um: T0 + 73 * M })
  })
  it('die Freigabe gilt nicht auf Vorrat: Wer vor den neuen Daten freigibt, muss es danach noch einmal tun', () => {
    const w = freigeben(gestoppt(), mensch, T0 + 70 * M).w; expect(lesungAn(w, voll(T0 + 71 * M), T0 + 71 * M).w.laeuft).toBe(false)
  })
  it('kommt die neue Lesung und wird selbst alt, bevor jemand freigibt: Das Alter hält die Freigabe nicht auf (24.12.)', () => {
    const w = lesungAn(gestoppt(), voll(T0 + 71 * M), T0 + 71 * M).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0 + 131 * M).ok).toBe(true)
  })
  it('ein Teil fehlt: ausgesetzt, auch wenn der Rest frisch ist ; wieder da genügt ohne Mensch nicht', () => {
    let w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), { gelesen: T0 + M, fehlt: ['Rechenkern'] }, T0 + M).w; expect([w.laeuft, w.art]).toEqual([false, 'luecke']); expect(freigeben(w, mensch, T0 + M).text).toMatch(/Rechenkern/)
    w = lesungAn(w, voll(T0 + 2 * M), T0 + 2 * M).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0 + 2 * M).ok).toBe(true)
  })
  it('gar keine Antwort: das Alter bleibt das der letzten Lesung ; die Uhr allein setzt ihn nicht aus, auch nach Tagen nicht', () => {
    const w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), {}, T0 + 3 * M).w; expect(alterMin(w, T0 + 3 * M)).toBe(3); expect(was(w)).toEqual(['nicht gelesen']); expect(w.laeuft).toBe(true); expect(pruefen(w, T0 + 60 * M)).toBe(w); expect(pruefen(w, T0 + 4320 * M)).toBe(w)
  })
  it('nie gelesen, oder eine Lesung aus der Zukunft: nicht bewertbar, ausgesetzt, nie „0 Min.“', () => {
    for (const w of [wacheNeu({ jetzt: T0 }), wacheNeu({ jetzt: T0, lesung: T0 + 10 * M }), wacheNeu({ jetzt: T0, lesung: 'gestern' })]) { expect(alterMin(w, T0)).toBe(null); expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0).ok).toBe(false) }
    expect(lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), voll(T0 + 10 * M), T0).neuer).toBe(false)
  })
  it('ein Halt von vor dem 24.12. („veraltet“), der noch im Speicher der Seite steht: ohne jüngere Lesung keine Freigabe, mit ihr ja', () => { const w = { ...aussetzen(wacheNeu({ jetzt: T0, lesung: T0 }), { art: 'veraltet', grund: 'Die Daten waren 60 Min. alt.' }, T0 + 60 * M) }; expect(freigeben(w, mensch, T0 + 70 * M).text).toMatch(/keine neuere Lesung/); expect(freigeben(lesungAn(w, voll(T0 + 71 * M), T0 + 71 * M).w, mensch, T0 + 72 * M).ok).toBe(true) })
  it('eine alte Antwort, die spät ankommt, ändert nichts', () => { const w = wacheNeu({ jetzt: T0, lesung: T0 }), r = lesungAn(w, { gelesen: T0 - 90 * M, fehlt: ['x'] }, T0); expect(r.w).toBe(w) })
  it('von Hand angehalten: neue Daten geben ihn nicht frei, ein zweiter Grund überschreibt den ersten nicht', () => {
    let w = aussetzen(wacheNeu({ jetzt: T0, lesung: T0 }), { art: 'hand', grund: 'Von Hand.', wer: 'Einsatzleitung' }, T0 + M); w = lesungAn(w, voll(T0 + 2 * M), T0 + 2 * M).w; expect([w.laeuft, w.art, w.wer]).toEqual([false, 'hand', 'Einsatzleitung']); expect(freigeben(w, mensch, T0 + 2 * M).ok).toBe(true)
  })
  it('die Probe-Uhr geht vor: die Daten altern mit, eine neue Lesung setzt das Alter wieder auf die echte Zeit', () => {
    const d = 1440 * M; let w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + M, d); expect(w.laeuft).toBe(true); expect(alterMin(w, T0 + M, d)).toBe(1441); w = lesungAn(w, voll(T0 + 2 * M), T0 + 2 * M, d).w; expect(alterMin(w, T0 + 3 * M, d)).toBe(1); expect(w.laeuft).toBe(true)
  })
  it('die Seite wird neu geladen: ausgesetzt bleibt ausgesetzt, die Spur bleibt ; ein kaputter Rest ist keine Erlaubnis', () => {
    const w = gestoppt(), z = wacheAus(wacheText(w)); expect(z).toEqual(w); expect(lesungAn(z, voll(T0 + 71 * M), T0 + 71 * M).w.laeuft).toBe(false); for (const k of ['', '{', 'null', '{"laeuft":true}', null]) expect(wacheAus(k)).toBe(null)
  })
  it('viele Lesungen hintereinander verdrängen die Aussetzung nicht aus der Spur', () => {
    let w = gestoppt(); for (let i = 1; i <= 1000; i++) w = lesungAn(w, voll(T0 + 70 * M + i), T0 + 70 * M + i).w; expect(was(w)).toEqual(['nicht gelesen', 'ausgesetzt', 'gelesen']); expect(w.spur[2].mal).toBe(1000)
    let l = wacheNeu({ jetzt: T0, lesung: T0 }); for (let i = 1; i <= 50; i++) l = lesungAn(l, voll(T0 + i), T0 + i).w; expect(l.spur).toEqual([])
  })
})

describe('Autopilot · Durchsicht 05, Seite 10: der Grund bleibt, bis die Quelle nachweislich wieder gelesen ist', () => {
  const steht = (namen = ['Wochenplan']) => lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), voll(T0 + M, namen), T0 + M).w
  it.each([
    ['keine Antwort', undefined], ['leere Antwort', {}], ['ohne gültige Uhrzeit', { gelesen: 'gestern', fehlt: [] }], ['ohne Uhrzeit', { fehlt: [] }], ['Uhrzeit in der Zukunft', { gelesen: T0 + 60 * M, fehlt: [] }],
    ['ohne Liste der Quellen', { gelesen: T0 + 6 * M }], ['Liste ist keine Liste', { gelesen: T0 + 6 * M, fehlt: null }], ['nennt andere Quellen als gelesen, diese nicht', { gelesen: T0 + 6 * M, fehlt: [], da: { Bestätigungen: T0 + 6 * M } }],
    ['nennt die Quelle, aber mit einer Zeit von vor der Lücke', { gelesen: T0 + 6 * M, fehlt: [], da: { Wochenplan: T0 } }], ['dieselbe Lesung wie bei der Unterbrechung, ohne die Lücke', { gelesen: T0 + M, fehlt: [] }],
  ])('%s: Grund, Quelle und Unterbrechung bleiben, ein berechtigter Mensch wird abgelehnt', (_, antwort) => {
    const r = lesungAn(steht(), antwort, T0 + 6 * M), f = freigeben(r.w, mensch, T0 + 6 * M)
    expect([r.w.laeuft, r.w.art, r.w.grund]).toEqual([false, 'luecke', 'Nicht gelesen: Wochenplan.']); expect(offeneQuellen(r.w)).toEqual(['Wochenplan']); expect(r.belegt).toEqual([])
    expect(f.ok).toBe(false); expect(f.w.laeuft).toBe(false); expect(f.text).toMatch(/Wochenplan/); expect(f.w.spur.at(-1)).toMatchObject({ was: 'Freigabe abgelehnt', art: 'luecke' })
  })
  it('eine Liste, die nicht da ist, ist nie eine leere Liste: Auch das Alter wird ohne Liste nicht jünger', () => {
    const w = gestoppt(72), r = lesungAn(w, { gelesen: T0 + 72 * M }, T0 + 72 * M); expect([r.neuer, alterMin(r.w, T0 + 72 * M)]).toEqual([false, 72]); expect(r.mangel).toMatch(/keine Liste der Quellen/)
    expect(freigeben(r.w, mensch, T0 + 72 * M).text).toMatch(/noch nicht wieder ganz gelesen/); expect(r.w.spur.at(-1)).toMatchObject({ was: 'unvollständig', grund: 'Die Antwort hat keine Liste der Quellen.' })
  })
  it('teilweise: Andere Quellen sind wieder da, diese nicht ; dann kommt sie, mit Namen und eigener Zeit', () => {
    let w = steht(['Wochenplan', 'Bestätigungen']); let r = lesungAn(w, voll(T0 + 4 * M, ['Wochenplan']), T0 + 4 * M); expect(r.belegt).toEqual(['Bestätigungen']); expect(offeneQuellen(r.w)).toEqual(['Wochenplan']); expect(freigeben(r.w, mensch, T0 + 4 * M).ok).toBe(false)
    r = lesungAn(r.w, { gelesen: T0 + M, fehlt: [], da: { Wochenplan: T0 + 8 * M, Bestätigungen: T0 + 4 * M }, um: T0 + 8 * M }, T0 + 8 * M); expect([r.neuer, r.belegt]).toEqual([false, ['Wochenplan']]); expect(r.w.laeuft).toBe(false)   // nur der gefallene Teil wurde neu gelesen: Die älteste Lesung bleibt die alte
    expect(freigeben(r.w, { wer: 'Lager', darf: false }, T0 + 9 * M).ok).toBe(false); expect(freigeben(r.w, mensch, T0 + 9 * M).ok).toBe(true)
  })
  it('vollständig, aber ohne Namen (oder alles neu gelesen): genügt, wenn die ÄLTESTE Lesung jünger ist als die Lücke', () => {
    expect(freigeben(lesungAn(steht(), voll(T0 + 6 * M), T0 + 6 * M).w, mensch, T0 + 6 * M).ok).toBe(true); expect(freigeben(lesungAn(steht(), voll(T0 + 6 * M, [], { da: { Schichten: T0 + 6 * M }, ganz: true }), T0 + 6 * M).w, mensch, T0 + 6 * M).ok).toBe(true)
  })
  it('fällt die Quelle vor der Freigabe wieder aus, gilt der alte Nachweis nicht mehr', () => {
    let w = lesungAn(steht(), voll(T0 + 6 * M), T0 + 6 * M).w; w = lesungAn(w, voll(T0 + 7 * M, ['Wochenplan']), T0 + 7 * M).w; expect(freigeben(w, mensch, T0 + 7 * M).ok).toBe(false); w = lesungAn(w, {}, T0 + 8 * M).w; expect(freigeben(w, mensch, T0 + 8 * M).ok).toBe(false); expect(freigeben(lesungAn(w, voll(T0 + 9 * M), T0 + 9 * M).w, mensch, T0 + 9 * M).ok).toBe(true)
  })
  it('eine unvollständige Antwort hält einen laufenden Autopiloten nicht an, nennt sie aber eine fehlende Quelle, hält er an', () => {
    const w = wacheNeu({ jetzt: T0, lesung: T0 }); expect(lesungAn(w, {}, T0 + M).w.laeuft).toBe(true); expect(lesungAn(w, { gelesen: T0 + M }, T0 + M).w.lesung).toBe(T0); const r = lesungAn(w, { gelesen: null, fehlt: ['Fälle'] }, T0 + M); expect([r.w.laeuft, r.w.art]).toEqual([false, 'luecke']); expect(hindernis(r.w, T0 + M).text).toBe('Nicht gelesen: Fälle.')
  })
  it('59, 60, 72 Minuten ohne neue Lesung: Er läuft weiter ; erst die misslungene Lesung vor dem Handeln hält ihn an, und dieselbe Kopie gibt ihn nicht frei', () => {
    const w = wacheNeu({ jetzt: T0, lesung: T0 }); for (const m of [59, 60, 72]) expect(pruefen(w, T0 + m * M).laeuft).toBe(true); const alt = vorHandeln(w, voll(T0), T0 + 72 * M, { ab: T0 + 72 * M }).w; expect([alt.laeuft, alt.art]).toEqual([false, 'lesung']); const r = lesungAn(alt, voll(T0), T0 + 73 * M); expect(freigeben(r.w, mensch, T0 + 73 * M).text).toMatch(/^Seit der Unterbrechung ist noch nicht wieder ganz gelesen/)
  })
  it('die Freigabe trägt den ersten Grund, die Quelle, den Nachweis, den Menschen und die Zeit ; danach steht nichts mehr offen', () => {
    let w = lesungAn(steht(), {}, T0 + 6 * M).w; w = freigeben(w, mensch, T0 + 6 * M).w; w = lesungAn(w, voll(T0 + 10 * M, [], { da: { Wochenplan: T0 + 10 * M }, um: T0 + 10 * M }), T0 + 10 * M).w; w = freigeben(w, mensch, T0 + 11 * M).w; expect(w.laeuft).toBe(true); expect(w.quellen).toEqual([])
    expect(was(w)).toEqual(['gelesen', 'ausgesetzt', 'nicht gelesen', 'Freigabe abgelehnt', 'gelesen', 'freigegeben']); expect(w.spur[1]).toMatchObject({ um: T0 + M, art: 'luecke', grund: 'Nicht gelesen: Wochenplan.', quellen: ['Wochenplan'] }); expect(w.spur[4].wieder).toEqual([{ name: 'Wochenplan', da: T0 + 10 * M }])
    expect(w.spur[5]).toMatchObject({ wer: 'Geschäftsführung', um: T0 + 11 * M, art: 'luecke', anfang: { um: T0 + M, art: 'luecke', grund: 'Nicht gelesen: Wochenplan.' }, nachweis: [{ name: 'Wochenplan', seit: T0 + M, da: T0 + 10 * M }] })
  })
  it('die Spur wird lang: Der erste Grund bleibt, zuerst gehen die alten Lesungen', () => {
    let w = steht(); for (let i = 1; i <= 900; i++) w = lesungAn(w, i % 2 ? {} : voll(T0 + M + i, ['Wochenplan']), T0 + M + i).w; expect(w.spur).toHaveLength(300); expect(w.spur[0]).toMatchObject({ was: 'ausgesetzt', grund: 'Nicht gelesen: Wochenplan.', um: T0 + M })
  })
  it('neu geladen, auch mit einem Rest von früher: Die Quelle bleibt offen', () => {
    const w = steht(), z = wacheAus(wacheText(w)); expect(z).toEqual(w); const { quellen, um, ...frueher } = w; expect(quellen).toHaveLength(1); expect(um).toBe(null); const y = wacheAus(JSON.stringify(frueher)); expect(offeneQuellen(y)).toEqual(['Wochenplan']); expect(freigeben(lesungAn(y, {}, T0 + 5 * M).w, mensch, T0 + 5 * M).ok).toBe(false)
  })
  it('ein späterer Durchgang mit einer älteren Zutat macht die Daten älter, nicht jünger ; eine überholte Antwort zählt nicht', () => {
    const w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), voll(T0 + 10 * M, [], { um: T0 + 10 * M }), T0 + 10 * M).w, r = lesungAn(w, voll(T0 + 5 * M, ['Regler'], { um: T0 + 12 * M }), T0 + 12 * M); expect([r.w.lesung, r.w.laeuft]).toEqual([T0 + 5 * M, false]); expect(lesungAn(w, voll(T0 + 5 * M, ['Regler'], { um: T0 + 9 * M }), T0 + 12 * M).w).toBe(w)
  })
})

describe('Autopilot · die wirkliche letzte Lesung hinter den Bauern', () => {
  const T = (name, braucht, liefert, tabellen, fn) => ({ name, braucht, liefert, tabellen, rechne: fn || (async () => Object.fromEntries(liefert.map((w) => [w, name]))) })
  const GED = () => ({ auto: { motor: { stufeMax: 3, einspruchStd: 24 }, seite: { global: [4, '01.01.2026'] } } })
  const teile = () => [T('plan', [], ['PLAN'], ['schichten', 'app_state#plan:*', 'app_state#state:conf2']), T('rechte', [], ['RECHTE'], ['regeln']), T('faelle', ['PLAN'], ['FAELLE'], []), T('ablaeufe', ['RECHTE'], ['ABLAEUFE'], []), { ...T('rest', ['PLAN', 'RECHTE'], ['D2'], []), gern: ['FAELLE', 'VERLAUF'] }, T('kern', ['PLAN'], ['Z_kern'], [], async () => ({ Z_kern: { welt: { engagements: [] } } })), T('ged', ['RECHTE'], ['Z_ged'], [], async () => ({ Z_ged: GED() }))]
  it('ein Bauer, der wegen EINER Tabelle neu rechnet, macht die anderen Zutaten nicht jünger', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); expect(lesungFuerAutopilot(K1, t)).toMatchObject({ gelesen: T0, fehlt: [], um: T0, ganz: true })
    const K2 = kontextNeu({ jetzt: T0 + 50 * M, alt: K1 }); await laufen(K2, t, { nur: betroffen(t, ['schichten']) }); expect(K2.zeiten.get('D2')).toBe(T0 + 50 * M); expect(wahreLesung(K2, t, 'D2')).toBe(T0); expect(wahreLesung(K2, t, 'Z_kern')).toBe(T0 + 50 * M); expect(lesungFuerAutopilot(K2, t).gelesen).toBe(T0)
    const K3 = kontextNeu({ jetzt: T0 + 55 * M, alt: K2 }); await laufen(K3, t); expect(lesungFuerAutopilot(K3, t).gelesen).toBe(T0 + 55 * M)
  })
  it('ein Teil scheitert: genannt, und der Rest gibt sich nicht als vollständig aus', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); t[1].rechne = async () => { throw new Error('nicht lesbar') }; const K2 = kontextNeu({ jetzt: T0 + M, alt: K1 }); await laufen(K2, t)
    expect(lesungFuerAutopilot(K2, t)).toMatchObject({ gelesen: T0 + M, fehlt: ['Abläufe', 'Stand der Seite', 'Rechte und Regeln'] }); expect(lesungFuerAutopilot(null, t).fehlt).toHaveLength(5)
  })
  it('geliefert, aber ohne gelesene Rechte des Autopiloten: das ist eine Lücke, keine Erlaubnis', async () => {
    const t = teile(), K = kontextNeu({ jetzt: T0 }); await laufen(K, t); const mit = (f) => { const g = GED(); f(g); K.werte.set('Z_ged', g); return lesungFuerAutopilot(K, t).fehlt }
    for (const f of [(g) => { g.auto = null }, (g) => { g.auto.motor.stufeMax = null }, (g) => { g.auto.motor.einspruchStd = null }, (g) => { g.auto.seite.global = [null, 'nicht gelesen'] }]) expect(mit(f)).toEqual(['Rechte und Regeln'])
    expect(mit(() => {})).toEqual([]); K.werte.set('Z_kern', { welt: null }); expect(lesungFuerAutopilot(K, t).fehlt).toEqual(['Rechenkern'])
  })
  it('was ein Bauer nur „gern“ nimmt: da zählt sein Alter mit, fehlt es, bleibt der Bauer lesbar, aber die fehlenden Fälle werden genannt', async () => {
    const t = teile(), K = kontextNeu({ jetzt: T0 }); await laufen(K, t); K.zeiten.set('FAELLE', T0 - 9 * M); expect(wahreLesung(K, t, 'D2')).toBe(T0 - 9 * M)
    K.werte.delete('FAELLE'); K.zeiten.delete('FAELLE'); expect(wahreLesung(K, t, 'D2')).toBe(T0); expect(lesungFuerAutopilot(K, t).fehlt).toEqual(['Fälle'])
  })
  it('die App fällt still auf die Kopie des Geräts zurück: genannt, und ein behaltener Bauer behält die Lücke, bis er wirklich neu gelesen ist', async () => {
    _leseFehlerVergessen(); const t = teile(), lies = autopilotLesungNeu(t, { liste: leseFehlerListe, auf: aufLeseFehler }), lauf = async (min, alt, nur) => { const K = kontextNeu({ jetzt: T0 + min * M, alt }); await laufen(K, t, { zeuge: null, ...(nur ? { nur: betroffen(t, nur) } : {}) }); return K }
    const K1 = await lauf(0); expect(lies(K1).fehlt).toEqual([])
    leseFehlerMelden('plan:week:05.01-11.01.26', { status: 503 }); leseFehlerMelden('state:baustellenfotos', { status: 503 }); const K2 = await lauf(1, K1, ['schichten']); expect(lies(K2)).toMatchObject({ gelesen: T0, fehlt: ['Wochenplan'] })
    leseFehlerFrei('plan:week:05.01-11.01.26'); const K3 = await lauf(2, K2, ['regeln']); expect(lies(K3).fehlt).toEqual(['Wochenplan'])
    leseFehlerMelden('state:conf2', { status: 503 }); leseFehlerFrei('state:conf2'); const K4 = await lauf(3, K3); expect(lies(K4).fehlt).toEqual(['Bestätigungen'])
    expect(lies(await lauf(4, K4))).toMatchObject({ gelesen: T0 + 4 * M, fehlt: [], da: { Wochenplan: T0 + 4 * M, Bestätigungen: T0 + 4 * M } }); expect(lies(null).gelesen).toBe(null); _leseFehlerVergessen()
  })
  it('ein Fehler von VOR dem Durchgang, inzwischen behoben, zählt nicht mehr', async () => {
    let melde; const t = teile(), lies = autopilotLesungNeu(t, { liste: () => [], auf: (f) => { melde = f } }), K = kontextNeu({ jetzt: T0 }); melde([{ key: 'plan:index', am: T0 - M }]); await laufen(K, t, { zeuge: null }); expect(lies(K).fehlt).toEqual([])
    const K2 = kontextNeu({ jetzt: T0 + M, alt: K }); await laufen(K2, t, { zeuge: null }); melde([{ key: 'plan:index', am: T0 + M + 5 }]); expect(lies(K2).fehlt).toEqual(['Wochenplan'])
  })
  it('nach einem langen Ausfall: ein alter, noch offener Fehler hält die Zeile nicht fest ; ein Fehler im Durchgang trifft nur, wer den Schlüssel liest', async () => {
    const offen = [{ key: 'plan:index', am: T0 - M }], t = teile().map((x) => (x.liefert.includes('D2') ? { ...x, tabellen: ['app_state#state:conf2'] } : { ...x, tabellen: [] })), lies = autopilotLesungNeu(t, { liste: () => offen }), K = kontextNeu({ jetzt: T0 }); await laufen(K, t, { zeuge: null }); expect(lies(K).fehlt).toEqual([])
    offen.push({ key: 'state:qualis', am: T0 + M + 1 }); const K2 = kontextNeu({ jetzt: T0 + M, alt: K }); await laufen(K2, t, { zeuge: null }); expect(lies(K2).fehlt).toEqual([]); offen.push({ key: 'state:conf2', am: T0 + 2 * M + 1 }); const K3 = kontextNeu({ jetzt: T0 + 2 * M, alt: K2 }); await laufen(K3, t, { zeuge: null }); expect(lies(K3).fehlt).toEqual(['Bestätigungen'])
  })
  it('mit dem Zeugen des Durchgangs: was erst nach einem Bauer fiel, macht ihn nicht zur Kopie ; was er selbst leer ließ, wird genannt', async () => {
    _leseFehlerVergessen(); const t = teile(), lies = autopilotLesungNeu(t, { liste: leseFehlerListe, auf: aufLeseFehler }), K = kontextNeu({ jetzt: T0 }); await laufen(K, t); leseFehlerMelden('plan:index', { status: 503 }); expect(lies(K).fehlt).toEqual([]); _leseFehlerVergessen()
    t[0] = { ...t[0], kopieSelbst: ['state:conf2'], rechne: async () => { leseFehlerMelden('state:conf2', { status: 503 }); return { PLAN: 1 } } }; const K2 = kontextNeu({ jetzt: T0 + M, alt: K }); await laufen(K2, t); expect(lies(K2).fehlt).toEqual(['Bestätigungen']); _leseFehlerVergessen()
  })
  it('eine gefallene Tabelle: angehalten, solange sie nicht gelesen ist, auch nach fünf Minuten, und nie steht eine leere Liste da ; erst die wirkliche Lesung und ein Mensch geben ihn frei', async () => {
    let aus = false; const sb = { rest: { fetch: async () => (aus ? new Response('{"message":"weg"}', { status: 503 }) : new Response('[1]')) } }, t = teile(), lies = autopilotLesungNeu(t, { liste: () => [] })
    t[0].rechne = async () => { const r = await sb.rest.fetch('https://x.supabase.co/rest/v1/schichten?select=*', { method: 'GET' }); return { PLAN: r.ok ? await r.json() : [] } }
    const lauf = async (min, alt) => { const K = kontextNeu({ sb, jetzt: T0 + min * M, alt }), r = await laufen(K, t, { atmen: null, ...(alt ? { tabellen: ['schichten'] } : {}) }); return { K, l: lies(K), z: r.bericht.find((e) => e.name === 'plan').zustand } }
    const a = await lauf(0); expect(a.l.fehlt).toEqual([]); let w = wacheNeu({ jetzt: T0, lesung: T0 })
    aus = true; const b = await lauf(1, a.K); expect(b.z).toBe('fehler'); expect(b.l.fehlt.length).toBeGreaterThan(0); w = lesungAn(w, b.l, T0 + M).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0 + M).ok).toBe(false)
    const c = await lauf(7, b.K); expect(c.z).toBe('fehler'); expect(c.K.werte.has('PLAN')).toBe(false); expect(c.l.fehlt).toContain('Schichten'); w = lesungAn(w, c.l, T0 + 7 * M).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0 + 7 * M).ok).toBe(false)
    aus = false; const d = await lauf(8, c.K); expect(d.l.fehlt).toEqual([]); w = lesungAn(w, d.l, T0 + 8 * M).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, T0 + 8 * M).ok).toBe(true)
  }, 60_000)   // 24.12. : 11 s seul, plus de 20 s sur une machine chargée
  it('eine gefallene Tabelle hinter etwas, das ein Bauer nur „gern“ nimmt: Die Seite kommt, der Autopilot bleibt angehalten, bis sie wirklich gelesen ist', async () => {
    let aus = false; const hol = async (K) => { const r = await K.sb.rest.fetch('https://x.supabase.co/rest/v1/schichten?select=*', { method: 'GET' }); return r }, sb = { rest: { fetch: async () => (aus ? new Response('{"message":"weg"}', { status: 503 }) : new Response('[1]')) } }
    for (const wirft of [false, true]) for (const erst of [false, true]) {
      const t = [...teile(), T('verlauf', [], ['VERLAUF'], ['schichten'], async (K) => { const r = await hol(K); if (wirft && !r.ok) throw new Error('nicht gelesen'); return { VERLAUF: 1 } })], lies = autopilotLesungNeu(t, { liste: () => [] })
      t[0].tabellen = []; const lauf = async (min, alt) => { const K = kontextNeu({ sb, jetzt: T0 + min * M, alt }); await laufen(K, t, { atmen: null, ...(alt ? { tabellen: ['schichten'] } : {}) }); return K }
      aus = false; const a = erst ? null : await lauf(0); if (a) expect(lies(a).fehlt).toEqual([]); aus = true; const b = await lauf(1, a); expect(b.werte.has('D2')).toBe(true); expect(lies(b).fehlt).toEqual(['Schichten']); aus = false; expect(lies(await lauf(2, b)).fehlt).toEqual([])
    }
  })
  it('wieder bedient aus der Kopie des Geräts, ohne wirkliche Lesung: der Teil liefert nicht, er bleibt angehalten, auch wenn die Störung schon vorbei ist', async () => {
    _leseFehlerVergessen(); const t = teile(), lies = autopilotLesungNeu(t, { liste: leseFehlerListe, auf: aufLeseFehler }), K = kontextNeu({ jetzt: T0 }); await laufen(K, t); let w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), lies(K), T0).w; expect(w.laeuft).toBe(true)
    const echt = t[0].rechne; t[0].rechne = async () => { leseFehlerMelden('plan:index', { status: 503 }); return { PLAN: 'plan' } }; const jetzt = Date.now(), K2 = kontextNeu({ jetzt, alt: K }); await laufen(K2, t); leseFehlerFrei('plan:index')
    const l = lies(K2); expect(K2.werte.has('PLAN')).toBe(false); expect(l.fehlt.length).toBeGreaterThan(0); w = lesungAn(w, l, jetzt).w; expect(w.laeuft).toBe(false); expect(freigeben(w, mensch, jetzt).ok).toBe(false)
    t[0].rechne = echt; const K3 = kontextNeu({ jetzt: jetzt + 1, alt: K2 }); await laufen(K3, t, { tabellen: ['regeln'] }); expect(K3.zeiten.get('PLAN')).toBe(jetzt + 1); w = lesungAn(w, lies(K3), jetzt + 1).w; expect(freigeben(w, mensch, jetzt + 1).ok).toBe(true); _leseFehlerVergessen()
  })
  it('zwei Zeiten einer Öffnung: was der erste selbst leer ließ, weiß der zweite noch ; neu gelesen ist es weg', async () => {
    _leseFehlerVergessen(); const t = teile(), lies = autopilotLesungNeu(t, { liste: leseFehlerListe, auf: aufLeseFehler }); let aus = true; t[0] = { ...t[0], kopieSelbst: ['state:conf2'], rechne: async () => { if (aus) leseFehlerMelden('state:conf2', { status: 503 }); return { PLAN: 1 } } }
    const K = kontextNeu({ jetzt: T0 }); await laufen(K, [t[0]]); await laufen(K, t, { tabellen: ['oeffnen:rest'] }); expect(lies(K).fehlt).toEqual(['Bestätigungen'])
    aus = false; _leseFehlerVergessen(); const K2 = kontextNeu({ jetzt: T0 + M, alt: K }); await laufen(K2, t, { tabellen: ['app_state#state:conf2'] }); expect(lies(K2).fehlt).toEqual([]); _leseFehlerVergessen()
  })
  it('die App nennt jede Quelle mit der Zeit, zu der sie zuletzt wirklich gelesen wurde ; was fehlt, steht nie darin', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); const a = lesungFuerAutopilot(K1, t); expect(a.da).toMatchObject({ Fälle: T0, Abläufe: T0, Rechenkern: T0, Wochenplan: T0, Bestätigungen: T0 }); expect(a.da).not.toHaveProperty('Nachweise')
    const K2 = kontextNeu({ jetzt: T0 + 50 * M, alt: K1 }); await laufen(K2, t, { nur: betroffen(t, ['schichten']) }); const b = lesungFuerAutopilot(K2, t); expect(b).toMatchObject({ gelesen: T0, um: T0 + 50 * M, ganz: false }); expect([b.da.Wochenplan, b.da['Fälle'], b.da['Abläufe']]).toEqual([T0 + 50 * M, T0 + 50 * M, T0])
    for (const n of [K1, K2]) { const l = lesungFuerAutopilot(n, t, { gefallen: new Map([['PLAN', ['Wochenplan']]]) }); expect(l.fehlt).toEqual(['Wochenplan']); expect(l.da).not.toHaveProperty('Wochenplan') }
  })
  it('eine Quelle, die kein Bauer nennt, bekommt ihren Namen wieder, sobald sie nicht mehr fehlt', async () => {
    let aus = false; const sb = { rest: { fetch: async () => (aus ? new Response('{"message":"weg"}', { status: 503 }) : new Response('[1]')) } }, t = teile(), lies = autopilotLesungNeu(t, { liste: () => [] })
    t[0].rechne = async () => { const r = await sb.rest.fetch('https://x.supabase.co/rest/v1/rpc/lohnkosten_je_baustelle', { method: 'POST', body: '{}' }); return { PLAN: r.ok ? 1 : 0 } }
    const lauf = async (min, alt) => { const K = kontextNeu({ sb, jetzt: T0 + min * M, alt }); await laufen(K, t, { atmen: null, ...(alt ? { tabellen: ['schichten'] } : {}) }); return K }
    const a = await lauf(0); expect(lies(a).fehlt).toEqual([]); aus = true; const b = await lauf(1, a), lb = lies(b); let w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), lb, T0 + M).w
    if (lb.fehlt.includes('Kosten je Baustelle')) { aus = false; const lc = lies(await lauf(2, b)); expect(lc.da['Kosten je Baustelle']).toBe(T0 + 2 * M); w = lesungAn(w, lc, T0 + 2 * M).w; expect(freigeben(w, mensch, T0 + 2 * M).ok).toBe(true) } else throw new Error('Die Probe trifft nicht: ' + lb.fehlt.join(', '))
  })
  it('eine gehaltene Quelle zählt mit der Uhr ihrer eigenen Lesung', async () => {
    const t = teile(), K = kontextNeu({ jetzt: T0 }); await laufen(K, t, { zeuge: null }); const mit = (q) => { K.werte.set('QSTAND', q); return lesungFuerAutopilot(K, t) }, iso = (min) => new Date(T0 - min * M).toISOString()
    expect(mit([{ quelle: 'leitstand', name: 'Leitstand', zustand: 'teilweise', gelesenAm: iso(5), teile: [{ name: 'Wochenplan', gelesenAm: iso(40) }, { name: 'Soll', gelesenAm: iso(7) }] }])).toMatchObject({ gelesen: T0 - 40 * M, fehlt: [], da: { Soll: T0 - 7 * M, Leitstand: T0 - 7 * M }, ganz: false })
    expect(mit([{ quelle: 'regler', name: 'Regler und Fristen', zustand: 'gehalten', gelesenAm: null }]).fehlt).toEqual(['Regler und Fristen'])
    expect(mit([{ quelle: 'autonomie', name: 'Stufe je Signal', zustand: 'nicht_gelesen' }, { quelle: 'meinZwilling', name: 'Mein Zwilling', zustand: 'kein_recht' }]).fehlt).toEqual(['Stufe je Signal'])
  })
})

describe('Autopilot · Seite und App sprechen nacheinander', () => {
  it('sprach bisher nur die Seite, ersetzt das Wort der App ihre Zeit, auch wenn es eine ältere Lesung nennt ; danach gilt die Reihenfolge wieder', () => {
    const w = lesungAn(wacheNeu({ jetzt: T0, lesung: T0 }), { gelesen: T0, fehlt: [], seite: true }, T0).w, r = lesungAn(w, { gelesen: T0 - 50 * M, fehlt: [] }, T0 + M)
    expect(r.w).toMatchObject({ lesung: T0 - 50 * M, laeuft: true }); expect(r.neuer).toBe(false); expect(alterMin(r.w, T0 + M)).toBe(51)
    expect(lesungAn(w, { gelesen: T0 - 65 * M, fehlt: [] }, T0 + M).w).toMatchObject({ laeuft: true, lesung: T0 - 65 * M })   // 24.12. : auch 66 Min. alt hält ihn nicht an
    expect(lesungAn(r.w, { gelesen: T0 - 55 * M, fehlt: [] }, T0 + 2 * M).w).toBe(r.w)
  })
})

describe('Autopilot · die Fassung für die Seite', () => {
  it('ist dieselbe Regel, ohne import und export', () => {
    const t = seiteText(), W = new Function(t + 'return WACHE')(); expect(t).not.toMatch(/^export |^import /m); expect(t).not.toMatch(/veraltetMin/); const w = gestoppt(); expect(W.vorHandeln(W.wacheNeu({ jetzt: T0, lesung: T0 }), undefined, T0 + 70 * M).w).toEqual(w); expect(W.freigeben(w, mensch, T0 + 70 * M)).toEqual(freigeben(w, mensch, T0 + 70 * M))
  })
})
