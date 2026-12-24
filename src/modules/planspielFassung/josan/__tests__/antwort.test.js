// Les réponses de Josan sur l'exemplaire anonyme, avec LE moteur de la page. Noms INVENTÉS.
import { describe, it, expect, afterAll } from 'vitest'
import { antwortAus, mitFall, mitStand } from '../antwort.js'
import { frageLesen } from '../frage.js'
import { stadt } from './_stadt.js'
import { werkNeu } from './_werk.js'

const B = stadt(), W = werkNeu(), rechne = (f) => W.frage(B, f), HEUTE = B.kern.heute, frag = (t, o = {}) => antwortAus(frageLesen(t), o.b || B, o.rechne || rechne, { heute: HEUTE, ...o }); afterAll(() => W.halt())
const text = (f) => f.saetze.map((s) => s.text + (s.karte ? ` ${s.karte.name} ${s.karte.pastille} ${s.karte.zeile}` : '') + (s.liste || []).join(' ')).join('\n')
/** Une personne qui a des Schichten (le moteur le dit), et une qui n'en a pas. */
const mitSchicht = async () => { for (const i of B.kern.p) { if (i < 0) continue; const n = B.D1.ma[i].n; if (B.D1.ma.filter((m) => m.n === n).length > 1) continue; const r = await rechne({ art: 'punkt', wie: 'person', i }); if (r.gelesen && r.schichten.length && r.opt.length) return { i, n, r } } return null }

describe('les trois grandes questions', () => {
  it('einspringen : heures, personne, véhicule, trajet, lit, Nachweis ; un doigt ouvre CE cas', async () => {
    const f = await frag('Wer kann einspringen?'), t = text(f); for (const w of [/Weg A: /, /\d Std\. gerettet/, /Wer: /, /Fahrzeug: /, /Fahrt: /, /Bett: /, /Nachweis: /, /Du entscheidest/]) expect(t).toMatch(w)
    expect(f.gesten).toHaveLength(1); expect(B.D2.f.some((x) => x.id === f.gesten[0].ziel.fall)).toBe(true)
  })
  it('einspringen avec un lieu et un jour : le cas de ce lieu ; le cas ouvert compte quand rien n’est nommé ; hors de la semaine : hier', async () => {
    const f = await frag('Wer kann am Mittwoch auf Baustelle ID einspringen?'); expect(B.D2.f.find((x) => x.id === f.gesten[0].ziel.fall).ti).toMatch(/Baustelle ID/)
    expect((await frag('Wer kann einspringen?', { fallOffen: { id: 'abgesagt-baustelleeg' } })).gesten[0].ziel).toEqual({ fall: 'abgesagt-baustelleeg' }); expect(await frag('Wer kann am 5.1. einspringen?')).toBe(null)
  })
  it('wenn : joué par le moteur, les mêmes nombres que lui ; rien n’est écrit', async () => {
    const p = await mitSchicht(); expect(p).not.toBe(null); const f = await frag(`Was passiert, wenn ${p.n} ausfällt?`), std = (m) => (Math.round(m / 6) / 10).toLocaleString('de-DE') + ' Std.'
    expect(f.saetze[0].text).toContain(`reißt das ${std(p.r.summe)} auf, in ${p.r.schichten.length} Schicht`); const w0 = (await rechne({ art: 'woche' })).woche.reduce((m, s) => m + s.off, 0), rest = Math.max(0, p.r.opt[0].off - w0); expect(rest).toBeLessThanOrEqual(p.r.summe); expect(f.saetze[0].text).toContain(rest ? `Davon bleiben ${std(rest)} offen` : 'Davon bleibt nichts offen'); expect(f.saetze.find((s) => s.liste).liste).toHaveLength(p.r.schichten.length)
    expect(f.gesten[0].ziel).toEqual({ ausfall: { wie: 'person', name: p.n } }); expect(text(f)).toMatch(/Gerechnet, nicht ausgeführt/)
  }, 60000)
  it('« für <Person> einspringen » : ses Schichten à lui, le même calcul que « wenn … ausfällt »', async () => {
    const p = await mitSchicht(), a = await frag(`Wer kann für ${p.n} einspringen?`), b = await frag(`Was passiert, wenn ${p.n} ausfällt?`); expect(text(a)).toBe(text(b)); expect(a.gesten).toEqual(b.gesten)
  }, 60000)
  it('ersetzen, einspringen, ausfallen avec un nom que personne ne porte : dit, jamais une autre Schicht', async () => {
    for (const t of ['Wer kann Xaver Unbekannt ersetzen?', 'Wer kann für Xaver Unbekannt einspringen?', 'Wer kann morgen Xaver Unbekannt vertreten?']) { const f = await frag(t); expect(f.saetze[0].text, t).toBe('„Xaver Unbekannt“: Diese Person finde ich nicht. Schreib den Namen bitte so, wie er in der App steht.'); expect(text(f)).not.toMatch(/Weg A/); expect(f.gesten).toEqual([]) }
    const w = await antwortAus({ art: 'wenn', wer: 'xaver unbekannt', roh: 'Was passiert, wenn Xaver Unbekannt ausfällt?' }, B, rechne, { heute: HEUTE }); expect(w.saetze[0].text).toContain('Diese Person finde ich nicht.')
    expect(await antwortAus({ art: 'wenn', wer: 'baustelle zz', roh: 'Was passiert, wenn Baustelle ZZ ausfällt?' }, B, rechne, { heute: HEUTE })).toBe(null)
    const p = await mitSchicht(); expect(text(await frag(`Wer kann ${p.n} ersetzen?`))).toBe(text(await frag(`Was passiert, wenn ${p.n} ausfällt?`)))
  }, 60000)
  it('wenn : plusieurs portent ce nom → on demande ; personne → hier', async () => {
    const b = stadt(); b.D1.ma[0].n = 'Kim Doppel'; b.D1.ma[1].n = 'Kim Zweifel'; const f = await frag('Was passiert, wenn Kim ausfällt?', { b }); expect(f.art).toBe('praezisierung'); expect(f.vorschlaege.map((v) => v.frage)).toEqual(['Was passiert, wenn Kim Doppel ausfällt?', 'Was passiert, wenn Kim Zweifel ausfällt?'])
    expect(await frag('Was passiert, wenn Niemandsname ausfällt?')).toBe(null)
  })
  it('pas lu : dit, jamais 0 ; le calcul interrompu garde le cas et dit pourquoi', async () => {
    const leer = { ...B, D1: null, D2: null, kern: null }; for (const t of ['Was brennt heute?', 'Wer kann einspringen?', 'Was passiert, wenn Mia Beispiel ausfällt?', 'Wer ist diese Woche ohne Schicht?']) { const x = text(await frag(t, { b: leer })); expect([t, /nicht gelesen/.test(x), /\b0\b/.test(x)]).toEqual([t, true, false]) }
    const f = await frag('Was brennt heute?', { rechne: async () => ({ gelesen: false, grund: 'Probe' }) }); expect(text(f)).toMatch(/nicht gerechnet: Probe/); expect(f.gesten).toHaveLength(3)
  })
})
describe('le cas ouvert et l’heure', () => {
  const alt = { sprache: 'de', art: 'antwort', saetze: [{ text: 'Antwort von gestern.', kopf: true }], gesten: [] }
  it('la réponse parle du cas ouvert et y ramène ; déjà dit : une seule fois', async () => {
    const f = await mitFall(alt, { id: 'abgesagt-baustelleeg', titel: 'x' }, B, rechne); expect(f.saetze[0]).toEqual(alt.saetze[0]); expect(f.saetze.at(-1).block).toBe('zwilling_offen'); expect(text(f)).toContain('zwei Schichten abgelehnt'); expect(f.gesten.at(-1).ziel).toEqual({ fall: 'abgesagt-baustelleeg' })
    expect(await mitFall(f, { id: 'abgesagt-baustelleeg' }, B, rechne)).toBe(f); expect(await mitFall(alt, null, B, rechne)).toBe(alt)
  })
  it('un cas parti le dit ; un cas que ce profil ne voit pas n’est jamais raconté', async () => {
    expect(text(await mitFall(alt, { id: 'weg', titel: 'Alter Fall' }, B, rechne))).toMatch(/„Alter Fall“ steht nicht mehr/)
    const fremd = B.D2.f.find((x) => !x.p.includes('lo') && !x.p.includes('ma')), f = await mitFall(alt, { id: fremd.id, titel: 'T' }, { ...B, k: 'ma' }, rechne); expect(text(f)).not.toContain(fremd.x); expect(f.gesten).toEqual([])
  })
it('« … ausfällt? » : seulement la part de cet Ausfall ; ce que la semaine avait déjà ouvert n’est pas la sienne', async () => {
  const b = { D1: { ma: [{ n: 'Mia Beispiel' }], o: [], bs: [] }, kern: { f: [], jetzt: 1000 } }, o = { off: 13500, ger: 900, p: [0], f: [], wahl: [], satz: 'x' }
  const r = (woche) => async (f) => (f.art === 'woche' ? woche : { gelesen: true, schichten: [{ bn: 'Baustelle X', wann: 'Di' }], summe: 900, opt: [o] }), q = { art: 'wenn', wer: 'mia beispiel' }
  const t = async (w) => (await antwortAus(q, b, r(w), { heute: '2026-12-23' })).saetze[0].text
  expect(await t({ gelesen: true, woche: [{ bis: 900, off: 5400 }, { bis: 1200, off: 8100 }] })).toContain('Mit dem besten Ersatz: Davon bleibt nichts offen.'); expect(await t({ gelesen: true, woche: [{ bis: 900, off: 5400 }, { bis: 1200, off: 7650 }] })).toContain('Davon bleiben 7,5 Std. offen.')
  const ng = await t({ gelesen: false }); expect(ng).toContain('nicht gelesen'); expect(ng).not.toContain('225')
})
  it('l’heure de la lecture, une ancienne se nomme', () => { expect(mitStand(alt, B).saetze.at(-1).text).toBe('Gelesen 22.12.2026 14:03 Uhr.'); expect(mitStand(alt, { ...B, quelle: 'letzte' }).saetze.at(-1).text).toBe('Stand 22.12.2026 14:03 Uhr. Ich lese gerade neu.') })
})

describe('une lecture gardée d’hier ne dit pas « heute »', () => {
  const b = { D1: { ma: [{ n: 'Mia Beispiel' }], o: [] }, kern: { f: [] } }, r = async () => ({ gelesen: true, schichten: [{ bn: 'Baustelle X', wann: 'Di' }], summe: 8, opt: [], ohne: { text: 'keiner frei' } }), q = { art: 'wenn', wer: 'mia beispiel' }
  const kopf = async (o) => (await antwortAus(q, b, r, o)).saetze[0].text
  it('même jour : « von heute » ; lecture d’hier : sa date', async () => {
    expect(await kopf({ heute: '2026-12-22', echt: '2026-12-22' })).toContain('(von heute bis Sonntag, 27.12.2026)')
    const alt = await kopf({ heute: '2026-12-22', echt: '2026-12-23' }); expect(alt).toContain('(vom 22.12.2026 bis Sonntag, 27.12.2026)'); expect(alt).not.toContain('heute')
    expect(await kopf({ heute: '2026-12-27', echt: '2026-12-28' })).toContain('(am 27.12.2026)')
  })
})
