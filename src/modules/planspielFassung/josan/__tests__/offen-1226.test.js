// Leitstand : Wily (bureau, Team, ville) et la page comptent la même liste « in Gefahr ». Monde INVENTÉ.
import { describe, it, expect, afterEach, vi } from 'vitest'
import fs from 'node:fs'
vi.mock('../../../planspiel1215/host/schalter.js', async (o) => ({ ...(await o()), fassungAn: () => true }))
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { eineLage, offeneListe } from '../../leitstand/instrumente1226.js'
import { gefahrVon, gefahrZahl } from '../gefahr.js'
import { mitOffen, hausFehlt } from '../offen1226.js'
import { vorsprung, zuerstDa, VORSPRUNG_MS } from '../lesung.js'
import { MIT_MS } from '../../host/halten.js'
import { hatEineRechnung } from '../kopf.js'
import { gefahrAntwort } from '../../stadtSprechen/antwort.js'
import { stadtAntwort } from '../../josanStadt/antworten.js'

const HEUTE = '2026-12-23', M = (t, u) => berlinMinuten(t, u)
const O = (n, tag, z, p = 2) => ({ a: 'schicht', n, z, g: z === 'x' ? 'Niemand eingeteilt.' : '', f: tag, q: [`07:00–15:00 Uhr, verlangt: ${p} Personen, 7,5 Std. je Person`] })
const o = [O('Musterbau', '24.12.2026', 'x'), O('Beispielheim', '24.12.2026', 'ok'), O('Fernbau', '25.12.2026', 'w'), O('Leerhof', '26.12.2026', 'ok', 1), O('Altbau', '22.12.2026', 'ok')]
const TAG = ['2026-12-24', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-22'], id = (i) => `w52|a${i}`
const seg = (i) => ({ von: M(TAG[i], '07:00'), bis: M(TAG[i], '15:00') })
const welt = () => ({ D1: { o, ma: [], h: {} }, D2: { f: [] }, kern: { heute: HEUTE, jetzt: M(HEUTE, '10:00'), wk: 'w52', eo: Object.fromEntries(o.map((_, i) => [id(i), i])),
  welt: { personal: { zuteilungen: [0, 1, 2, 4].map((i) => ({ engagementId: id(i) })) }, engagements: o.map((x, i) => ({ engagementId: id(i), baustelle: x.n, segment: seg(i), posten: i === 3 ? [] : [{ funktion: '150 SA', anzahl: 1 }] })) } } })
/** Le calculateur : Musterbau (déjà rouge), Beispielheim (sans voiture), Fernbau à zéro minute ouverte. */
const ZIEL = { gelesen: true, stunden: [{ id: id(0), bn: 'Musterbau', ...seg(0), off: 450, art: 'person' }, { id: id(1), bn: 'Beispielheim', ...seg(1), off: 900, art: 'fahrzeug' }, { id: id(2), bn: 'Fernbau', ...seg(2), off: 0, art: 'person' }] }
const Q = { art: 'gefahr', tag: null, zeig: false, roh: 'Welche Schichten sind in Gefahr?' }, ZAHL = { art: 'zahl', id: 'stunden_gefahr' }
const an = (x) => schalterLeserSetzen(() => (x ? { 'zwilling:leitstand_1226': 'an' } : {}))
afterEach(() => schalterLeserSetzen(null))

describe('eine Liste « in Gefahr »', () => {
  it('die Liste des Rechners : offene Stunden, dazu die Schicht ohne Person und Funktion ; vorbei zählt nicht', () => {
    expect(offeneListe(ZIEL, welt().kern).map((s) => [s.bn, s.d, s.gr])).toEqual([['Musterbau', 0, 'Person fehlt'], ['Beispielheim', 1, 'Fahrzeug fehlt'], ['Leerhof', 3, 'niemand eingeteilt, Funktion fehlt']])
    expect(offeneListe({ gelesen: false }, welt().kern)).toBe(null)
  })
  it('Schalter an : dieselben Schichten wie eineLage auf der Seite, jede einmal, mit den Stunden des Teams', async () => {
    an(true); const b = welt(), c = await mitOffen(Q, b, async () => ZIEL), l = gefahrVon(c)
    const seite = eineLage({ rot: gefahrVon(b), gelb: [], ok: [], n: 5 }, offeneListe(ZIEL, b.kern)).rot
    expect(l.map((s) => s.d)).toEqual(expect.arrayContaining(seite.map((s) => s.d))); expect(l).toHaveLength(seite.length); expect(l.map((s) => [s.bn, s.std])).toEqual([['Beispielheim', 15], ['Musterbau', 15], ['Leerhof', 7.5]])
    expect(gefahrZahl(c).satz).toBe('In Gefahr, ab jetzt bis Sonntag, 27.12.2026: 37,5 Std. Arbeit, 3 Schichten.')
    expect((await gefahrAntwort(Q, c, null, { heute: HEUTE })).saetze[0].text).toContain('37,5 Std. Arbeit in Gefahr, 3 Schichten.')
    expect((await gefahrAntwort({ ...Q, tag: '2026-12-26' }, c, null, { heute: HEUTE })).saetze[0].text).toContain('1 Schicht.')
  })
  it('in der Stadt gefragt : dieselbe Zahl ; eine Woche, eine Rechnung', async () => {
    an(true); const b = { ...welt(), k: 'el', gelesen: Date.parse('2026-12-23T09:00:00Z') }; let n = 0; const rechne = async (f) => { if (f.art === 'ziel') n += 1; return f.art === 'ziel' ? ZIEL : { gelesen: true, opt: [] } }
    for (let i = 0; i < 2; i += 1) expect(JSON.stringify(await stadtAntwort({ text: 'Wie viele Stunden sind in Gefahr?' }, b, rechne, { jetzt: () => Date.parse('2026-12-23T09:00:00Z') }))).toContain('3 Schichten')
    expect(n).toBe(1)
  })
  it('Schalter aus, oder eine andere Frage : derselbe Block, keine Rechnung', async () => {
    const b = welt(), nie = () => { throw new Error('nie') }; an(false); expect(await mitOffen(Q, b, nie)).toBe(b); expect(gefahrVon(b)).toHaveLength(1); an(true); expect(await mitOffen({ art: 'brennt' }, b, nie)).toBe(b)
  })
  it('der Rechner antwortet nicht : « mindestens », nie eine ganze Summe', async () => {
    an(true); const c = await mitOffen(ZAHL, welt(), async () => ({ gelesen: false })); expect(gefahrZahl(c).satz).toMatch(/^Mindestens in Gefahr/); expect(gefahrZahl(c).fehlt).toEqual(['die Rechnung der Woche'])
    const r = await gefahrAntwort(Q, await mitOffen(Q, welt(), async () => { throw new Error('x') }), null, { heute: HEUTE }); expect(r.saetze.map((s) => s.text).join(' ')).toMatch(/mindestens in Gefahr.*Rechnung der Woche ist gerade nicht gelesen/)
  })
  it('« bester Plan » und « in Gefahr » haben eine Rechnung : der trainierte Leser deutet sie nicht um', () => {
    schalterLeserSetzen(() => ({ 'josan:zwilling_eins_1223': 'an', 'planung:bester_plan_vor_senden_1224': 'an', 'zwilling:stadt_sprechen_1224': 'an' })); const k = { drole: 'chefin' }
    for (const t of ['Was ist der beste Plan für diese Woche?', 'Wie viele Stunden sind in Gefahr?', 'Welche Schichten sind in Gefahr?']) expect(hatEineRechnung(t, k), t).toBe(true)
    expect(fs.readFileSync('src/modules/assistent/components/AssistentFrage.jsx', 'utf8').match(/hatEineRechnung\(q, kontext\)/g)).toHaveLength(3)   // vor der Gegenprobe und vor dem Umschreiben (« bei Gefahr »)
    for (const t of ['Zeig mir den Plan dieser Woche', 'Wie viele Stunden hat Projekt Zwei?', 'Was liegt bei mir?']) expect(hatEineRechnung(t, k), t).toBe(false)
    expect(hatEineRechnung('Was ist der beste Plan für diese Woche?', { drole: null })).toBe(false); an(false); expect(hatEineRechnung('Wie viele Stunden sind in Gefahr?', k)).toBe(false)
  })
  it('ohne das Haus « Einsatzleitung » (Fuhrparkleitung) : die Woche kommt aus dem Rechner, jede Schicht einmal, und die Zahl heißt « mindestens »', async () => {
    an(true); const w = welt(), fall = { id: 'tuev-x', stt: 'Beispielheim, Do 24.12.2026, 07:00–15:00 Uhr', st: 67.5 }, b = { ...w, kern: { ...w.kern, eo: {} }, D2: { f: [fall] } }
    expect(hausFehlt(b)).toBe(true); expect(hausFehlt(w)).toBe(false); expect(hausFehlt({ ...b, D1: { o: [O('Fern', '04.01.2027', 'ok')] } })).toBe(false)   // eine Woche ohne Schicht ist kein Fehler
    const c = await mitOffen(ZAHL, b, async () => ZIEL), l = gefahrVon(c)
    expect(l.map((s) => [s.bn, s.std, s.grund])).toEqual([['Beispielheim', 7.5, 'Auto ohne TÜV'], ['Musterbau', 7.5, 'Person fehlt'], ['Leerhof', null, 'niemand eingeteilt, Funktion fehlt']])   // 7,5 : ein Posten im erfundenen Rechner
    const d = { ...c, offen: c.offen.filter((s) => s.bn !== 'Leerhof') }; expect(gefahrZahl(d).satz).toMatch(/^Mindestens in Gefahr.*15 Std\. Arbeit, 2 Schichten\./); expect(gefahrZahl(d).fehlt[0]).toContain('Einsatzleitung')
    expect((await gefahrAntwort(Q, d, null, { heute: HEUTE })).saetze.map((s) => s.text).join(' ')).toMatch(/mindestens in Gefahr.*Im Digitalen Zwilling steht er/)
    expect(gefahrZahl({ ...c, D2: { f: [] }, offen: [] })).toEqual({ zahl: null, grund: expect.stringContaining('Einsatzleitung') })
    an(false); expect(await mitOffen(ZAHL, b, async () => ZIEL)).toBe(b)
  })
  it('wer in der Stadt mehr liest, wartet auf ihren Motor ; ohne Motor liest Wily sofort selbst', async () => {
    const sicht = (p) => (p === 'fuhrpark' ? 'chefin' : p)
    expect(vorsprung('fuhrpark', { an: () => true, sicht })).toBe(MIT_MS); expect(vorsprung('chefin', { an: () => true, sicht })).toBe(VORSPRUNG_MS); expect(vorsprung('fuhrpark', { an: () => false, sicht })).toBe(VORSPRUNG_MS)
    const selbst = vi.fn(async () => 'teil'); expect(await zuerstDa(new Promise((ok) => setTimeout(() => ok('ganz'), 30)), selbst, { ms: MIT_MS })).toBe('ganz'); expect(selbst).not.toHaveBeenCalled()
    expect(await zuerstDa(null, selbst, { ms: MIT_MS })).toBe('teil')
  })
})
