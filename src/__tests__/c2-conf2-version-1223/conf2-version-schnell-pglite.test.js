// C2-VITESSE-SERVEUR (23.12.2026) — 20261223654000 : v2_conf2_version_geprueft findet überholte Antworten schneller, mit derselben Antwort.
//  Ausgeloste Zusagen gegen den alten Körper (aus der Inverse, im Schema alt). Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen } from '../m2-s-droits/_welt.js'
const DAT = '20261223654000_conf2_version_schnell_1223', M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
let W, s = 7; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)]
const q = async (sql, p) => (await W.query(sql, p)).rows, J = JSON.stringify
const md = async () => J(await q("select md5(prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname = 'v2_conf2_version_geprueft' and pronamespace = 'public'::regnamespace"))
const TAGS = ['02.11-08.11.26', '09.11-15.11.26', '09.11-15.11.26_b', '16.11-22.11.26'], FKT = ['Sicherungsposten', 'sicherungsposten ', 'Sipo  Bahn', 'sipo bahn', 'Bahnerder', '', null], TREFF = ['Bahnhof Nord', ' bahnhof  nord', 'Lager', '', null]
const SCHL = () => { const g = `b${n(4)}:t${n(8)}:p${n(4)}`; return z() < 0.85 ? g : aus([g + ':x', g + ':', 'b0' + g.slice(1), g.slice(0, 5), 'b:t:p', '', '::', g.toUpperCase(), 'x' + g, 'b1:t1']) }
const snap = () => { const o = {}; if (z() < 0.8) o.f = aus([...FKT, 5, { a: 1 }]); if (z() < 0.7) o.t = aus([...TREFF, 7]); if (z() < 0.2) o.z = 1; return o }
const antwort = () => (z() < 0.9 ? { st: aus(['bestaetigt', 'bestaetigt', 'abgelehnt', 'pendeln', 'offen', null]), snap: z() < 0.9 ? snap() : aus([null, 'x', [], 3]), am: n(1e6) } : aus([null, 'ja', 3, [1], {}]))
const conf2 = () => { const c = {}; for (let i = n(9); i >= 0; i--) { const e = { gesamt: n(9) }; if (z() < 0.92) { e.schichten = {}; for (let k = n(9); k >= 0; k--) e.schichten[SCHL()] = antwort() } else e.schichten = aus([null, [], 'x', 4]); c[(z() < 0.9 ? aus(TAGS) + '_' : aus(TAGS)) + aus(['erika muster', 'max probe', 'x_y', ''])] = z() < 0.95 ? e : aus([null, 'x', 3, [1]]) } return c }
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec('create schema alt'); await W.exec(I.match(/execute \$c2alt\$([\s\S]*?)\$c2alt\$;/)[1].replace('FUNCTION public.', 'FUNCTION alt.'))
  await W.exec('set session_replication_role = replica')
  for (const [i, t] of TAGS.entries()) {
    const w = (await q('insert into public.plan_wochen (tag, monday, deleted_at) values ($1, $2, $3) returning id', [t, '2026-11-02', i === 3 ? '2026-11-01' : null]))[0].id
    for (let b = 0; b < 3; b++) {
      const bl = (await q('insert into public.plan_bloecke (woche_id, block_index) values ($1, $2) returning id', [w, b]))[0].id
      for (let d = 0; d < 7; d++) { const sch = (await q('insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, treffpunkt) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6) returning id', ['2026-11-02', w, bl, b, d === 6 && b === 1 ? null : d, aus(TREFF)]))[0].id
        for (let p = 0; p < 1 + n(3); p++) await W.query('insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion) values ($1, $2, $3)', [sch, p, aus(FKT)]) }
    }
  }
}, 900000)
afterAll(async () => { if (W) await W.close() })
const beide = async (c) => (await q('select alt.v2_conf2_version_geprueft($1::jsonb)::text a, public.v2_conf2_version_geprueft($1::jsonb)::text b', [c === null ? null : J(c)]))[0]
describe('20261223654000 : dieselbe Antwort, schneller', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt den Körper zurück, Rechte unverändert', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); await W.exec(I); const alt = await md(); expect(alt).not.toBe(neu); expect(alt).toContain('a97eadb09b1ab7db66bf789b6f819472'); expect(alt.replace(/"m":"\w+"/, '')).toBe(neu.replace(/"m":"\w+"/, '')); await W.exec(I); expect(await md()).toBe(alt); await W.exec(M); expect(await md()).toBe(neu)
  })
  it('1200 ausgeloste Zusagen : überholte weg, alle anderen unberührt, genau wie vorher', async () => {
    let weg = 0, gleich = 0
    for (let i = 0; i < 1200; i++) { const c = conf2(), { a, b } = await beide(c); expect(b, J(c)).toBe(a); if (b === (await q('select $1::jsonb::text t', [J(c)]))[0].t) gleich++; else weg++ }
    expect(weg).toBeGreaterThan(300); expect(gleich).toBeGreaterThan(50)
  }, 600000)
  it('Randfälle : nichts, kein Objekt, leer', async () => { for (const c of [null, {}, [], 'x', 3, { a: null }]) { const { a, b } = await beide(c); expect(b).toBe(a) } })
})
