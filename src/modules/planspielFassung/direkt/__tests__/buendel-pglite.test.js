// K7 (23.12.2026) — planspiel_buendel_lesen_1223 (20261222180710) rend, pour chaque lecture, exactement ce qu'elle rend seule, avec les droits de l'appelant. PGlite, toutes les migrations, base inventée.
import fs from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, als } from '../../../../__tests__/m2-s-droits/_welt.js'
import { RUFE } from '../arbeiter/vorrat.gen.js'
import { BUENDEL } from '../arbeiter/buendel.js'
import { einsetzen } from '../arbeiter/vorratDatum.js'
import { TOR } from '../arbeiter/vorratTor.js'

const sql = fs.readFileSync('supabase/migrations/20261222180710_planspiel_buendel_lesen_1223.sql', 'utf8'), fragen = []
for (const [, p, b] of RUFE) {
  const f = p.slice(p.lastIndexOf('/') + 1); if (!BUENDEL.has(f)) continue
  const a = JSON.parse(einsetzen(b, '2026-12-23', 'chefin') || '{}'); if (!fragen.some((x) => x.f === f && JSON.stringify(x.a) === JSON.stringify(a))) fragen.push({ f, a })
}
let W
const allein = async (rolle, { f, a }) => {
  const n = Object.keys(a), r = `public.${f}(${n.map((k, i) => `${k} => $${i + 1}`).join(', ')})`, satz = (await W.query("select proretset s from pg_proc where pronamespace = 'public'::regnamespace and proname = $1 limit 1", [f])).rows[0].s
  try { const x = await als(W, rolle, () => W.query(satz ? `select coalesce(json_agg(t), '[]'::json) d from ${r} t` : `select to_json(${r}) d`, n.map((k) => a[k]))); return { ok: true, d: x.rows[0].d } } catch (e) { return { ok: false, code: String(e.code) } }
}
const buendel = async (rolle, l) => (await als(W, rolle, () => W.query('select public.planspiel_buendel_lesen_1223($1::jsonb) d', [JSON.stringify(l)]))).rows[0].d
/** Eine Uhrzeit „jetzt“ in einer Antwort ist beim zweiten Fragen eine andere. */
const ruhig = (x) => JSON.parse(JSON.stringify(x).replace(/"\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d[^"]*"/g, '"ZEIT"'))
beforeAll(async () => {
  W = await weltAufbauen(); const an = Object.fromEntries([...new Set(Object.values(TOR).flat())].map((k) => [k, 'an']))
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(an)])
}, 900000)
afterAll(async () => { if (W) await W.close() })

describe('die kleinen Lesungen des Leitwerks in einer Anfrage', () => {
  it('die Liste der App und die des Servers sind dieselbe', () => {
    expect([...sql.matchAll(/if f = '(\w+)'/g)].map((m) => m[1]).sort()).toEqual([...BUENDEL].sort()); expect(new Set(fragen.map((x) => x.f)).size).toBe(BUENDEL.size)
  })
  for (const rolle of ['chefin', 'qm', 'einsatzleiter', 'ma', 'ohne']) it(`${rolle}: jede Antwort ist die, die sie allein gibt, auch ein Nein`, async () => {
    for (let i = 0; i < fragen.length; i += 12) {
      const l = fragen.slice(i, i + 12), b = await buendel(rolle, l); expect(b).toHaveLength(l.length)
      for (let k = 0; k < l.length; k++) { const s = await allein(rolle, l[k]), n = `${rolle} ${l[k].f}`; expect(b[k].ok, n).toBe(s.ok); if (s.ok) expect(ruhig(b[k].d ?? null), n).toEqual(ruhig(s.d ?? null)); else expect(b[k].code, n).toBe(s.code) }
    }
  }, 300000)
  it('ein fremder Name, ein fremdes oder fehlendes Wort: nur dieser Ruf ist gefallen ; keine Liste oder zu viele: 22023', async () => {
    const b = await buendel('chefin', [{ f: 'app_state_schreiben' }, { f: 'zwilling_soll_lesen', a: { x: 1 } }, { f: 'netz_messung', a: {} }, { f: 'v2_sichtbare_baustellen_1220', a: {} }])
    expect(b.map((x) => x.ok)).toEqual([false, false, false, true]); expect(b.slice(0, 3).map((x) => x.code)).toEqual(['42883', '42883', '42883'])
    for (const l of [{}, Array.from({ length: 21 }, () => ({ f: 'x' }))]) await expect(buendel('chefin', l)).rejects.toMatchObject({ code: '22023' })
  })
  it('ohne Anmeldung kein Zugang ; die Inverse nimmt sie weg', async () => {
    const r = (await W.query("select has_function_privilege('anon', 'public.planspiel_buendel_lesen_1223(jsonb)', 'execute') a, has_function_privilege('authenticated', 'public.planspiel_buendel_lesen_1223(jsonb)', 'execute') b")).rows[0]; expect(r).toEqual({ a: false, b: true })
    await W.exec(fs.readFileSync('supabase/rollback/20261222180710_planspiel_buendel_lesen_1223_inverse.sql', 'utf8')); expect((await W.query("select 1 from pg_proc where proname = 'planspiel_buendel_lesen_1223'")).rows).toHaveLength(0); await W.exec(sql)
  })
})
