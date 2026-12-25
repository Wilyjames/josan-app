// ZWILLING-SMART-2 (COORD, 25.12.2026, 19:10) · die Stadt antwortet nicht mehr mit der ganzen Woche, wenn nach einem Tag, einer Nacht oder einer Funktion gefragt ist. Namen ERFUNDEN.
import { afterAll, describe, expect, it } from 'vitest'
import { antwortAus, engIm, wennOhneStadt } from '../antwort.js'
import { frageLesen, zeitIm } from '../frage.js'
import { stadtAntwort } from '../../josanStadt/antworten.js'
import { schriftlich } from '../../../../lib/assistent/gesprochen.js'
import { stadt } from './_stadt.js'
import { werkNeu } from './_werk.js'

const B = stadt(), W = werkNeu(), rechne = (f) => W.frage(B, f), H = B.kern.heute; afterAll(() => W.halt())   // Dienstag, 22.12.2026
const frag = async (t, o = {}) => { const q = frageLesen(t); return q && antwortAus(q.art === 'wenn' ? { satz: t, ...q } : q, o.b || B, o.rechne || rechne, { heute: H, ...o }) }, kopf = async (t, o) => { const f = await frag(t, o); return f && f.saetze[0].text }

describe('der Zeitraum im Satz', () => {
  it('Tag, ab, bis, von … bis, Wochenende ; eine andere Woche oder zerstreute Tage : nicht hier', () => {
    const z = (t, o) => { const r = zeitIm(t, H, o); return r ? `${r.von.slice(8)}-${r.bis.slice(8)}` : r }
    expect(['wer fehlt', 'am Freitag', 'am Fr', 'heute', 'heute Morgen', 'morgen', 'ab Donnerstag', 'bis Freitag', 'von Mittwoch bis Freitag', 'zwischen dem 23.12. und dem 25.12.', 'am Mittwoch und Donnerstag', 'am Wochenende', 'am Freitag, 25.12.2026'].map((t) => z(t)))
      .toEqual([null, '25-25', '25-25', '22-22', '22-22', '23-23', '24-27', '22-25', '23-25', '23-25', '23-24', '26-27', '25-25'])
    for (const t of ['am Mittwoch und Freitag', 'nächste Woche', 'nächstes Wochenende', 'am 5.1.', 'am Montag', 'letztes Wochenende']) expect([t, z(t)]).toEqual([t, false])
    expect(z('am 21.12.', { zurueck: true })).toBe('21-21')
  })
})
describe('eine Zahl der Stadt', () => {
  it('jede Schicht trägt ihren Tag : nur die gemeinten Tage zählen, und zusammen geben sie die Woche', async () => {
    const alle = Number(/\d+/.exec(await kopf('Welche Schichten haben noch keine Fahrt?'))[0]); let n = 0
    for (const t of ['22.12.', '23.12.', '24.12.', '25.12.', '26.12.', '27.12.']) { const k = await kopf(`Welche Schichten haben am ${t} noch keine Fahrt?`), m = /2026: (\d+) kommende/.exec(k); expect(k).toContain(t); n += m ? Number(m[1]) : 0 }
    expect(n).toBe(alle); expect(await kopf('Welche Schichten haben am Freitag noch keine Fahrt?')).toMatch(/^Am Freitag, 25\.12\.2026: /); expect(await kopf('Welche Schichten haben ab heute noch keine Fahrt?')).toContain(`${alle} kommende`)
    const f = await frag('Welche Schichten haben am Freitag keinen Sakra?'); expect(f.saetze[0].text).toMatch(/^Am Freitag, 25\.12\.2026: /); expect(f.saetze.filter((s) => s.karte && s.block === 'fakten').every((s) => /^Fr ·/.test(s.karte.zeile))).toBe(true)
  })
  it('ein Tag ohne eine solche Schicht : genau das, nicht die Zahl der Woche', async () => {
    const b = stadt(); for (const r of b.D1.h.fahrgemeinschaft.r) r.d = (r.d || []).filter((i) => (b.D1.o[i] || {}).f !== '25.12.2026'); expect(await kopf('Welche Schichten haben am Freitag noch keine Fahrt?', { b })).toBe('Am Freitag, 25.12.2026: Keine kommende Schicht ohne Fahrt.')
  })
  it('was diese Zahl nicht unterscheiden kann, beantwortet Wily, der es kombiniert', () => {
    for (const t of ['Wer ist am Freitag ohne Schicht?', 'Wer ist heute ohne Schicht?', 'Wer ist über Silvester ohne Schicht?', 'Wie viele Sicherungsposten sind ohne Schicht?', 'Wer wartet auf eine Schicht im Januar?', 'Welche Nachtschichten haben noch keine Fahrt?', 'Welche Schichten von Ada Eins haben keine Fahrt?', 'Welche Projekte laufen im Januar?', 'Welche Baustellen haben im November noch keine Rechnung?', 'Welche Schichten haben am Freitag nachts keine Fahrt?', 'Welche Scheine laufen ab und sind noch nicht geprüft?']) expect([t, frageLesen(t)]).toEqual([t, null])
  })
  it('auch im Fenster von Wily : « noch keine Fahrt » wird nicht zu « Wer hat keine Schicht »', () => {
    for (const t of ['Welche Schichten haben noch keine Fahrt?', 'Welche Schichten haben am Samstag noch keine Fahrt?']) expect(schriftlich(t, null, 'einsatzleiter')).toBe(`⇢fg-f2 ${t}`)
    expect(schriftlich('Wer hat am Freitag noch keine Schicht?', null, 'einsatzleiter')).toContain('plan-f2')
  })
  it('ohne Einschränkung bleibt alles, wie es war', () => {
    for (const [t, id] of [['Wer ist diese Woche ohne Schicht?', 'ohne_schicht'], ['Welche Schichten haben denn noch keine Fahrt?', 'ohne_fahrt'], ['Welche Baustellen haben noch keine Rechnung?', 'rechnung_fehlt'], ['Welche Projekte laufen gerade?', 'projekte'], ['Wo fehlt noch ein Sakra?', 'ohne_sakra'], ['Zeige alle Schichten ohne Sakra', 'ohne_sakra']]) expect([t, frageLesen(t)]).toEqual([t, { art: 'zahl', id }])
  })
})
describe('was passiert, wenn … ausfällt', () => {
  const N = 'Eibe Zinnbrück'   // Di bis So, nachts, je 8 Stunden
  it('an einem Tag : nur diese Schicht und ihre Stunden', async () => {
    const f = await frag(`Was passiert, wenn ${N} am Freitag ausfällt?`); expect(f.saetze[0].text).toBe(`Fällt ${N} aus (am Freitag, 25.12.2026), reißt das 8 Std. auf, in 1 Schicht.`); expect(f.saetze[1].liste).toHaveLength(1); expect(f.saetze[1].liste[0]).toContain('Fr 25.12.2026')
    expect(JSON.stringify(f)).not.toMatch(/Weg A/); expect(JSON.stringify(f)).toContain('für die ganze Zeit bis Sonntag')
  }, 60000)
  it('ab, bis ; ohne Tag wie bisher ; eine andere Woche nicht hier', async () => {
    expect(await kopf(`Was passiert, wenn ${N} ab Donnerstag ausfällt?`)).toContain('32 Std. auf, in 4 Schichten'); expect(await kopf(`Was passiert, wenn ${N} bis Mittwoch ausfällt?`)).toContain('(von heute bis Mittwoch, 23.12.2026), reißt das 16 Std.')
    expect(await kopf(`Was passiert, wenn ${N} ausfällt?`)).toContain('48 Std. auf, in 6 Schichten'); expect(await frag(`Was passiert, wenn ${N} nächste Woche ausfällt?`)).toBe(null)
  }, 60000)
  it('dieselbe Antwort auf der Seite der Stadt, und der Ersatz wird nur für diesen Tag gesucht', async () => {
    const a = await stadtAntwort({ text: `Was passiert, wenn ${N} am Freitag ausfällt?` }, B, rechne, { jetzt: () => Date.parse('2026-12-22T14:00:00Z') }); expect(a.titel).toContain('8 Std. auf, in 1 Schicht')
    let g = null; await frag(`Was passiert, wenn ${N} am Freitag ausfällt?`, { liste: async (x) => { g = x; return { gelesen: true, stellen: [] } } }); expect(g).toMatchObject({ person: N, von: '2026-12-25', bis: '2026-12-25' })
    g = null; const o = await wennOhneStadt({ wer: 'eibe zinnbruck', satz: 'wenn … am Freitag ausfällt' }, async (x) => { g = x; return { gelesen: true, stellen: [{ iso: '2026-12-25', zeit: '22:00-06:00', baustelle: 'X', funktion: '100 SI', ersetzt: N, personen: [], keiner: '' }] } }, () => ({ art: 'antwort', saetze: [{ text: 'die ganze Woche' }] }), { heute: H, namen: [N] })
    expect(g).toMatchObject({ von: '2026-12-25', bis: '2026-12-25' }); expect(o.saetze[0].text).toContain('(am Freitag, 25.12.2026)')
  }, 60000)
})
describe('wer kann einspringen', () => {
  const stelle = (iso, zeit, funktion) => ({ iso, zeit, funktion, baustelle: 'Baustelle ID', ersetzt: '', personen: [{ name: 'Ada Eins', gut: [], offen: [] }], keiner: '' }), ALLE = [stelle('2026-12-23', '22:00-06:00', '100 SI'), stelle('2026-12-23', '08:00-16:00', '100 SI'), stelle('2026-12-23', '22:00-06:00', '150 SA')]
  const liste = async () => ({ gelesen: true, stellen: [...ALLE] })
  it('nachts und als Sicherungsposten : nur diese Plätze', async () => {
    expect(await kopf('Wer kann am Mittwoch nachts einspringen?', { liste })).toMatch(/^2 Plätze sind offen/); expect(await kopf('Wer kann am Mittwoch als Sicherungsposten einspringen?', { liste })).toMatch(/^2 Plätze sind offen/); expect(await kopf('Wer kann am Mittwoch nachts als Sakra einspringen?', { liste })).toMatch(/^1 Platz ist offen/)
    expect(await kopf('Wer kann am Mittwoch als BÜP einspringen?', { liste })).toBe('Am 23.12.2026 ist kein Platz für 325 ohne Person.')
  })
  it('die Liste ist nicht gelesen, oder die Funktion ist unbekannt : nicht hier, statt alle Plätze zu nennen', async () => { expect(await frag('Wer kann am Mittwoch nachts einspringen?')).toBe(null); expect(await frag('Wer kann als Zauberer einspringen?', { liste })).toBe(null); expect(engIm('Wer kann einspringen?')).toBe(null) })
  it('am Wochenende : beide Tage', async () => { let g = null; await frag('Wer kann am Wochenende einspringen?', { liste: async (x) => { g = x; return { gelesen: true, stellen: [stelle('2026-12-26', '08:00-16:00', '100 SI')] } } }); if (g) expect(g).toMatchObject({ von: '2026-12-26', bis: '2026-12-27' }) })
})
