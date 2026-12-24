// La porte de l'assistant, la lecture, le moteur, la poste : comptes et noms INVENTÉS.
import { describe, it, expect, vi, beforeEach } from 'vitest'
const AN = vi.hoisted(() => ({ eins: true, fassung: true }))
vi.mock('../../../../lib/schalterKarte.js', async (o) => ({ ...(await o()), schalterAn: (k) => (k === 'josan:zwilling_eins_1223' ? AN.eins : k === 'planspiel:fassung_1223' ? AN.fassung : false) }))
vi.mock('../../../planspiel1215/host/schalter.js', async (o) => ({ ...(await o()), fassungAn: () => AN.fassung }))
import { zwillingFragt, zwillingWaermen, zwillingAntwort, zwillingOeffnen, FRIST_MS } from '../kopf.js'
import { lesungNeu, teileFuer, FRISCH_MS, HAENGT_MS } from '../lesung.js'
import { fallAus, fallLegen, fallNehmen, fallZeigen, zielLegen, zielSehen, zielRein, zielErledigt, FALL_FRIST_MS, ZIEL_FRIST_MS } from '../post.js'
import { josanAnschliessen } from '../anschluss.js'
import { stadtOeffnen } from '../oeffnen.js'
import { alleTeile } from '../../direkt/lauf.js'
import { stadt } from './_stadt.js'
import { werkNeu, arbeiter } from './_werk.js'

const CHEFIN = { drole: 'chefin', person: { name: 'Probe Eins' } }, alt = () => ({ sprache: 'de', art: 'antwort', saetze: [{ text: 'wie gestern', kopf: true }], gesten: [] })
beforeEach(() => { AN.eins = AN.fassung = true; fallLegen(null); zielErledigt() })

describe('la porte', () => {
  it('clé éteinte, ville fermée, ou profil sans la ville : null, le Wily d’hier', () => {
    expect(zwillingFragt('Was brennt heute?', CHEFIN).q).toEqual({ art: 'brennt' }); expect(zwillingFragt('Guten Tag', CHEFIN)).toBe(null)
    for (const d of ['mitarbeiter', null]) expect([d, zwillingFragt('Was brennt heute?', { drole: d })]).toEqual([d, null]);
    for (const d of ['einsatzleiter', 'fuhrpark']) { expect([d, zwillingFragt('Was brennt heute?', { drole: d })]).toEqual([d, { q: { art: 'liegt' }, fall: null }]); expect([d, zwillingFragt('Wer kann einspringen?', { drole: d })]).toEqual([d, null]) } expect(zwillingFragt('Was brennt heute?', null)).toBe(null)
    expect(zwillingFragt('Was liegt bei mir?', { drole: 'fuhrpark' })).toEqual({ q: { art: 'liegt' }, fall: null }); expect(zwillingFragt('Was liegt bei mir?', { drole: 'mitarbeiter' })).toBe(null)   // LA liste : chaque profil du bureau
    expect(zwillingFragt('was muss ich heute noch entscheiden', { drole: 'einsatzleiter' })).toEqual({ q: { art: 'liegt' }, fall: null }); expect((zwillingFragt('was muss ich heute noch entscheiden', CHEFIN) || {}).q || null).toBe(null)   // die Leitung : ihre Entscheidungsliste
    AN.eins = false; expect(zwillingFragt('Was liegt bei mir?', { drole: 'fuhrpark' })).toBe(null); expect(zwillingWaermen(CHEFIN)).toBe(undefined); expect(zwillingFragt('Was brennt heute?', CHEFIN)).toBe(null); expect(zwillingOeffnen({ ziel: { fall: 'a' } }, CHEFIN).ok).toBe(false); AN.eins = true; AN.fassung = false; expect(zwillingFragt('Was brennt heute?', CHEFIN)).toEqual({ q: { art: 'liegt' }, fall: null }); expect(zwillingFragt('Was ist der Engpass?', CHEFIN)).toBe(null)
  })
  it('une lecture qui échoue rend la réponse d’hier et le dit', async () => {
    const f = await zwillingAntwort({ q: { art: 'brennt' }, fall: null }, CHEFIN, { alt, lesung: { holen: async () => { throw new Error('Netz') } }, werk: {} }); expect(f.saetze.map((s) => s.text)).toEqual(['wie gestern', 'Der Zwilling ist gerade nicht gelesen: Netz.'])
  })
  it('le serveur ne répond pas : après la limite « nicht gelesen » avec « Noch einmal », et la réponse prend encore la place si elle arrive', async () => {
    expect(FRIST_MS).toBeLessThanOrEqual(5000); const b = stadt(), W = werkNeu(), q = { q: { art: 'zahl', id: 'ohne_schicht' }, fall: null }, lauf = async (ms, mitAlt) => { const bilder = [], f = await zwillingAntwort(q, CHEFIN, { alt, werk: W, fristMs: 30, zeig: (x) => bilder.push(x), lesung: { holen: async (_p, zeig) => { if (mitAlt) zeig({ ...b, quelle: 'letzte' }); await new Promise((r) => setTimeout(r, ms)); return b } } }); return [bilder, f] }
    const [spaet, f] = await lauf(400, false); expect(spaet).toHaveLength(1); expect(spaet[0].saetze[0].text).toContain('nicht gelesen'); expect(spaet[0].vorschlaege.map((v) => v.text)).toEqual(['Noch einmal']); expect(JSON.stringify(spaet[0].saetze)).not.toMatch(/\d/); expect(f.art).toBe('antwort')
    W.halt()
  }, 30000)
  it('« Was brennt heute? » : la liste déjà là se montre en attendant, et ne recouvre jamais la lecture', async () => {
    const b = stadt(), W = werkNeu(), q = { q: { art: 'brennt' }, fall: null }, bald = async () => ({ saetze: [{ text: 'deine Liste' }] }), lauf = async (warten) => { const bilder = [], f = await zwillingAntwort(q, CHEFIN, { alt, werk: W, sofort: async () => { if (!warten) await new Promise((r) => setTimeout(r, 40)); return bald() }, zeig: (x) => bilder.push(x.saetze[0].text), lesung: { holen: async () => { if (warten) await new Promise((r) => setTimeout(r, 20)); return b } } }); await new Promise((r) => setTimeout(r, 60)); return [bilder, f.saetze[0].text.slice(0, 13)] }
    expect(await lauf(true)).toEqual([['deine Liste'], 'Offene Fälle:']); expect(await lauf(false)).toEqual([[], 'Offene Fälle:']); W.halt()
    const andere = vi.fn(); await zwillingAntwort({ q: { art: 'zahl', id: 'ohne_schicht' }, fall: null }, CHEFIN, { alt, werk: {}, sofort: andere, lesung: { holen: async () => b } }); expect(andere).not.toHaveBeenCalled()
  }, 30000)
  it('l’ancienne lecture se montre d’abord, avec son heure, et ne recouvre jamais la neuve', async () => {
    const b = stadt(), W = werkNeu(), bilder = [], q = { q: { art: 'zahl', id: 'ohne_schicht' }, fall: null }
    const f = await zwillingAntwort(q, CHEFIN, { alt, werk: W, zeig: (x) => bilder.push(x.saetze.at(-1).text), lesung: { holen: async (_p, zeig) => { zeig({ ...b, quelle: 'letzte' }); await new Promise((r) => setTimeout(r, 20)); return b } } }); expect(bilder).toEqual(['Stand 22.12.2026 14:03 Uhr. Ich lese gerade neu.']); expect(f.saetze.at(-1).text).toBe('Gelesen 22.12.2026 14:03 Uhr.')
    const spaet = []; await zwillingAntwort(q, CHEFIN, { alt, werk: W, zeig: () => spaet.push(1), lesung: { holen: async (_p, zeig) => { zeig({ ...b, quelle: 'letzte' }); return b } } }); await new Promise((r) => setTimeout(r, 20)); expect(spaet).toEqual([])
    // ce que la ville ne sait pas : la réponse d'hier, sans rien ajouter
    expect(await zwillingAntwort({ q: { art: 'wenn', wer: 'niemandsname' }, fall: null }, CHEFIN, { alt, werk: W, lesung: { holen: async () => b } })).toEqual(alt())
    // « Wer kann … übernehmen? » sans Schicht ouverte : la réponse de Josan, et le chemin vers la semaine de la ville
    const w = await zwillingAntwort({ q: { art: 'einspringen', text: 'Wer kann am 01.02.2031 die 325 übernehmen?', nurOffen: true }, fall: null }, CHEFIN, { alt, werk: W, lesung: { holen: async () => b } }); expect([w.saetze, w.gesten.map((g) => g.ziel)]).toEqual([alt().saetze, [{ haus: 'wochenplan' }]]); expect(zielRein(w.gesten[0].ziel)).toBeTruthy(); W.halt()
  })
})
describe('la lecture', () => {
  it('ne prend que les Teile utiles, et chaque besoin est servi avant', async () => {
    const { teile } = await alleTeile(), m = teileFuer(teile), l = new Set(m.flatMap((t) => t.liefert)); for (const w of ['D1', 'D2', 'Z_kern', 'Z_profil']) expect([w, l.has(w)]).toEqual([w, true]); expect(m.length).toBeLessThan(teile.length)
    for (const t of m) for (const b of t.braucht || []) expect([t.name, b, l.has(b) || !teile.some((x) => x.liefert.includes(b))]).toEqual([t.name, b, true])
  })
  it('un autre compte ne voit rien de la lecture précédente ; un changement en route la rejette', async () => {
    let konto = 'a', uhr = 0, n = 0; const lesen = vi.fn(async () => ({ D1: {}, gelesen: uhr, nr: ++n })), L = lesungNeu({ wer: () => konto, jetzt: () => uhr, lesen }), zeig = vi.fn()
    expect((await L.holen('chefin', zeig)).nr).toBe(1); expect((await L.holen('chefin', zeig)).nr).toBe(1); uhr = FRISCH_MS + 1; expect((await L.holen('chefin', zeig)).nr).toBe(2); expect(zeig).toHaveBeenCalledTimes(1); expect(zeig.mock.calls[0][0]).toMatchObject({ nr: 1, quelle: 'letzte' })
    konto = 'b'; expect((await L.holen('chefin', zeig)).nr).toBe(3); expect(zeig).toHaveBeenCalledTimes(1); uhr *= 3; const p = L.holen('chefin', zeig); konto = 'c'; await expect(p).rejects.toThrow('Das Konto hat gewechselt')
  })
  it('deux questions en même temps : une seule lecture ; sans lecture de la session, celle que la ville a rangée', async () => {
    const lesen = vi.fn(() => new Promise((r) => setTimeout(() => r({ D1: {}, gelesen: 5 }), 15))), L = lesungNeu({ wer: () => 'a', jetzt: () => 5, lesen, gelegt: async () => ({ D1: {}, gelesen: 1 }) }), zeig = vi.fn(); await Promise.all([L.holen('chefin', zeig), L.holen('chefin')]); expect(lesen).toHaveBeenCalledTimes(1); expect(zeig.mock.calls[0][0]).toMatchObject({ gelesen: 1, quelle: 'letzte' })
  })
})
describe('une lecture qui pend', () => {
  it('« Noch einmal » attend la lecture en route, mais en commence une neuve quand elle pend depuis trop longtemps', async () => {
    let uhr = 0, n = 0; const lesen = vi.fn(() => (++n === 1 ? new Promise(() => {}) : Promise.resolve({ D1: {}, gelesen: uhr, nr: n }))), L = lesungNeu({ wer: () => 'a', jetzt: () => uhr, lesen })
    L.holen('chefin'); uhr = HAENGT_MS - 1; L.holen('chefin'); expect(lesen).toHaveBeenCalledTimes(1); uhr = HAENGT_MS + 1; expect((await L.holen('chefin')).nr).toBe(2)
  })
})
describe('« Noch einmal » après une lecture ratée', () => {
  it('une lecture partie avant, à laquelle il manque des sources, est refaite ; une lecture entière sert à tous', async () => {
    let uhr = 0, n = 0; const lesen = vi.fn(() => new Promise((r) => { const nr = ++n; setTimeout(() => r({ D1: {}, gelesen: uhr, nr, nichtGelesen: nr === 1 ? ['Rechnungen'] : [] }), 10) })), L = lesungNeu({ wer: () => 'a', jetzt: () => uhr, lesen })
    const eins = L.holen('chefin'), zwei = L.holen('chefin'); expect([(await eins).nr, (await zwei).nr]).toEqual([1, 2]); expect((await L.holen('chefin')).nr).toBe(2); expect(lesen).toHaveBeenCalledTimes(2)
  })
  it('à moitié lue : valable 5 secondes, pas une minute ; tombée : refaite', async () => {
    let uhr = 0, n = 0; const L = lesungNeu({ wer: () => 'a', jetzt: () => uhr, lesen: async () => ({ D1: {}, gelesen: uhr, nr: ++n, nichtGelesen: ['x'] }) }); await L.holen('chefin'); uhr = 4999; expect((await L.holen('chefin')).nr).toBe(1); uhr = 5001; expect((await L.holen('chefin')).nr).toBe(2)
    let m = 0; const K = lesungNeu({ wer: () => 'a', jetzt: () => 0, lesen: () => (++m === 1 ? new Promise((_r, nein) => setTimeout(() => nein(new Error('Netz')), 5)) : Promise.resolve({ D1: {}, gelesen: 0, nr: m })) }), a = K.holen('chefin'), b = K.holen('chefin'); await expect(a).rejects.toThrow('Netz'); expect((await b).nr).toBe(2)
  })
})
describe('le moteur', () => {
  it('trop long, sans page, sans Wochenplan : dit, jamais une attente sans fin', async () => {
    const b = stadt(), W = werkNeu({ maxMs: 1 }); expect((await W.frage(b, { art: 'woche' })).grund).toMatch(/zu lange/); W.halt()
    expect((await werkNeu({ adresse: async () => null }).frage(b, { art: 'woche' })).grund).toMatch(/nicht erreichbar/); expect((await werkNeu().frage({ D1: b.D1, kern: null }, { art: 'woche' })).gelesen).toBe(false)
  })
  it('un seul Worker, arrêté quand plus rien n’est demandé', async () => {
    const da = [], W = werkNeu({ ruheMs: 30, arbeiter: (u) => { const w = arbeiter(u); da.push(w); return w } }), b = stadt(), [x, y] = await Promise.all([W.frage(b, { art: 'woche' }), W.frage(b, { art: 'woche' })]); expect([x.gelesen, y.gelesen, da.length]).toEqual([true, true, 1]); await new Promise((r) => setTimeout(r, 80)); expect(da[0].zu).toBe(true)
  }, 15000)
})
describe('la poste entre la ville et Wily', () => {
  it('un cas : deux textes courts, rien d’autre ; dit une fois, gardé dix minutes', () => {
    expect(fallAus({ fall: { id: 'a-1', titel: ' T ', geld: 5 } })).toEqual({ id: 'a-1', titel: 'T' }); for (const f of [null, 'a', { id: '<b>' }, { id: 7 }, { id: 'x'.repeat(200) }]) expect(fallAus({ fall: f })).toBe(null)
    fallLegen({ id: 'a' }, 0); expect(fallZeigen(1)).toEqual({ id: 'a' }); expect(fallZeigen(2)).toBe(null); expect(fallNehmen(3)).toEqual({ id: 'a' }); expect(fallNehmen(FALL_FRIST_MS + 1)).toBe(null)
  })
  it('un but : seulement ce que la ville sait ouvrir, et pas longtemps', () => {
    expect(zielRein({ fall: 'a', haus: 'b' })).toEqual({ fall: 'a' }); expect(zielRein({ ausfall: { wie: 'person', name: 'Mia' } })).toEqual({ ausfall: { wie: 'person', name: 'Mia' } }); expect(zielRein({ haus: 'g2', raum: 'Hier hakt es' })).toEqual({ haus: 'g2', raum: 'Hier hakt es' }); for (const z of [null, {}, { ausfall: { wie: 'x', name: 'M' } }, { haus: 'javascript:1' }]) expect(zielRein(z)).toBe(null)
    expect(zielRein({ modus: 'simulation' })).toEqual({ modus: 'simulation' }); expect(zielRein({ modus: 'verlauf' })).toBe(null); expect(zielRein({ fall: 'a', modus: 'simulation' })).toEqual({ fall: 'a' })   // « Simulation » de « Start »
    zielLegen({ fall: 'a' }, 0); expect(zielSehen(5)).toEqual({ fall: 'a' }); expect(zielSehen(ZIEL_FRIST_MS + 1)).toBe(null)
  })
  const welt = () => { const H = new Set(), f = { location: { origin: 'https://app.beispiel' }, addEventListener: (_t, h) => H.add(h), removeEventListener: (_t, h) => H.delete(h) }, seite = { post: [], postMessage(d) { this.post.push(d) } }; return { f, seite, sende: (data, o = {}) => [...H].forEach((h) => h({ data, origin: f.location.origin, source: seite, ...o })) } }
  it('la question porte le cas ouvert ; clé éteinte : la phrase seule, comme hier', () => {
    const { f, seite, sende } = welt(); josanAnschliessen({ rahmen: () => seite, fenster: f, oeffnen: () => true }); sende({ art: 'josan-frage', nr: 1, text: 'Was droht?', fall: { id: 'a', titel: 'Fall A' } }); expect(fallNehmen()).toEqual({ id: 'a', titel: 'Fall A' })
    sende({ art: 'josan-frage', nr: 2, text: 'Was droht?' }); expect(fallNehmen()).toBe(null); AN.eins = false; sende({ art: 'josan-frage', nr: 3, text: 'Was droht?', fall: { id: 'a' } }); expect(fallNehmen()).toBe(null); expect(seite.post.map((p) => p.ok)).toEqual([true, true, true])
  })
  it('le but part quand la page est montrée, revient tant qu’elle ne l’a pas dit, et jamais vers une autre fenêtre', () => {
    const { f, seite, sende } = welt(); josanAnschliessen({ rahmen: () => seite, fenster: f }); zielLegen({ fall: 'a' }); const da = { von: 'josan-planspiel', art: 'gezeigt' }; sende(da, { source: {} }); sende(da, { origin: 'https://fremd.beispiel' }); expect(seite.post).toEqual([])
    sende(da); sende(da); expect(seite.post).toEqual(Array(2).fill({ von: 'josan-app', art: 'josan-ziel', ziel: { fall: 'a' } })); sende({ art: 'josan-ziel-da' }); sende(da); expect(seite.post).toHaveLength(2)
  })
  it('ouvrir : l’écran « Mein Zwilling », le cadre de la ville ouvert ; un échec ne laisse rien', () => {
    const f = { history: { state: { x: 1 }, pushState(s, _t, p) { f.history.state = s; f.pfad = p } }, dispatchEvent: vi.fn(), PopStateEvent: class { constructor(t) { this.type = t } } }; expect(stadtOeffnen({ fall: 'a' }, f)).toBe(true); expect(f.pfad).toMatch(/mein_zwilling/); expect(f.history.state).toMatchObject({ x: 1, psfRahmen: true }); expect(f.dispatchEvent).toHaveBeenCalledTimes(1)
    expect(stadtOeffnen({ fall: 'a' }, {})).toBe(false); expect(zielSehen()).toBe(null); expect(stadtOeffnen({}, f)).toBe(false)
  })
})
