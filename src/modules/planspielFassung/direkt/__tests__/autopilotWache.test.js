import { describe, it, expect } from 'vitest'
import { wacheNeu, pruefen, lesungAn, freigeben, aussetzen, alterMin, frischeVon, wacheText, wacheAus } from '../autopilotWache.js'
import { wahreLesung, lesungFuerAutopilot, autopilotLesungNeu } from '../autopilotLesung.js'
import { laufen, betroffen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { leseFehlerListe, aufLeseFehler, leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'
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
  const GED = () => ({ auto: { motor: { stufeMax: 3, einspruchStd: 24 }, seite: { global: [4, '01.01.2026'] } } })
  const teile = () => [T('plan', [], ['PLAN'], ['schichten', 'app_state#plan:*', 'app_state#state:conf2']), T('rechte', [], ['RECHTE'], ['regeln']), T('faelle', ['PLAN'], ['FAELLE'], []), T('ablaeufe', ['RECHTE'], ['ABLAEUFE'], []), { ...T('rest', ['PLAN', 'RECHTE'], ['D2'], []), gern: ['FAELLE', 'VERLAUF'] }, T('kern', ['PLAN'], ['Z_kern'], [], async () => ({ Z_kern: { welt: { engagements: [] } } })), T('ged', ['RECHTE'], ['Z_ged'], [], async () => ({ Z_ged: GED() }))]
  it('ein Bauer, der wegen EINER Tabelle neu rechnet, macht die anderen Zutaten nicht jünger', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); expect(lesungFuerAutopilot(K1, t)).toEqual({ gelesen: T0, fehlt: [] })
    const K2 = kontextNeu({ jetzt: T0 + 50 * M, alt: K1 }); await laufen(K2, t, { nur: betroffen(t, ['schichten']) }); expect(K2.zeiten.get('D2')).toBe(T0 + 50 * M); expect(wahreLesung(K2, t, 'D2')).toBe(T0); expect(wahreLesung(K2, t, 'Z_kern')).toBe(T0 + 50 * M); expect(lesungFuerAutopilot(K2, t).gelesen).toBe(T0)
    const K3 = kontextNeu({ jetzt: T0 + 55 * M, alt: K2 }); await laufen(K3, t); expect(lesungFuerAutopilot(K3, t).gelesen).toBe(T0 + 55 * M)
  })
  it('ein Teil scheitert: genannt, und der Rest gibt sich nicht als vollständig aus', async () => {
    const t = teile(), K1 = kontextNeu({ jetzt: T0 }); await laufen(K1, t); t[1].rechne = async () => { throw new Error('nicht lesbar') }; const K2 = kontextNeu({ jetzt: T0 + M, alt: K1 }); await laufen(K2, t)
    expect(lesungFuerAutopilot(K2, t)).toEqual({ gelesen: T0 + M, fehlt: ['Abläufe', 'Stand der Seite', 'Rechte und Regeln'] }); expect(lesungFuerAutopilot(null, t).fehlt).toHaveLength(5)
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
    leseFehlerMelden('plan:week:05.01-11.01.26', { status: 503 }); leseFehlerMelden('state:baustellenfotos', { status: 503 }); const K2 = await lauf(1, K1, ['schichten']); expect(lies(K2)).toEqual({ gelesen: T0, fehlt: ['Wochenplan'] })
    leseFehlerFrei('plan:week:05.01-11.01.26'); const K3 = await lauf(2, K2, ['regeln']); expect(lies(K3).fehlt).toEqual(['Wochenplan'])
    leseFehlerMelden('state:conf2', { status: 503 }); leseFehlerFrei('state:conf2'); const K4 = await lauf(3, K3); expect(lies(K4).fehlt).toEqual(['Bestätigungen'])
    expect(lies(await lauf(4, K4))).toEqual({ gelesen: T0 + 4 * M, fehlt: [] }); expect(lies(null).gelesen).toBe(null); _leseFehlerVergessen()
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
  })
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
  it('eine gehaltene Quelle zählt mit der Uhr ihrer eigenen Lesung', async () => {
    const t = teile(), K = kontextNeu({ jetzt: T0 }); await laufen(K, t, { zeuge: null }); const mit = (q) => { K.werte.set('QSTAND', q); return lesungFuerAutopilot(K, t) }, iso = (min) => new Date(T0 - min * M).toISOString()
    expect(mit([{ quelle: 'leitstand', name: 'Leitstand', zustand: 'teilweise', gelesenAm: iso(5), teile: [{ name: 'Wochenplan', gelesenAm: iso(40) }, { name: 'Soll', gelesenAm: iso(7) }] }])).toEqual({ gelesen: T0 - 40 * M, fehlt: [] })
    expect(mit([{ quelle: 'regler', name: 'Regler und Fristen', zustand: 'gehalten', gelesenAm: null }]).fehlt).toEqual(['Regler und Fristen'])
    expect(mit([{ quelle: 'autonomie', name: 'Stufe je Signal', zustand: 'nicht_gelesen' }, { quelle: 'meinZwilling', name: 'Mein Zwilling', zustand: 'kein_recht' }]).fehlt).toEqual(['Stufe je Signal'])
  })
})

describe('Autopilot · die Fassung für die Seite', () => {
  it('ist dieselbe Regel, ohne import und export', () => {
    const t = seiteText(), W = new Function(t + 'return WACHE')(); expect(t).not.toMatch(/^export |^import /m); const w = pruefen(wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M); expect(W.pruefen(W.wacheNeu({ jetzt: T0, lesung: T0 }), T0 + 70 * M)).toEqual(w); expect(W.freigeben(w, mensch, T0 + 70 * M)).toEqual(freigeben(w, mensch, T0 + 70 * M))
  })
})
