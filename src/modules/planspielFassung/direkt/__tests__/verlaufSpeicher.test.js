// Der Verlauf wird einmal ganz gelesen und dann nur am Ende ergänzt (../verlaufSpeicher.js): gegen eine erfundene Tabelle, mit der Regel des Servers (am >= von, am < bis, jüngste zuerst).
import { describe, it, expect } from 'vitest'
import { verlaufSpeicherNeu, allesLesen, stuecke, GLEICHZEITIG, KURZ_MS, TAG_ALLE_MS, WEIT_ALLE_MS } from '../verlaufSpeicher.js'

const J = Date.UTC(2026, 11, 23, 12), H = 3600000, TAG = 24 * H, iso = (ms) => new Date(ms).toISOString()
function tafel(n, tage) {
  const T = { zeilen: Array.from({ length: n }, (_, i) => ({ id: 'e' + i, ts: iso(J - Math.floor((i / n) * tage * TAG)) })), rufe: [], offen: 0, hoch: 0, faellt: null }
  T.lesen = async ({ von, bis, max }) => {
    T.rufe.push([von, bis]); T.offen++; T.hoch = Math.max(T.hoch, T.offen); await new Promise((r) => setTimeout(r, 1)); T.offen--; if (T.faellt && T.faellt(von, bis)) throw new Error('nicht gelesen')
    const l = T.zeilen.filter((e) => (von === null || e.ts >= von) && (bis === null || e.ts < bis)).sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0)); return { eintraege: l.slice(0, max).map((e) => ({ ...e })), abgeschnitten: l.length >= max }
  }
  T.soll = (max) => [...T.zeilen].sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0)).slice(0, max).map((e) => e.id); return T
}
const ids = (r) => (r.liste || r.eintraege).map((e) => e.id)

describe('der ganze Verlauf in Stücken', () => {
  for (const [n, tage] of [[0, 1], [3, 400], [900, 0.5], [5000, 60], [20000, 30], [26000, 45]]) it(`${n} Einträge in ${tage} Tagen: dieselbe Liste wie eine einzige Reihe, höchstens ${GLEICHZEITIG} zugleich`, async () => {
    const T = tafel(n, tage), r = await allesLesen(T.lesen, { jetzt: J, max: 20000 }); expect(ids(r)).toEqual(T.soll(20000)); expect(T.hoch).toBeLessThanOrEqual(GLEICHZEITIG); if (n > 20000) expect(r.abgeschnitten).toBe(true); if (n < 20000) expect(r.abgeschnitten).toBe(false)
  })
  it('die Stücke schließen ohne Lücke aneinander, das letzte hat keinen Anfang ; mit Grenze endet es genau dort', () => {
    for (const jeTag of [0, 5, 400, 9000]) { const l = stuecke({ bis: J, jeTag }); expect(l[0][1]).toBe(J); for (let i = 1; i < l.length; i++) expect(l[i][1]).toBe(l[i - 1][0]); expect(l.at(-1)[0]).toBe(null); const g = stuecke({ bis: J, jeTag, ab: J - 13 * TAG }); expect(g.at(-1)[0]).toBe(J - 13 * TAG); for (let i = 1; i < g.length; i++) expect(g[i][1]).toBe(g[i - 1][0]) }
  })
  it('fällt ein Stück, fällt die Lesung: nie eine Lücke, die niemand nennt', async () => { const T = tafel(4000, 30); T.faellt = (von) => von !== null && von < iso(J - 9 * TAG); await expect(allesLesen(T.lesen, { jetzt: J, max: 20000 })).rejects.toThrow('nicht gelesen') })
})
describe('danach nur das Ende', () => {
  it('nichts Neues: eine Frage und DIESELBE Liste ; ein neuer Eintrag: eine Frage, vorne angefügt', async () => {
    const T = tafel(3000, 20), S = verlaufSpeicherNeu(), a = await S.lesen({ lesen: T.lesen, wer: 'k', jetzt: J }); T.rufe = []
    const b = await S.lesen({ lesen: T.lesen, wer: 'k', jetzt: J + 60000 }); expect(b.liste).toBe(a.liste); expect(T.rufe).toEqual([[iso(J + 60000 - KURZ_MS), null]])
    T.zeilen.push({ id: 'neu', ts: iso(J + 70000) }); const c = await S.lesen({ lesen: T.lesen, wer: 'k', jetzt: J + 120000 }); expect(ids(c)).toEqual(T.soll(20000)); expect(ids(c)[0]).toBe('neu'); expect(T.rufe).toHaveLength(2)
  })
  it('ein Eintrag, der spät ankommt, steht nach zehn Minuten da ; einer von vorgestern nach einer halben Stunde ; nur eine Frage je Durchgang im Alltag', async () => {
    const T = tafel(3000, 20), S = verlaufSpeicherNeu(), l = (dt) => S.lesen({ lesen: T.lesen, wer: 'k', jetzt: J + dt }); await l(0); T.zeilen.push({ id: 'spaet', ts: iso(J - 10 * H) }, { id: 'alt', ts: iso(J - 3 * TAG) })
    expect(ids(await l(60000))).not.toContain('spaet'); expect(ids(await l(TAG_ALLE_MS))).toContain('spaet'); expect(ids(await l(TAG_ALLE_MS))).not.toContain('alt'); expect(ids(await l(WEIT_ALLE_MS))).toEqual(T.soll(20000))
  })
  it('ein anderes Konto, Profil oder Recht liest von vorn ; ohne Konto wird nichts behalten ; eine gefallene Lesung lässt die alte Liste stehen', async () => {
    const T = tafel(1200, 10), S = verlaufSpeicherNeu(), a = await S.lesen({ lesen: T.lesen, wer: 'k', jetzt: J }); T.rufe = []; await S.lesen({ lesen: T.lesen, wer: 'm', jetzt: J }); expect(T.rufe.length).toBeGreaterThan(2)
    T.rufe = []; await S.lesen({ lesen: T.lesen, wer: null, jetzt: J }); await S.lesen({ lesen: T.lesen, wer: null, jetzt: J }); expect(T.rufe.filter(([, b]) => b === null)).toHaveLength(2)
    T.faellt = () => true; await expect(S.lesen({ lesen: T.lesen, wer: 'm', jetzt: J + 60000 })).rejects.toThrow(); T.faellt = null; expect(ids(await S.lesen({ lesen: T.lesen, wer: 'm', jetzt: J + 120000 }))).toEqual(ids(a))
  })
  it('zwei zugleich: die zweite wartet und liest nur das Ende', async () => { const T = tafel(3000, 20), S = verlaufSpeicherNeu(), o = { lesen: T.lesen, wer: 'k', jetzt: J }, [a, b] = await Promise.all([S.lesen(o), S.lesen(o)]); expect(b.liste).toBe(a.liste); expect(T.rufe.filter(([, x]) => x === null)).toHaveLength(2) })
})
describe('beim Öffnen zwei Wochen, weiter zurück erst auf Wunsch', () => {
  const ab = J - 14 * TAG, soll = (T, von) => T.zeilen.filter((e) => von === null || e.ts >= iso(von)).sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : 0)).map((e) => e.id)
  it('nur der gewünschte Zeitraum wird gelesen, ohne Loch, und `seit` sagt, ab wann', async () => {
    const T = tafel(8000, 60), S = verlaufSpeicherNeu(), r = await S.lesen({ lesen: T.lesen, wer: 'k', jetzt: J, ab }); expect(ids(r)).toEqual(soll(T, ab)); expect(r.seit).toBe(ab); expect(T.rufe.every(([von]) => von !== null && von >= iso(ab))).toBe(true)
  })
  it('eine ältere Woche: nur sie wird gelesen, der Rest bleibt ; noch einmal dieselbe: DIESELBE Liste ; alles: bis zum Anfang', async () => {
    const T = tafel(8000, 60), S = verlaufSpeicherNeu(), o = (a) => ({ lesen: T.lesen, wer: 'k', jetzt: J, ab: a }), alt = J - 25 * TAG; await S.lesen(o(ab)); T.rufe = []
    const b = await S.lesen(o(alt)); expect(ids(b)).toEqual(soll(T, alt)); expect(b.seit).toBe(alt); expect(T.rufe.every(([, bis]) => bis !== null && bis <= iso(ab))).toBe(true)
    const c = await S.lesen(o(ab)); expect(c.liste).toBe(b.liste); expect(c.seit).toBe(alt)   // wer weiter gelesen hat, verliert es nicht
    const d = await S.lesen(o(null)); expect(ids(d)).toEqual(soll(T, null)); expect(d.seit).toBe(null)
  })
  it('davor steht nichts mehr: der Verlauf ist ganz ; eine gefallene Lesung sagt es und lässt den alten Stand', async () => {
    const T = tafel(900, 10), S = verlaufSpeicherNeu(), o = (a) => ({ lesen: T.lesen, wer: 'k', jetzt: J, ab: a }), a = await S.lesen(o(ab)); expect(a.seit).toBe(ab)
    T.faellt = (von, bis) => bis !== null; await expect(S.lesen(o(J - 30 * TAG))).rejects.toThrow(); T.faellt = null
    const b = await S.lesen(o(J - 30 * TAG)); expect(b.seit).toBe(null); expect(b.liste).toBe(a.liste)
  })
})
