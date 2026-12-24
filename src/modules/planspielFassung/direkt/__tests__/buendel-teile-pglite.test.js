// SRV2-SCHNELL (24.12.2026) — planspiel_buendel_teile_1224_lesen (20261223667000) : aus den Stücken entsteht genau die Antwort des alten Pakets, für jedes Profil. PGlite, alle Migrationen, erfundene Welt.
import fs from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, als, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
import { ausTeilen } from '../arbeiter/buendel.js'
import { TOR } from '../arbeiter/vorratTor.js'

const DATEI = '20261223667000_planspiel_buendel_teile_1224', lies = (p) => fs.readFileSync(p, 'utf8'), F = ['zwilling_katalog_lesen', 'zwilling_soll_lesen', 'zwilling_autonomie_lesen', 'app_state_schreiben']
let W
const ruf = async (k, name, l) => (await als(W, k, () => W.query(`select public.${name}($1::jsonb) d`, [JSON.stringify(l)]))).rows[0].d
const alt = (k) => ruf(k, 'planspiel_buendel_lesen_1223', F.map((f) => ({ f }))), neu = (k, h) => ruf(k, 'planspiel_buendel_teile_1224_lesen', F.map((f, i) => (h && h[i] ? { f, h: h[i] } : { f })))
/** « gelesen um » ist beim zweiten Fragen eine andere Uhrzeit. */
const ruhig = (x) => JSON.parse(JSON.stringify(x).replace(/"gelesen_am":"[^"]*"/g, '"gelesen_am":"ZEIT"'))
const LEER = [[], null, [], null]
beforeAll(async () => {
  W = await weltAufbauen(); const an = Object.fromEntries([...new Set(Object.values(TOR).flat())].map((k) => [k, 'an']))
  await W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(an)])
}, 900000)
afterAll(async () => { if (W) await W.close() })

describe('Katalog und Autonomie in Stücken', () => {
  it('jedes Profil : dieselbe Antwort, dasselbe Nein ; mit den Fingerabdrücken reist fast nichts', async () => {
    let voll = 0
    for (const k of Object.keys(KONTEN)) {
      const a = await alt(k), n = await neu(k, LEER), wieder = []; expect(n, k).toHaveLength(4); expect(ruhig(await neu(k, null)), k).toEqual(ruhig(a)); const h = []
      for (const [i, x] of a.entries()) {
        if (!x.ok || !LEER[i] || !x.d || typeof x.d !== 'object') { expect(ruhig(n[i]), `${k} ${F[i]}`).toEqual(ruhig(x)); h[i] = LEER[i]; continue }
        const g = ausTeilen(n[i].t); expect(JSON.parse(g.text), `${k} ${F[i]}`).toEqual(x.d); wieder[i] = g.neu; h[i] = [...g.neu.keys()]; voll++
      }
      const z = await neu(k, h); for (const i of [0, 2]) if (wieder[i] && wieder[i].size) { expect(z[i].t.filter((t) => t.n != null && t.w !== undefined), `${k} ${F[i]}`).toHaveLength(0); expect(JSON.parse(ausTeilen(z[i].t, wieder[i]).text)).toEqual(a[i].d) }
      if (k === 'chefin') expect(JSON.stringify(z).length).toBeLessThan(JSON.stringify(a).length / 50)
    }
    expect(voll).toBeGreaterThan(4)
  }, 600000)
  it('eine Zeile ändert sich : nur ihre Stücke reisen, und die Antwort ist die neue', async () => {
    const g = (await neu('chefin', LEER)).map((x) => (x.t ? ausTeilen(x.t).neu : new Map())); await W.exec("update public.zwilling_katalog set eintrag = eintrag || ' (neu)' where id = (select id from public.zwilling_katalog order by id limit 1)")
    const z = await neu('chefin', g.map((m, i) => (LEER[i] ? [...m.keys()] : null))), a = await alt('chefin')
    for (const i of [0, 2]) { expect(z[i].t.filter((t) => t.n != null && t.w !== undefined)).toHaveLength(1); expect(JSON.parse(ausTeilen(z[i].t, g[i]).text)).toEqual(a[i].d) }
  }, 120000)
  it('keine Liste, zu viele : 22023 ; anon kommt nicht herein ; noch einmal gesetzt ; die Inverse nimmt nur sie weg', async () => {
    for (const l of [{}, Array.from({ length: 21 }, () => ({ f: 'x' }))]) await expect(ruf('chefin', 'planspiel_buendel_teile_1224_lesen', l)).rejects.toMatchObject({ code: '22023' })
    const r = (await W.query("select has_function_privilege('anon', p.oid, 'execute') a, has_function_privilege('authenticated', p.oid, 'execute') b, prosecdef c from pg_proc p where proname = 'planspiel_buendel_teile_1224_lesen'")).rows; expect(r).toEqual([{ a: false, b: true, c: false }])
    await W.exec(lies(`supabase/migrations/${DATEI}.sql`)); await W.exec(lies(`supabase/rollback/${DATEI}_inverse.sql`)); expect((await W.query("select proname from pg_proc where proname like 'planspiel_buendel%'")).rows).toEqual([{ proname: 'planspiel_buendel_lesen_1223' }]); await W.exec(lies(`supabase/migrations/${DATEI}.sql`))
  }, 120000)
})
