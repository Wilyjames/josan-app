import { describe, it, expect } from 'vitest'
import { leseFensterAuf, mitLeseFenster, leseSchluessel, fensterNurLesend, FENSTER_MS } from '../leseFenster.js'
import { gemeinsam } from '../arbeiter/gemeinsam.js'
import { istLesen } from '../arbeiter/klient.js'
import { frischEreignis } from '../../../../lib/frische.js'
import { letzteLesung, ablageNeu, ABLAGE_ABSTAND_MS } from '../ablage.js'
const U = 'https://bank.supabase.co/rest/v1/', kopf = { authorization: 'Bearer a' }
const neu = (antwort = () => new Response('[1]', { status: 200 })) => { const rufe = []; const echt = async (u, o) => { rufe.push([o && o.method, u]); return antwort(u, o, rufe.length) }; return { sb: { rest: { fetch: echt } }, echt, rufe } }
const get = (sb, p, o = {}) => sb.rest.fetch(U + p, { method: 'GET', headers: kopf, ...o }), rpc = (sb, n, b = '{}', o = {}) => sb.rest.fetch(U + 'rpc/' + n, { method: 'POST', body: b, headers: kopf, ...o })
describe('planspielFassung · direkt · Lesefenster', () => {
  it('dieselbe Lesung geht einmal hinaus, jeder bekommt seine eigene Antwort', async () => {
    const { sb, rufe } = neu(), f = leseFensterAuf(sb)
    const r = await Promise.all([get(sb, 'a'), get(sb, 'a'), rpc(sb, 'kv_tabellen_lesen_versioniert'), rpc(sb, 'kv_tabellen_lesen_versioniert')])
    expect(await Promise.all(r.map((x) => x.json()))).toEqual([[1], [1], [1], [1]]); expect(rufe).toHaveLength(2); expect(f.stand()).toEqual({ netz: 2, geteilt: 2 })
    await get(sb, 'b'); await rpc(sb, 'tagesbericht_team', '{"p":1}'); await rpc(sb, 'tagesbericht_team', '{"p":2}'); expect(rufe).toHaveLength(5)
  })
  it('andere Sitzung, andere Seite, anderes Format: nie geteilt', async () => {
    const { sb, rufe } = neu(); leseFensterAuf(sb)
    await get(sb, 'a'); await get(sb, 'a', { headers: { authorization: 'Bearer b' } }); await get(sb, 'a', { headers: { ...kopf, range: '0-9' } }); await get(sb, 'a', { headers: { ...kopf, accept: 'application/vnd.pgrst.object+json' } }); expect(rufe).toHaveLength(4)
  })
  it('ein Schreiben vergisst alles, beim Start und beim Ende; ein unbekannter Name gilt als Schreiben', async () => {
    let los; const { sb, rufe } = neu((u) => (/schreib/.test(u) ? new Promise((r) => { los = () => r(new Response('{}')) }) : new Response('[1]'))); leseFensterAuf(sb)
    await get(sb, 'a'); const w = rpc(sb, 'schreibt_etwas'); await get(sb, 'a'); expect(rufe).toHaveLength(3); los(); await w; await Promise.resolve(); await get(sb, 'a'); expect(rufe).toHaveLength(4)
    await sb.rest.fetch(U + 'a', { method: 'PATCH', body: '{}', headers: kopf }); await get(sb, 'a'); expect(rufe).toHaveLength(6)
    expect(leseSchluessel(U + 'rpc/zwilling_vorwarnung_melden', { method: 'POST', body: '{}' })).toBe(null)
  })
  it('ein angelegter Auftrag vergisst alles außer Speicher, Wochen und Dokumenten', async () => {
    const { sb, rufe } = neu(); leseFensterAuf(sb); const alle = async () => { await get(sb, 'app_state?select=value&key=eq.x'); await get(sb, 'plan_wochen?select=tag'); await get(sb, 'app_state_signal?select=key'); await rpc(sb, 'kv_tabellen_lesen_versioniert'); await rpc(sb, 'zwilling_auftraege_lesen'); await rpc(sb, 'zwilling_selbststaendigkeit_lesen') }
    await alle(); expect(rufe).toHaveLength(6); await rpc(sb, 'zwilling_auftrag_anlegen'); await alle(); expect(rufe.slice(7).map((x) => x[1].replace(/^.*v1\/|\?.*$/g, ''))).toEqual(['app_state_signal', 'rpc/zwilling_auftraege_lesen', 'rpc/zwilling_selbststaendigkeit_lesen'])
  })
  it('ein Fehler wird nicht behalten', async () => {
    const { sb, rufe } = neu((u, o, n) => { if (n === 1) return new Response('{}', { status: 503 }); if (n === 2) throw new TypeError('Failed to fetch'); return new Response('[1]') }); leseFensterAuf(sb)
    expect((await get(sb, 'a')).status).toBe(503); await expect(get(sb, 'a')).rejects.toThrow(/fetch/); expect((await get(sb, 'a')).status).toBe(200); await get(sb, 'a'); expect(rufe).toHaveLength(3)
  })
  it('nach der Frist, nach vergessen() und nach zu() wird neu gelesen', async () => {
    let t = 0; const { sb, rufe, echt } = neu(), f = leseFensterAuf(sb, { jetzt: () => t })
    await get(sb, 'a'); t = FENSTER_MS; await get(sb, 'a'); expect(rufe).toHaveLength(1); t++; await get(sb, 'a'); expect(rufe).toHaveLength(2); f.vergessen(); await get(sb, 'a'); expect(rufe).toHaveLength(3)
    const g = leseFensterAuf(sb); f.zu(); f.zu(); await get(sb, 'a'); expect(rufe).toHaveLength(3); g.zu(); expect(sb.rest.fetch).toBe(echt); await get(sb, 'a'); expect(rufe).toHaveLength(4)
  })
  it('ein Echtzeit-Ereignis der App vergisst alles, auch eine Lesung unterwegs; nach zu() hört niemand mehr', async () => {
    let los; const { sb, rufe } = neu((u, o, n) => (n === 2 ? new Promise((r) => { los = () => r(new Response('[1]')) }) : new Response('[' + n + ']'))), f = leseFensterAuf(sb)
    await get(sb, 'a'); frischEreignis({ key: 'state:ln' }); const alt = get(sb, 'a'); frischEreignis('rpc:'); const neuer = await (await get(sb, 'a')).json(); expect(neuer).toEqual([3]); los(); await alt
    expect(await (await get(sb, 'a')).json()).toEqual([3]); expect(rufe).toHaveLength(3); f.zu(); frischEreignis(null)
  })
  it('legt sich jemand während des Durchgangs darüber (teamBuendel), so hält das geschlossene Fenster nichts mehr zurück', async () => {
    const { sb, rufe } = neu(), f = leseFensterAuf(sb), innen = sb.rest.fetch; await get(sb, 'a'); sb.rest.fetch = (u, o) => innen(u, o); f.zu()
    await get(sb, 'a'); await get(sb, 'a'); expect(rufe).toHaveLength(3); const g = leseFensterAuf(sb); await get(sb, 'a'); await get(sb, 'a'); expect(rufe).toHaveLength(4); g.zu(); await get(sb, 'a'); expect(rufe).toHaveLength(5)
  })
  it('wer abbricht, bricht nur für sich ab', async () => {
    let los; const { sb } = neu(() => new Promise((r) => { los = () => r(new Response('[1]')) })); leseFensterAuf(sb); const ab = new AbortController()
    const a = get(sb, 'a', { signal: ab.signal }), b = get(sb, 'a'); ab.abort(); await expect(a).rejects.toThrow(); los(); expect(await (await b).json()).toEqual([1])
  })
  it('mitLeseFenster schließt auch nach einem Fehler', async () => { const { sb, echt } = neu(); await expect(mitLeseFenster(sb, async () => { expect(sb.rest.fetch).not.toBe(echt); throw new Error('x') })).rejects.toThrow('x'); expect(sb.rest.fetch).toBe(echt) })
  it('die Liste der Konten (Edge-Funktion) geht einmal hinaus ; eine Änderung an einem Konto vergisst alles', async () => {
    const { sb, rufe, echt } = neu(), F = 'https://bank.supabase.co/functions/v1/admin-accounts', konten = (b) => sb.fetch(F, { method: 'POST', body: JSON.stringify(b), headers: kopf }); sb.fetch = echt; const f = leseFensterAuf(sb)
    const [a, b] = await Promise.all([konten({ action: 'list' }), konten({ action: 'list' })]); expect([await a.json(), await b.json()]).toEqual([[1], [1]]); await get(sb, 'a'); await konten({ action: 'list' }); expect(rufe).toHaveLength(2)
    await konten({ action: 'setActive' }); await konten({ action: 'list' }); await get(sb, 'a'); expect(rufe).toHaveLength(5); f.zu(); expect(sb.fetch).toBe(echt); await konten({ action: 'list' }); expect(rufe).toHaveLength(6)
  })
  it('im Worker entscheidet der Leser des Clients: eine Lesung mit fremdem Namen wird geteilt, ein verweigertes Schreiben vergisst nichts', async () => {
    fensterNurLesend(istLesen); try {
      const { sb, rufe } = neu(); leseFensterAuf(sb); await get(sb, 'a'); await rpc(sb, 'planspiel_kom_lesen'); await rpc(sb, 'verlauf_anhaengen'); await rpc(sb, 'alle_kanal_profil_lesen_schlank'); await rpc(sb, 'alle_kanal_profil_lesen_schlank'); await get(sb, 'a')
      expect(rufe.map((x) => x[1].replace(/^.*v1\//, ''))).toEqual(['a', 'rpc/planspiel_kom_lesen', 'rpc/verlauf_anhaengen', 'rpc/alle_kanal_profil_lesen_schlank'])
    } finally { fensterNurLesend(null) }
    const { sb, rufe } = neu(); leseFensterAuf(sb); await get(sb, 'a'); await rpc(sb, 'verlauf_anhaengen'); await get(sb, 'a'); expect(rufe).toHaveLength(3)
  })
  it('ohne Client geschieht nichts', () => { const f = leseFensterAuf(null); f.vergessen(); f.zu(); expect(f.stand()).toEqual({ netz: 0, geteilt: 0 }) })
})
describe('planspielFassung · direkt · Worker: eine Frage unterwegs', () => {
  const warten = () => { const los = [], rufe = [], g = gemeinsam((u, o) => { rufe.push(u); return new Promise((ja, nein) => los.push({ ja: (t, s = 200) => ja(new Response(t, { status: s, headers: { 'content-range': '0-1/2' } })), nein })) }); return { g, los, rufe } }, takt = () => new Promise((r) => setTimeout(r, 0))
  it('zwei gleiche Fragen zur selben Zeit: eine geht hinaus, jeder hat seine Antwort ; danach wird neu gefragt', async () => {
    const { g, los, rufe } = warten(), a = g('x', { headers: kopf }), b = g('x', { headers: { ...kopf } }), c = g('x', { headers: { authorization: 'Bearer b' } }); await takt(); expect(rufe).toHaveLength(2); los[0].ja('[7]'); los[1].ja('[8]')
    expect(await (await a).json()).toEqual([7]); const zwei = await b; expect(zwei.headers.get('content-range')).toBe('0-1/2'); expect(await zwei.json()).toEqual([7]); expect(await (await c).json()).toEqual([8]); g('x', { headers: kopf }); await takt(); expect(rufe).toHaveLength(3)
  })
  it('nach einer Klingel bekommt niemand die Antwort einer Frage von vorher', async () => {
    const { g, los, rufe } = warten(), alt = g('x'); await takt(); g.vergessen(); const neuer = g('x'), mit = g('x'); await takt(); expect(rufe).toHaveLength(2); los[0].ja('[1]'); expect(await (await alt).json()).toEqual([1]); const spaet = g('x'); await takt(); expect(rufe).toHaveLength(2)
    los[1].ja('[2]'); expect(await Promise.all([neuer, mit, spaet].map(async (p) => (await p).json()))).toEqual([[2], [2], [2]])
  })
  it('ein Fehler kommt bei allen an und wird nicht behalten ; wer abbrechen kann, fragt allein', async () => {
    const { g, los, rufe } = warten(), a = g('x'), b = g('x'), s = new AbortController().signal; g('x', { signal: s }); await takt(); expect(rufe).toHaveLength(2); los[1].nein(new TypeError('Failed to fetch')); await expect(a).rejects.toThrow('Failed'); await expect(b).rejects.toThrow('Failed')
    const c = g('x'), d = g('x'); await takt(); expect(rufe).toHaveLength(3); los[2].ja('kaputt', 503); expect([(await c).status, (await d).status]).toEqual([503, 503])
  })
})
describe('planspielFassung · direkt · Ablage', () => {
  const lesend = (r) => ({ from: () => { const q = { select: () => q, like: () => q, in: () => q, then: (ja, nein) => Promise.resolve(r).then(ja, nein) }; return q } })
  it('letzte Lesung: die älteste Zeit der Teile; leer, unvollständig, verweigert und Fehler werden gesagt', async () => {
    const z = [{ teil: 'd1', inhalt: 'A', hinterlegt_am: '2026-12-23T10:00:00Z' }, { teil: 'd2', inhalt: 'B', hinterlegt_am: '2026-12-23T09:00:00Z' }]
    expect(await letzteLesung(lesend({ data: z }), 't', ['d1', 'd2'])).toEqual({ teile: { d1: 'A', d2: 'B' }, gelesen: Date.parse('2026-12-23T09:00:00Z') })
    for (const [r, g] of [[{ data: [] }, /noch keine/], [{ data: z.slice(1) }, /noch keine/], [{ error: { code: '42501' } }, /nicht sichtbar/], [{ error: { code: '500' } }, /nicht gelesen/]]) { const a = await letzteLesung(lesend(r), 't', ['d1', 'd2']); expect(a.teile).toBe(null); expect(a.grund).toMatch(g) }
    expect((await letzteLesung({ from() { throw new Error('x') } }, 't')).grund).toBe('nicht gelesen')
  })
  it('nur ein vollständiger Lauf, nicht zu oft, und ein Fehlschlag sperrt den nächsten nicht', async () => {
    let r = { data: { ok: true } }; const rufe = [], ab = ablageNeu({ rpc: async (n, p) => { rufe.push([n, p]); return r } }, 't'), g = 1e12, teile = { d1: 'A' }
    expect(await ab({ gelesen: g, teile, bericht: [{ zustand: 'fertig' }, { zustand: 'fehler' }] })).toEqual({ ok: false, grund: 'unvollstaendig' }); expect(rufe).toHaveLength(0)
    r = { error: { code: '42P01' } }; expect((await ab({ gelesen: g, teile })).grund).toBe('42P01'); r = { data: { ok: true } }; expect((await ab({ gelesen: g, teile })).ok).toBe(true)
    expect((await ab({ gelesen: g + ABLAGE_ABSTAND_MS - 1, teile })).grund).toBe('zu_frisch'); expect((await ab({ gelesen: g + ABLAGE_ABSTAND_MS, teile })).ok).toBe(true)
    expect(rufe[0]).toEqual(['planspiel_fassung_ablegen', { p_fassung: 't', p_gelesen: new Date(g).toISOString(), p_teile: teile }]); expect(rufe).toHaveLength(3)
  })
})
