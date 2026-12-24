// Z1 · 24.12.2026 (audit du serveur, V5) — ce que la page a lu, prêté au fil de calcul : mêmes réponses, et le serveur n'envoie que ce qui a changé. DONNÉES INVENTÉES.
import { describe, it, expect } from 'vitest'
import { vorratNeu, LEIH_AB } from '../../direkt/arbeiter/vorrat.js'
import { leihenBauen, seitLesen, seitNeu, seitText } from '../../../../lib/nurNeues1224.js'

const B = 'https://x.example/rest/v1/', lang = (x) => JSON.stringify({ x, t: 'z'.repeat(3000) })
const SCHWIERIG = 'plan:week:21.12-27.12.26,"x"'
const DB = () => ({ 'state:a': { value: lang(1), version: 3, updated_at: 'T3' }, [SCHWIERIG]: { value: lang(2), version: 5, updated_at: 'T5' }, 'state:c': { value: lang(3), version: 7, updated_at: 'T7' }, 'state:klein': { value: '1', version: 1, updated_at: 'T1' }, 'state:t': { value: lang(4), version: 2, updated_at: 'T2' } })
/** app_state et les deux portes des tables, comme PostgREST ; compte les caractères de valeur envoyés. */
function server(db = DB()) {
  const W = { db, gesendet: 0, rufe: [] }
  W.hole = async (u, o = {}) => {
    const url = new URL(u); W.rufe.push(decodeURIComponent(url.pathname + url.search)); await new Promise((r) => setTimeout(r, 1)); let l
    if (url.pathname.endsWith('/app_state')) {
      const q = Object.fromEntries(url.searchParams), keys = q.key.startsWith('eq.') ? [q.key.slice(3)] : [...q.key.slice(4, -1).matchAll(/"((?:[^"\\]|\\.)*)"|([^,]+)/g)].map((m) => (m[1] != null ? m[1].replace(/\\(.)/g, '$1') : m[2])), seit = q.or ? seitLesen(q.or) : null
      if (q.or && !seit) throw new Error('or: ' + q.or)
      l = keys.filter((k) => W.db[k] && (!q.version || W.db[k].version !== +q.version.slice(4)) && (!seit || seitNeu(W.db[k], seit.get(k)))).map((k) => Object.fromEntries(q.select.split(',').map((s) => [s, s === 'key' ? k : W.db[k][s]])))
    } else {
      const b = JSON.parse(o.body); l = b.p_keys.map((k, i) => { const z = W.db[k]; if (!z) return { key: k, value: null, version: null, da: false, quelle: 'blob', abweichung: null }; return b.p_versionen && b.p_versionen[i] === z.version ? { key: k, value: null, version: z.version, da: true, quelle: 'unveraendert', abweichung: null } : { key: k, value: z.value, version: z.version, da: true, quelle: 'tabellen', abweichung: null } })
    }
    for (const z of l) W.gesendet += (z.value || '').length
    return new Response(JSON.stringify(l), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  return W
}
const inListe = (l) => `(${l.map((k) => `"${k.replace(/(["\\])/g, '\\$1')}"`).join(',')})`
const alle = ['state:a', SCHWIERIG, 'state:c', 'state:klein', 'state:fehlt']
const mitSeit = (db) => `app_state?select=key,value,version,updated_at&key=in.${encodeURIComponent(inListe(alle.slice(0, 3)))}&or=(${encodeURIComponent(seitText(alle.slice(0, 3).map((k, i) => [k, { version: db[k].version - (i === 1 ? 1 : 0), am: db[k].updated_at }])))})`
const fragen = (db) => [[`app_state?select=key,value,version,updated_at&key=in.${encodeURIComponent(inListe(alle))}`], ['app_state?select=value,version,updated_at&key=eq.state:a'], ['app_state?select=value,version,updated_at&key=eq.state:c&version=neq.7'], ['app_state?select=version&key=eq.state:c&value=not.is.null'], [mitSeit(db)],
  ['rpc/kv_tabellen_lesen', { method: 'POST', body: '{"p_keys":["state:t","state:fehlt"]}' }], ['rpc/kv_tabellen_lesen_versioniert', { method: 'POST', body: '{"p_keys":["state:t"],"p_versionen":[2]}' }]]
const lies = async (f, [u, o]) => { const r = await f(B + u, o); return (await r.json()).sort((a, b) => String(a.key).localeCompare(String(b.key))) }
const alsLeihe = (db) => ({ zeilen: Object.entries(db).filter(([k]) => k !== 'state:t').map(([k, z]) => [k, { value: z.value, version: z.version, am: z.updated_at }]), kv: [['state:t', { value: db['state:t'].value, version: 2 }]] })

describe('ce que la page a lu, prêté au fil de calcul', () => {
  it('la même réponse que le serveur, prêt ou pas, avant et après un changement ; et presque rien ne repasse sur la ligne', async () => {
    const vorher = DB()
    for (const aendern of [() => {}, (d) => { d['state:a'] = { value: lang('neu'), version: 4, updated_at: 'T4' } }, (d) => { d['state:c'] = { ...d['state:c'], value: lang('ohne Version'), updated_at: 'T8' } }, (d) => { d['state:t'] = { value: lang('t'), version: 3, updated_at: 'T9' } }]) {
      const db = DB(); aendern(db); const roh = server(db), soll = []; for (const f of fragen(vorher)) soll.push(await lies(roh.hole, f))
      for (const zugleich of [true, false]) {
        const W = server(db), V = vorratNeu({ hole: W.hole }); V.leihen(alsLeihe(vorher)); V.beginn()
        const ist = []; if (zugleich) await Promise.all(fragen(vorher).map(async (f, i) => { ist[i] = await lies(V.fetch, f) })); else for (const [i, f] of fragen(vorher).entries()) ist[i] = await lies(V.fetch, f)
        expect(ist).toEqual(soll)
        expect(W.gesendet).toBeLessThan(aendern.length ? 3 * 3100 : 100)
      }
    }
  })
  it('der nächste Durchgang fragt nach, statt zu glauben ; ohne Leihe merkt er sich selbst, was er las', async () => {
    const W = server(), V = vorratNeu({ hole: W.hole }), f = fragen(W.db)[0]; V.beginn(); const eins = await lies(V.fetch, f); const n = W.gesendet; expect(n).toBeGreaterThan(9000)
    V.beginn(); expect(await lies(V.fetch, f)).toEqual(eins); expect(W.gesendet - n).toBeLessThan(100); expect(W.rufe.length).toBeGreaterThan(1)
    W.db['state:a'] = { value: lang('x'), version: 9, updated_at: 'T99' }; V.beginn(); expect((await lies(V.fetch, f)).find((z) => z.key === 'state:a').version).toBe(9); expect(W.gesendet - n).toBeLessThan(3200)
    expect(LEIH_AB).toBe(4096)
  })
  it('jamais pour un autre compte, jamais un fichier, jamais ce qui n’a pas d’heure', () => {
    let konto = 'k1'; const mk = () => { const p = new Map(), tuer = new Map(), z = new Map(), sp = {}; const h = { konto: () => konto, puffer: () => p, tuerGelesen: () => [...tuer], tuerNehmen: (l) => { for (const [k, e] of l) tuer.set(k, e) }, versionDa: () => {} }; return { p, tuer, z, sp, ...leihenBauen(sp, h) } }
    const S = mk(), A = mk(); S.p.set('state:a', { value: 'v', version: 1, am: 'T' }); S.p.set('state:b', { value: 'v', version: 1, am: null }); S.p.set('foto:1', { value: 'v', version: 1, am: 'T' }); S.tuer.set('state:t', { value: 'w', version: 2 }); S.tuer.set('file:9', { value: 'w', version: 2 }); S.sp.zeilenGelesen = () => [['state:s', { stand: 's', wert: 'x' }], ['chat:konv:1', { stand: 's', wert: 'x' }]]
    const l = S.gelesenLeihen(); expect(l).toEqual({ konto: 'k1', zeilen: [['state:a', { value: 'v', version: 1, am: 'T' }]], kv: [['state:t', { value: 'w', version: 2 }]], stand: [['state:s', { stand: 's', wert: 'x' }]] })
    konto = 'k2'; expect(A.gelesenNehmen(l)).toBe(false); expect(A.p.size + A.tuer.size).toBe(0); konto = null; expect(S.gelesenLeihen()).toBe(null); expect(A.gelesenNehmen(l)).toBe(false); expect(A.gelesenNehmen(null)).toBe(false)
    // les lignes peuvent arriver avant leur module : elles attendent
    konto = 'k1'; expect(A.gelesenNehmen(l)).toBe(true); expect([...A.p.keys()]).toEqual(['state:a']); expect([...A.tuer.keys()]).toEqual(['state:t']); let da = null; A.sp.zeilenNehmen = (x) => { da = x }; A.leiheNachholen(); expect(da).toEqual(l.stand); da = null; A.leiheNachholen(); expect(da).toBe(null)
  })
})
