import { describe, it, expect } from 'vitest'
import { dauerlaufNeu } from '../dauerlauf.js'
import { kontextNeu } from '../kontext.js'
import { mitEilweg } from '../eilweg.js'
import { alleTeile, betroffen } from '../lauf.js'
import { leseFehlerMelden, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'
import { ersteWelle, eiligAlles, wellenHaeuser, nachgerechnet, WELLE_TEILE } from '../wellen.js'

const warte = (ms) => new Promise((r) => setTimeout(r, ms)), CONF = 'app_state#state:conf2'
/** Eine kleine Stadt : `welt.ja` steht im Plan, in den Häusern, in den Fällen ; `bau` ist langsam ; `kosten` und die Motoren kommen erst mit der zweiten Welle. */
function stadt({ bauMs = 150 } = {}) {
  const welt = { ja: 1, rang: ['a', 'b'], faellt: null, kopie: null, rufe: [] }, haus = (d) => ({ m: { objekte: [{ id: d + ':1', ja: welt.ja, links: ['mitarbeiter:m1'] }] } })
  const I = { innenLesen: async ({ domaene, ziel }) => { welt.rufe.push('haus ' + domaene); return { art: 'innen', modell: { objekte: [], modell1222: haus(ziel || domaene).m } } } }
  const T = (name, braucht, liefert, tabellen, fn, mehr = {}) => ({ name, braucht, liefert, tabellen, ...mehr, rechne: async (K, o) => { welt.rufe.push(name + (o && o.welle ? ' kurz' : '')); if (welt.faellt === name) throw new Error('weg'); if (welt.kopie === name) leseFehlerMelden('state:ln', { status: 503 }); return fn(K) } })
  const teile = [
    T('quellen', [], ['Q', 'I', 'IQ'], [CONF], async () => ({ Q: { ja: welt.ja }, I, IQ: { mitarbeiter: [], baustellen: [] } })),
    T('bau', ['Q'], ['BAU'], [CONF], async () => { await warte(bauMs); return { BAU: Object.fromEntries(['profil/einsatzleiter', 'baustelle', 'mitarbeiter', 'wochenplan', 'finanzen'].map((d) => [d, haus(d)])) } }),
    T('einzel', ['Q'], ['EINZEL', 'STAMM'], [CONF], async () => ({ EINZEL: { bs: {}, ma: { m1: { ja: welt.ja }, m2: { ja: 0 } } }, STAMM: {} })),
    T('stunde', ['Q', 'BAU'], ['STUNDEOUT'], ['uhr', 'app_state#state:ln'], async (K) => ({ STUNDEOUT: K.BAU['profil/einsatzleiter'].m.objekte[0].ja }), { behaelt: true }),
    T('motoren', ['BAU'], ['MOTOREN'], [], async (K) => ({ MOTOREN: K.BAU.finanzen.m.objekte[0].ja })), T('kosten', [], ['KOSTENWELT'], [CONF], async () => ({ KOSTENWELT: welt.ja })),
    T('haeuser', ['BAU', 'EINZEL', 'STAMM'], ['D1', 'KENN'], [], async (K) => ({ D1: { ja: K.BAU['profil/einsatzleiter'].m.objekte[0].ja, ma: K.EINZEL.ma.m1.ja }, KENN: [...welt.rang] })),
    T('kern', ['D1', 'KENN'], ['Z_kern'], [], async (K) => ({ Z_kern: K.D1.ja })), T('ged', ['D1'], ['Z_ged'], [], async () => ({ Z_ged: welt.rang.join() })),
    T('rest', ['D1'], ['D2'], [], async (K) => ({ D2: { ja: K.D1.ja, h: K.STUNDEOUT, m: K.MOTOREN } }), { gern: ['STUNDEOUT', 'MOTOREN'] }),
  ]
  const viele = async () => ({ lies: async () => ({ art: 'innen', modell: { modell1222: { ja: welt.ja } } }) }), aus = []; let jetzt = 1e12
  const d = mitEilweg({ teile, kontext: async (alt) => kontextNeu({ alt, jetzt: (jetzt += 1000) }), fertig: (s) => aus.push(s), ruheMs: 5, ruheMaxMs: 20, viele, wiederMs: [], atmen: null, eil: ersteWelle, istEilig: eiligAlles }, dauerlaufNeu)
  return { welt, teile, d, aus }
}
const bis = async (f, ms = 5000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('kommt nicht'); await warte(5) } }

describe('planspielFassung · direkt · zwei Wellen', () => {
  it('eilig: ein benannter Schlüssel des Plans, der Antworten, der Abwesenheit, einer Ressource ; ohne Schlüssel nur der ganze Durchgang', () => {
    expect([[CONF], ['app_state#plan:week:x'], ['app_state#state:antraege'], ['app_state#state:fuhrpark'], ['app_state#state:notifv2'], ['app_state'], ['uhr'], ['spaeter:' + CONF]].map(eiligAlles)).toEqual([true, true, true, true, false, false, false, false])
    expect(wellenHaeuser([CONF])).toEqual(['profil/einsatzleiter', 'baustelle', 'mitarbeiter', 'wochenplan']); expect(wellenHaeuser(['app_state#state:fuhrpark'])).toContain('fuhrpark'); expect(wellenHaeuser(['app_state#state:antraege'])).toContain('antraege')
  })
  it('erst das Gezeigte, passend zueinander, ohne den langsamen Teil ; das Übrige bleibt alt, heißt „wird nachgerechnet“ und trägt seine alte Uhrzeit ; dann alles neu', async () => {
    const { welt, d, aus, teile } = stadt(); await d.start(); const t0 = aus[0].K.jetzt; welt.ja = 2; welt.rufe.length = 0; d.geaendert([CONF]); await bis(() => aus.length >= 2); const w = aus[1]
    expect(w.eil).toBe(true); expect(w.K.D1).toEqual({ ja: 2, ma: 2 }); expect(w.K.D2).toEqual({ ja: 2, h: 2, m: 1 }); expect(w.K.Z_kern).toBe(2); const bisher = welt.rufe.slice(0, welt.rufe.indexOf('rest') + 1); expect(bisher).toContain('quellen kurz'); expect(bisher).not.toContain('bau'); expect(bisher).not.toContain('ged')   // kein Rang hat sich bewegt
    const nr = nachgerechnet(w.offen, teile, w.K); expect(nr.map((x) => x.was).sort()).toEqual(['Kosten', 'Motoren', 'Stunden der anderen Wochen', 'Zahlen der Häuser', 'frühere Entscheidungen']); for (const x of nr) { expect(x.grund).toBe('wird nachgerechnet'); expect(x.gelesen).toBe(t0) } expect(nr.find((x) => x.was === 'Zahlen der Häuser').ausser).toEqual(['einsatzleitung', 'baustelle', 'mitarbeiter', 'wochenplan'])
    await bis(() => aus.length >= 3); expect(aus[2].eil).toBeUndefined(); expect(aus[2].offen).toBeUndefined(); expect(aus[2].K.D2).toEqual({ ja: 2, h: 2, m: 2 }); d.halt()
  })
  it('ein Rang hat sich bewegt: was Personen und Dinge nach ihrem Platz nennt, wird mitgerechnet', async () => {
    const { welt, d, aus } = stadt(); await d.start(); welt.ja = 2; welt.rang = ['b', 'a']; d.geaendert([CONF]); await bis(() => aus.length >= 2); expect(aus[1].eil).toBe(true); expect(aus[1].K.Z_ged).toBe('b,a'); d.halt()
  })
  it('fällt ein Teil der ersten Welle aus: nichts Halbes gezeigt, der ganze Durchgang sagt es', async () => {
    const { welt, d, aus } = stadt(); await d.start(); welt.ja = 2; welt.faellt = 'stunde'; d.geaendert([CONF]); await bis(() => aus.length >= 2); expect(aus[1].eil).toBeUndefined(); expect(aus[1].nichtGelesen.map((x) => x.name)).toContain('stunde'); d.halt()
  })
  it('eine Lesung fällt und ein Teil behält seinen Wert (`behaelt`): die erste Welle zeigt ihn nicht als neu, der ganze Durchgang nennt ihn', async () => {
    _leseFehlerVergessen(); const { welt, d, aus } = stadt(); try { await d.start(); const t0 = aus[0].K.jetzt; welt.ja = 2; welt.kopie = 'stunde'; d.geaendert([CONF]); await bis(() => aus.length >= 2); const s = aus[1]
      expect(s.eil).toBeUndefined(); expect(s.K.D2).toEqual({ ja: 2, h: 1, m: 2 }); expect(s.K.zeiten.get('STUNDEOUT')).toBe(t0); expect(s.K.gehalten.has('STUNDEOUT')).toBe(true); expect(s.bericht.find((e) => e.name === 'stunde')).toMatchObject({ zustand: 'fertig', kopie: ['state:ln'], gehalten: { seit: t0 } }) } finally { d.halt(); _leseFehlerVergessen() }
  })
  it('zwei Änderungen hintereinander: nie zurück auf den alten Wert', async () => {
    const { welt, d, aus } = stadt({ bauMs: 250 }); await d.start(); welt.ja = 2; d.geaendert([CONF]); await bis(() => aus.length >= 2); await warte(60); welt.ja = 3; d.geaendert([CONF]); await bis(() => aus.length >= 3 && aus.at(-1).K.D2.m === 3, 8000); const l = aus.slice(1).map((s) => s.K.D1.ja); expect(l).toEqual([...l].sort()); expect(l.at(-1)).toBe(3); d.halt()
  })
  it('die erste Hälfte einer Öffnung (erst) wird gezeigt, aber nie zur Grundlage einer Welle', async () => {
    const aus = [], lief = [], gemeldet = []; let fertig; const K = { jetzt: 1, werte: new Map() }
    const d = mitEilweg({ teile: [], kontext: async () => K, fertig: (s) => aus.push(s), ruheMs: 0, eil: async (o) => { lief.push(o.basis); return null }, istEilig: () => true }, (o) => { fertig = o.fertig; return { start: async () => {}, geaendert: (n) => gemeldet.push([...n]), halt() {}, stand: () => ({}) } })
    await fertig({ K, erst: true }); d.geaendert([CONF]); expect(aus).toHaveLength(1); expect(lief).toEqual([]); expect(gemeldet).toEqual([[CONF]])
    await fertig({ K }); d.geaendert([CONF]); await bis(() => lief.length === 1); expect(lief[0]).toBe(K); d.halt()
  })
  it('der ganze Durchgang beginnt erst, wenn die erste Welle gezeichnet ist (bildMs)', async () => {
    const gemeldet = []; let fertig, gezeigt = 0; const K = { jetzt: 1, werte: new Map() }, d = mitEilweg({ teile: [], kontext: async () => K, fertig: (s) => { if (s.eil) gezeigt = Date.now() }, ruheMs: 0, bildMs: 120, eil: async () => ({ K: { jetzt: 2, werte: new Map() }, bericht: [] }), istEilig: () => true }, (o) => { fertig = o.fertig; return { start: async () => {}, geaendert: (n) => gemeldet.push([Date.now(), ...n]), halt() {}, stand: () => ({}) } })
    await fertig({ K }); d.geaendert([CONF]); await bis(() => gezeigt); expect(gemeldet).toEqual([]); await bis(() => gemeldet.length === 1); expect(gemeldet[0][0] - gezeigt).toBeGreaterThanOrEqual(100); expect(gemeldet[0][1]).toBe(CONF); d.halt()
  })
  it('die Namen gibt es wirklich, und was die erste Welle offen lässt und die Seite zeigt, hat ein Wort', async () => {
    const { teile } = await alleTeile(), namen = new Set(teile.map((t) => t.name)); for (const n of WELLE_TEILE) expect(namen.has(n), n).toBe(true)
    const zeigt = new Set(['kern', 'rest', 'ged', 'bew'].flatMap((n) => { const t = teile.find((x) => x.name === n); return [...t.braucht, ...(t.gern || [])] })), still = new Set(['APPSTAND', 'AS', 'IQ', 'CONF2', 'WA', 'WIRT', 'KOMMTBAU', 'SZENBAU', 'D1', 'KENN'])   // WIRT, KOMMTBAU, SZENBAU: gehören zu „Motoren“ und „Kosten“ ; der Rest ist in der ersten Welle neu
    for (const s of [CONF, 'app_state#plan:week:x', 'app_state#state:antraege', 'app_state#state:fuhrpark']) { const offen = new Set([...betroffen(teile, [s])].filter((n) => !WELLE_TEILE.includes(n) && !['kern', 'rest', 'bauer-profil', 'einzel'].includes(n))), K = { werte: { has: () => true }, zeiten: new Map() }
      for (const t of teile) if (offen.has(t.name)) for (const w of t.liefert) if (zeigt.has(w) && !still.has(w)) expect(nachgerechnet(new Set([t.name]), teile, K).length, `${s}: ${w}`).toBeGreaterThan(0) }
  })
})
