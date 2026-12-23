// K10, 23.12.2026 — eine Lesung fällt: jedes Haus sagt selbst, was ihm fehlt; die anderen bleiben frisch. Alles erfunden.
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { teil, DOMAENEN, PROFILE } from '../teile/bau.js'
import { halten } from '../teile/einzel.js'
import { haeuserForm } from '../form/haeuser.js'
import { fallenFuer, wortFuer, lochIn } from '../hilfe/luecke.js'
import { mitMeldungen } from '../hilfe/innenLauf.js'
import { lesungFuerAutopilot } from '../autopilotLesung.js'
import { laufen } from '../lauf.js'
import { dauerlaufNeu } from '../dauerlauf.js'
import { kontextNeu } from '../kontext.js'
import { sagen } from '../../host/sagen.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from '../../../../lib/leseFehler.js'

const J = Date.UTC(2026, 0, 5, 9), M = 60000, warte = (ms) => new Promise((r) => setTimeout(r, ms)), bis = async (f, ms = 15000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await warte(10) }, NAMEN = [...DOMAENEN, ...PROFILE.map((p) => 'profil/' + p)]
const KEYS = teil.tabellen.filter((t) => t.startsWith('app_state#')).map((t) => t.slice(10).replace('week:*', 'week:05.01-11.01.26'))
let aus = new Set(), stand = 1, gelesen = []
// die App im Kleinen: Fällt der Schlüssel, liefert sie still einen anderen Inhalt (die Kopie), und nur das Register weiß es
const innenLesen = async (ref) => {
  const n = ref.ziel ? 'profil/' + ref.ziel : ref.domaene; gelesen.push(n); await warte(0)
  for (const k of KEYS) if (fallenFuer(n, [k]).length) { if (aus.has(k)) leseFehlerMelden(k, { status: 503, message: 'aus' }); else leseFehlerFrei(k) }
  const kopie = KEYS.some((k) => aus.has(k) && fallenFuer(n, [k]).length)
  return { art: 'innen', modell: { titel: n, objekte: [], modell1222: { titel: n, stand: kopie ? 'KOPIE' : stand, objekte: [] } } }
}
const quelle = { name: 'q', braucht: [], liefert: ['I', 'IQ', 'Q'], tabellen: [], rechne: async () => ({ I: { innenLesen }, IQ: fest.IQ, Q: fest.Q }) }, fest = { IQ: { weeks: [], meldungen: [] }, Q: {} }
const K0 = (min, alt = null) => kontextNeu({ jetzt: J + min * M, profil: 'chefin', alt }), einer = async (K, o = {}) => (await laufen(K, [quelle, teil], o)).bericht.find((e) => e.name === 'bau')
beforeEach(() => { _leseFehlerVergessen(); aus = new Set(); stand = 1; gelesen = [] }); afterEach(() => _leseFehlerVergessen())

describe('ein Schlüssel fällt: nur die Häuser, die ihn lesen', () => {
  it('Tankanfragen weg: Fuhrpark behält seinen Stand mit SEINER Uhr und nennt, was fehlt; Material ist frisch', async () => {
    const A = K0(0); expect((await einer(A)).luecke).toBeUndefined(); aus.add('state:fuelreq'); stand = 2
    const B = K0(20, A), e = await einer(B), { BAU } = B
    expect(e).toMatchObject({ zustand: 'fertig', kopie: ['state:fuelreq'], gehalten: { worte: ['Kraftstoff-Anfragen'], seit: J } })
    expect(BAU.fuhrpark).toMatchObject({ m: { stand: 1 }, fehlt: ['Kraftstoff-Anfragen'], seit: J }); expect(BAU.material).toMatchObject({ m: { stand: 2 } }); expect(BAU.material.fehlt).toBeUndefined()
    // zwei Durchgänge später immer noch weg: die Uhr bleibt die der letzten echten Lesung
    const C = K0(40, B); await einer(C); expect(C.BAU.kraftstoff).toMatchObject({ seit: J, m: { stand: 1 } })
    // wieder da: alles frisch, keine Lücke
    aus.clear(); const D = K0(60, C), d = await einer(D, { tabellen: ['app_state#state:fuelreq'] }); expect(d.gehalten).toBeUndefined(); expect(D.BAU.fuhrpark).toMatchObject({ m: { stand: 2 } }); expect(lochIn(D.BAU)).toEqual([])
  })
  it('beim ersten Öffnen: „nicht gelesen“ mit dem Namen, nie der Inhalt der Kopie', async () => {
    aus.add('state:fuelreq'); const A = K0(0); expect((await einer(A)).zustand).toBe('fertig')
    expect(A.BAU.kraftstoff).toMatchObject({ m: null, art: 'fehler', fehler: 'Kraftstoff-Anfragen: nicht gelesen' }); expect(A.BAU.qm.m.stand).toBe(1)
  })
  it('beim ersten Öffnen sagen die Leser es selbst (ihre Taste ist an): wer dabei schweigt, bekommt das Wort dazu; wer es sagt, nicht zweimal; dann ist es wieder weg', async () => {
    schalterLeserSetzen(() => ({ 'fix:planspiel_innen_quellen_1220': 'an' })); try {
      const sagt = async (ref) => { const r = await innenLesen(ref); if (aus.size && ref.domaene === 'fuhrpark') r.modell.modell1222.hinweise = ['Fahrten: nicht gelesen. Die Abfrage ist fehlgeschlagen.']; return r }, q = { ...quelle, rechne: async () => ({ I: { innenLesen: sagt }, ...fest }) }
      aus.add('state:fuelreq'); const A = K0(0); await laufen(A, [q, teil]); expect(A.BAU.zwilling.m).toBeTruthy(); expect(A.BAU.zwilling.ohne).toEqual(['Kraftstoff-Anfragen']); expect(A.BAU.fuhrpark.ohne).toBeUndefined(); expect(A.BAU.material.ohne).toBeUndefined(); expect(A.BAU.finanzen.m).toBe(null)
      aus.clear(); const B = K0(1, A); await laufen(B, [q, teil], { tabellen: ['app_state#state:fuelreq'] }); expect(B.BAU.zwilling.ohne).toBeUndefined(); expect(B.BAU.finanzen.m).toBeTruthy()
    } finally { schalterLeserSetzen(null) }
  })
  it('ein anderer Tag gilt nicht mehr: „heute“ wäre falsch', async () => {
    const A = K0(0); await einer(A); aus.add('state:fuelreq'); const B = K0(24 * 60, A); await einer(B); expect(B.BAU.fuhrpark.m).toBe(null)
  })
  it.each(KEYS)('%s: kein Haus zeigt die Kopie, jedes betroffene sagt es, jedes andere ist frisch', async (k) => {
    const A = K0(0); await einer(A); aus.add(k); stand = 2; const B = K0(20, A), e = await einer(B), W = B.werte.get('BAU'), tot = NAMEN.filter((n) => fallenFuer(n, [k]).length)
    expect(wortFuer(k)).not.toMatch(/state|plan:|^app/)
    if (!W) { expect(e).toMatchObject({ zustand: 'fehler', kopie: [k] }); expect(tot).toEqual(NAMEN); expect(B.letzte.get('BAU').gelesen).toBe(J); return }
    for (const n of NAMEN) if (tot.includes(n)) expect(W[n], n).toMatchObject({ m: { stand: 1 }, seit: J, fehlt: [wortFuer(k)] }); else { expect(W[n].m.stand, n).toBe(2); expect(W[n].fehlt, n).toBeUndefined() }
    expect(e.kopie || []).toEqual(tot.length ? [k] : [])
  })
  it('die Sitzung ist zu Ende: wie bisher, der ganze Teil', async () => {
    const K = K0(0), z = () => ({ schau() {}, halt() {}, fuer: (t) => (t.name === 'bau' ? ['*'] : []) }); expect(await einer(K, { zeuge: z })).toMatchObject({ zustand: 'fehler', kopie: ['*'] })
  })
  it('ein für das Profil geschlossenes Haus bleibt geschlossen, auch wenn sein Schlüssel fällt', async () => {
    const A = K0(0); await einer(A); const zu = async (ref) => (ref.domaene === 'fuhrpark' ? (await innenLesen(ref), { art: 'verweigert', modell: null }) : innenLesen(ref))
    aus.add('state:fuelreq'); const B = K0(5, A), q = { ...quelle, rechne: async () => ({ I: { innenLesen: zu }, ...fest }) }; await laufen(B, [q, teil]); expect(B.BAU.fuhrpark).toMatchObject({ art: 'verweigert', m: null }); expect(B.BAU.fuhrpark.fehlt).toBeUndefined()
  })
})

describe('der Rest der Kette', () => {
  it('ein Teil, der eine gefallene Lesung verschweigt, fällt weiter ganz', async () => {
    const t = { name: 't', braucht: [], liefert: ['T'], tabellen: ['app_state#state:a', 'app_state#state:b'], rechne: async (K, { luecke }) => { for (const k of ['state:a', 'state:b']) leseFehlerMelden(k, { status: 503, message: 'aus' }); luecke(['state:a']); return { T: 1 } } }
    expect((await laufen(K0(0), [t])).bericht[0]).toMatchObject({ zustand: 'fehler', kopie: ['state:a', 'state:b'] })
  })
  it('Dauerlauf: ein Haus mit Lücke wird von selbst nachgelesen, sobald der Schlüssel wieder da ist, und nur die Betroffenen', async () => {
    const st = []; let min = 0; const d = dauerlaufNeu({ teile: [quelle, teil], kontext: async (alt) => K0(min++, alt), fertig: (s) => { st.push(s) }, wiederMs: [30, 30, 30], ruheMs: 0, atmen: null, fenster: false })
    await d.start(); aus.add('state:fuelwk'); d.geaendert(['app_state#state:fuelwk']); await bis(() => lochIn(d.stand().K.BAU).length); expect(lochIn(d.stand().K.BAU)).toEqual(['Kraftstoff'])
    { const n = d.stand().paesse; d.geaendert(['app_state#state:dispomsgs']); await bis(() => d.stand().paesse > n && !d.stand().laeuft) } expect(lochIn(d.stand().K.BAU)).toEqual(['Kraftstoff'])   // ein anderer Durchgang vergisst die Lücke nicht
    aus.clear(); stand = 3; gelesen = []; await bis(() => !lochIn(d.stand().K.BAU).length); expect(lochIn(d.stand().K.BAU)).toEqual([]); expect(d.stand().K.BAU.finanzen.m.stand).toBe(3); expect(gelesen).not.toContain('material')
    const n = st.length; await warte(80); expect(st.length).toBe(n); d.halt()
  })
  it('die Seite nennt, was fehlt, mit der Uhr; ohne Lücke nichts', () => {
    const e = { name: 'bau', zustand: 'fertig', kopie: ['state:fuelreq'], gehalten: { worte: ['Kraftstoff-Anfragen'], seit: J } }
    expect(sagen([e], [teil], new Map([['bau', J + M]]))).toEqual([{ was: 'Kraftstoff-Anfragen', grund: 'keine Antwort vom Server', stand: new Date(J).toISOString() }]); expect(sagen([{ name: 'bau', zustand: 'fertig' }], [teil], new Map())).toEqual([])
  })
  it('der Autopilot entscheidet nichts auf einem Haus von vorhin', () => {
    const t = [{ name: 'bau', braucht: [], liefert: ['BAU'], tabellen: [] }, { name: 'f', braucht: ['BAU'], liefert: ['FAELLE'], tabellen: [] }], K = K0(0); for (const [n, w] of [['BAU', { fuhrpark: { m: {}, fehlt: ['Tankanfragen'], seit: J } }], ['FAELLE', []]]) { K.werte.set(n, w); K.zeiten.set(n, J) }
    expect(lesungFuerAutopilot(K, t, { braucht: { FAELLE: 'Fälle' } }).fehlt).toEqual(['Tankanfragen']); K.werte.set('BAU', { fuhrpark: { m: {} } }); expect(lesungFuerAutopilot(K, t, { braucht: { FAELLE: 'Fälle' } }).fehlt).toEqual([])
  })
  it('Signale: die Glocke ist gefallen, dann ohne ihre Kopie („Signale: nicht gelesen“)', async () => {
    const modul = async () => ({ innenMeldungenAn: () => true, sitzungsWer: () => ({}), innenMeldungenLesen: async () => ['alt'] }), q = { weeks: [] }, einmal = (_, f) => f()
    expect(await mitMeldungen({ profil: 'chefin', einmal }, q, { modul })).toEqual({ weeks: [], meldungen: ['alt'] }); leseFehlerMelden('state:notifv2', { status: 503, message: 'aus' }); expect(await mitMeldungen({ profil: 'chefin', einmal }, q, { modul })).toBe(q)
  })
  it('die Glocke fällt: jedes Haus bleibt frisch und nennt die Signale; das Haus „Signale“ behält seinen Stand mit SEINER Uhr, auch über eine ganze Lesung; danach ist alles wieder da', async () => {
    const A0 = fest.IQ; fest.IQ = { weeks: [], meldungen: ['a'] }
    try {
      const { teil: glocke, bauMit } = await import('../teile/glocke.js'), alle = [quelle, teil, glocke], A = K0(0); await laufen(A, alle); expect(Object.values(bauMit(A)).some((x) => x.ohne || x.fehlt)).toBe(false)
      const tot = () => leseFehlerMelden('state:notifv2', { status: 503, message: 'aus' }), q = { ...quelle, rechne: async () => { tot(); fest.IQ = { weeks: [] }; return quelle.rechne() } }
      stand = 2; const B = K0(20, A), b = (await laufen(B, [q, teil, glocke])).bericht.find((e) => e.name === 'glocke'), W = bauMit(B)
      expect(b).toMatchObject({ zustand: 'fertig', kopie: ['state:notifv2'], gehalten: { worte: ['Signale'], seit: J } }); expect(W.signale).toMatchObject({ m: { stand: 1 }, fehlt: ['Signale'], seit: J }); expect(W.fuhrpark).toMatchObject({ m: { stand: 2 }, ohne: ['Signale'] }); expect(lochIn(W)).toEqual([])
      leseFehlerFrei('state:notifv2'); fest.IQ = { weeks: [], meldungen: ['a', 'b'] }; const C = K0(21, B); await laufen(C, alle, { tabellen: ['app_state#state:notifv2'] })
      expect(Object.values(bauMit(C)).filter((x) => x.ohne || x.fehlt)).toEqual([])
    } finally { fest.IQ = A0 }
  })
  it('Baustellen und Personen: der letzte gute Stand von heute mit seiner Uhr; ohne ihn nichts', () => {
    const wert = { bs: { a: 1 }, ma: { b: 1 } }, h = halten({ keys: ['state:msgs'], davor: { wert, gelesen: J }, heute: '2026-01-05' }); expect(h).toEqual({ ma: wert.ma, luecke: { ma: { fehlt: ['Nachrichten'], seit: J } } })
    expect(halten({ keys: ['state:msgs'], davor: { wert: { ...wert, ...h }, gelesen: J + 9 * M }, heute: '2026-01-05' }).luecke.ma.seit).toBe(J)
    expect(halten({ keys: ['state:msgs'], davor: { wert, gelesen: J }, heute: '2026-01-06' })).toBe(null); expect(halten({ keys: ['state:msgs'], davor: { wert: null, gelesen: null }, heute: '2026-01-05' })).toBe(null)
  })
  it('das Haus der Seite ohne Signale: frisch, und es sagt es einmal', () => {
    const m = (o = {}) => ({ frage: 'F?', antwort: 'A.', achse: { stufen: [{ id: 's', name: 'R', text: '', leer: 'Leer.' }] }, objekte: [], inhalte: [], ...o }), ohne = ['Signale']
    const { D1 } = haeuserForm({ BAU: { 'profil/einsatzleiter': { m: m() }, fuhrpark: { m: m(), ohne }, material: { m: m({ nichtGelesen: ['Signale: nicht gelesen'] }), ohne } }, EINZEL: { bs: {}, ma: {} }, STAMM: { baustellen: [], mitarbeiter: [] }, heute: '2026-01-05' })
    expect(D1.h.fuhrpark).toMatchObject({ a: 'A.', ng: ['Signale'] }); expect(D1.h.material.ng).toEqual(['Signale: nicht gelesen'])
    const w = haeuserForm({ BAU: { 'profil/einsatzleiter': { m: m() }, qm: { m: m({ hinweise: ['Signale: nicht gelesen.'] }), ohne } }, EINZEL: { bs: {}, ma: {} }, STAMM: { baustellen: [], mitarbeiter: [] }, heute: '2026-01-05' }).D1.h.qm; expect([w.x, w.ng]).toEqual([['Signale: nicht gelesen.'], []])
  })
  it('das Haus der Seite: Uhr und Namen stehen im Haus, ein Verbot bleibt ein Verbot', () => {
    const m = (o = []) => ({ frage: 'F?', antwort: 'A.', achse: { stufen: [{ id: 's', name: 'R', text: '', leer: 'Leer.' }] }, objekte: o, inhalte: [] }), BAU = { 'profil/einsatzleiter': { art: 'innen', m: m() }, fuhrpark: { art: 'innen', m: m(), fehlt: ['Tankanfragen'], seit: J }, kraftstoff: { art: 'fehler', m: null, fehlt: ['Tankanfragen'] } }
    const w = { BAU, EINZEL: { bs: { a: m() }, ma: {}, luecke: { bs: { fehlt: ['Tankanfragen'], seit: J } } }, STAMM: { baustellen: [{ id: 'a', name: 'Bau A' }], mitarbeiter: [] }, SAKRA: { sakra: m(), unterkunft: m() }, sakraSeit: J, sakraFehlt: ['Unterkunft'], heute: '2026-01-05' }, { D1 } = haeuserForm(w)
    expect(D1.h.fuhrpark).toMatchObject({ a: 'Tankanfragen: nicht gelesen, Stand von 10:00 Uhr. A.', ng: ['Tankanfragen'] }); expect(D1.h.kraftstoff).toMatchObject({ fehlt: 1, ng: ['Tankanfragen: nicht gelesen'] })
    expect(D1.bs[0].a).toBe('Tankanfragen: nicht gelesen, Stand von 10:00 Uhr. A.'); expect(D1.h.unterkunft).toMatchObject({ a: 'Unterkunft: nicht gelesen, Stand von 10:00 Uhr. A.', ng: ['Unterkunft'] }); expect(D1.h.einsatzleitung.x).toEqual([])
    expect(haeuserForm({ ...w, verdeckt: (t) => t === 'Tankanfragen' }).D1.h.fuhrpark).toMatchObject({ a: 'Stand von 10:00 Uhr. A.', ng: [], x: ['Tankanfragen: für dein Profil nicht sichtbar.'] })
  })
})
