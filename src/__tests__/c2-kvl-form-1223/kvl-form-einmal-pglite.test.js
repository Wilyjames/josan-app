// C2-VITESSE-SERVEUR (23.12.2026) — 20261223656000 : kvl_form und kvl_zusammensetzen rechnen einmal, mit derselben Antwort.
//  Ausgeloste Dokumente über jede echte Beschreibung (kv_zeilen_domaenen) gegen die alten Körper (aus der Inverse, im Schema alt). Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen } from '../m2-s-droits/_welt.js'
const DAT = '20261223656000_kvl_form_einmal_1223', M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
let W, DOM, s = 11; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)]
const q = async (sql, p) => (await W.query(sql, p)).rows, J = JSON.stringify
const md = async () => J(await q("select proname, md5(prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname in ('kvl_form', 'kvl_zusammensetzen') and pronamespace = 'public'::regnamespace order by 1"))
const ohneM = (x) => x.replace(/"m":"\w+"/g, '')
const wert = () => aus([1, 'x', null, true, { a: n(3) }, [n(3)], {}, 'Ä b'])
const eintrag = (sp) => { const o = { v: n(5) }; for (const f of [].concat(typeof sp.id === 'string' ? sp.id : 'id', Array.isArray(sp.id) ? sp.id.flat().filter((x) => typeof x === 'string') : [])) if (z() < 0.93) o[f] = aus(['a', 'b', 'c', 'd', 'e|f', n(4)]); if (z() < 0.3) o.w = wert(); return o }
const teilWert = (sp) => { if (z() < 0.06) return wert(); if (sp.form === 'liste') return Array.from({ length: n(6) }, () => (z() < 0.95 ? eintrag(sp) : wert())); if (sp.form === 'wert') return wert(); const o = {}; for (let i = n(4); i > 0; i--) o[aus(['k1', 'k2', 'k|3', ''])] = z() < 0.5 ? { x: n(3), y: wert() } : sp.form === 'objektliste' ? [n(3), 'q'] : wert(); return o }
const doku = (spec) => { if (z() < 0.03) return wert(); if (spec.length === 1 && !(spec[0].pfad || []).length) return teilWert(spec[0]); const o = {}; for (const sp of spec) if (z() < 0.7) o[(sp.pfad || [])[0] || 'x'] = teilWert(sp); if (z() < 0.4) o.fremd = wert(); return o }
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec('create schema alt')
  for (const m of I.matchAll(/execute \$c2alt\$([\s\S]*?)\$c2alt\$;/g)) await W.exec(m[1].replace('FUNCTION public.', 'FUNCTION alt.').replaceAll('public.kvl_zusammensetzen(', 'alt.kvl_zusammensetzen('))
  DOM = await q('select domaene, spec from public.kv_zeilen_domaenen where jsonb_typeof(spec) = \'array\' order by 1')
}, 900000)
afterAll(async () => { if (W) await W.close() })
describe('20261223656000 : dieselbe Antwort, einmal gerechnet', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt beide Körper zurück, Rechte unverändert', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); await W.exec(I); const alt = await md(); for (const m of ['fddf2e4c7be48ef2805df3b2b4d40029', '6af062d3a86bf4887f743cbf29ce5f76']) expect(alt).toContain(m); expect(ohneM(alt)).toBe(ohneM(neu)); await W.exec(I); expect(await md()).toBe(alt); await W.exec(M); expect(await md()).toBe(neu)
  })
  it('jede Beschreibung, ausgeloste Dokumente : gleiche Form, gleiche Zusammensetzung', async () => {
    const arten = { o: 0, r: 0, w: 0 }; expect(DOM.length).toBeGreaterThan(10)
    for (const d of DOM) for (let i = 0; i < 40; i++) {
      const j = J(doku(d.spec)), r = (await q(`with e as (select coalesce((select jsonb_agg(jsonb_build_object('t', t.teil, 'i', t.eintrag_id, 'd', t.daten)) from public.kv_zeilen_eintraege($1, $2::jsonb) t), '[]'::jsonb) z)
        select a::text a, b::text b, alt.kvl_zusammensetzen($2::jsonb, z, true, a)::text za, public.kvl_zusammensetzen($2::jsonb, z, true, a)::text zb, alt.kvl_zusammensetzen($2::jsonb, z, true, null)::text na, public.kvl_zusammensetzen($2::jsonb, z, true, null)::text nb, ($1::jsonb)::text j
          from (select z, alt.kvl_form($2::jsonb, $1::jsonb, z) a, public.kvl_form($2::jsonb, $1::jsonb, z) b from e offset 0) x`, [j, J(d.spec)]))[0]
      const wo = `${d.domaene} ${j}`; expect(r.b, wo).toBe(r.a); expect(r.zb, wo).toBe(r.za); expect(r.nb, wo).toBe(r.na); expect(r.zb, wo).toBe(r.j)   // und die Zusammensetzung ist das Dokument
      const f = JSON.parse(r.b); arten['w' in f ? 'w' : 'r' in f ? 'r' : 'o']++
    }
    for (const k of Object.keys(arten)) expect(arten[k], k).toBeGreaterThan(20)
  }, 600000)
  it('die Zusammensetzung wird je Schreibvorgang einmal gerechnet', async () => {
    const d = DOM.reduce((a, b) => (b.spec.length > a.spec.length ? b : a)), o = {}; for (const sp of d.spec) o[(sp.pfad || [])[0] || 'x'] = sp.form === 'liste' ? [{ id: 'a' }] : {}
    const zahl = async (sch) => { await W.exec("begin; set local track_functions = 'all'"); const c = async () => Number((await q("select coalesce(sum(calls), 0) c from pg_stat_xact_user_functions where funcname = 'kvl_teil'"))[0].c), a = await c(); await q(`select ${sch}.kvl_form($1::jsonb, $2::jsonb, '[]'::jsonb)`, [J(d.spec), J(o)]); const b = await c(); await W.exec('rollback'); return b - a }
    expect(await zahl('public')).toBe(d.spec.length); expect(await zahl('alt')).toBeGreaterThan(d.spec.length * 3)
  })
})
