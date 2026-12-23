// C2-VITESSE-SERVEUR (23.12.2026) — 20261223657000 : dokumente_ma_kaesten liest den Zellen-Index statt aller Wochen, mit derselben Antwort.
//  Ausgeloste Pläne gegen den alten Körper (aus der Inverse, im Schema alt), Index aktuell, veraltet oder leer. Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen, KONTEN } from '../m2-s-droits/_welt.js'
const DAT = '20261223657000_dokumente_kaesten_index_1223', M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
let W, s = 3; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)]
const q = async (sql, p) => (await W.query(sql, p)).rows, J = JSON.stringify
const md = async () => J(await q("select md5(prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname = 'dokumente_ma_kaesten' and pronamespace = 'public'::regnamespace"))
const NAMEN = ['Mira Probe', 'mira  PROBE', ' Mira Probe ', 'Enno Muster', 'Mira Probe-Test', ''], IDS = ['mira-probe', ' mira-probe ', 'enno-muster', '', null, 'mira-probe2']
const MONTAGE = ['2026-11-01T23:00:00.000Z', '2026-11-09', '9.11.2026', '', null, 5, 'x "monday" y']
const zelle = () => (z() < 0.1 ? aus([null, 'x', [], {}]) : ['Sipo', aus(NAMEN), aus(['', '', null, ...NAMEN]), '', aus(IDS), aus(IDS), aus([null, 'SAKRA'])])
const block = () => (z() < 0.08 ? aus([null, 'x', { p: 'y' }]) : { a: 'Gleis "monday": 3 [x]', p: Array.from({ length: 1 + n(3) }, () => (z() < 0.05 ? null : Array.from({ length: 7 }, zelle))) })
const woche = (tag) => { if (z() < 0.06) return aus([null, [], 'x', 4, {}]); const bl = z() < 0.95 ? Array.from({ length: n(4) }, block) : aus([null, 'x', {}]), m = aus(MONTAGE), art = n(6); if (art === 0) return { tag, blocks: bl, monday: m }; if (art === 1) return { tag, kopf: { monday: '2020-01-06' }, monday: m, blocks: bl }; if (art === 2) return { tag, blocks: bl, innen: { monday: '2020-01-06' } }; if (art === 3) return { monday: m, tag, blocks: bl, innen: { monday: '2020-01-06' } }; return { tag, monday: m, blocks: bl } }
const doppelt = (t) => (z() < 0.1 && t.startsWith('{"') ? t.slice(0, -1) + ',"monday":"2025-02-03"}' : t)   // zweimal derselbe Schlüssel : der letzte gilt, wie in jsonb
const TAGS = Array.from({ length: 8 }, (_, i) => `KW${i}`)
const schreibe = (key, v) => W.query('insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1', [key, v])
const lies = async (sch, demo) => (await q(`select * from ${sch}.dokumente_ma_kaesten($1)`, [demo])).map((r) => J([r.tag, r.montag && new Date(r.montag).toISOString().slice(0, 10), r.bi])).sort()
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec('create schema alt'); await W.exec(I.match(/\$c2alt\$([\s\S]*?)\$c2alt\$/)[1].replace('FUNCTION public.', 'FUNCTION alt.'))
  await W.exec("insert into public.app_config (key, value) values ('read_from', '{\"ma_wochen_index\":\"an\"}') on conflict (key) do update set value = public.app_config.value || excluded.value")
  await W.exec('set session_replication_role = replica; alter table public.app_state enable always trigger trg_98_ma_zellen; alter table public.app_state enable always trigger trg_98_ma_zellen_weg')
  await W.query("select set_config('request.jwt.claims', $1, false)", [J({ sub: KONTEN.ma.sub, role: 'authenticated' })])
}, 900000)
afterAll(async () => { if (W) await W.close() })
describe('20261223657000 : dieselben Kästen, ohne den Plan neu zu lesen', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt den Körper zurück, Rechte unverändert', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); await W.exec(I); const alt = await md(); expect(alt).toContain('573e379e772bf1295cfd99bf78f0c493'); expect(alt.replace(/"m":"\w+"/, '')).toBe(neu.replace(/"m":"\w+"/, '')); await W.exec(M); expect(await md()).toBe(neu)
  })
  it('ausgeloste Pläne, jede Lage des Index, mit Kennung, mit Name, mit beidem, mit nichts', async () => {
    let voll = 0, mitIndex = 0, ohneIndex = 0, montage = 0
    for (let i = 0; i < 260; i++) {
      for (let k = 0; k < 3; k++) { const t = aus(TAGS); await schreibe(aus(['plan:week:', 'plan:week:', 'demo:plan:week:']) + t, z() < 0.03 ? null : doppelt(J(woche(t)))) }
      const l = n(8); if (l === 0) await W.query('delete from public.app_state_ma_zellen_stand where key = $1', ['plan:week:' + aus(TAGS)])
      else if (l === 1) await W.query('update public.app_state_ma_zellen_stand set version = version - 1 where key = $1', ['plan:week:' + aus(TAGS)])
      else if (l === 2) await W.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ ma_wochen_index: aus(['an', 'an', 'aus']) })])
      const mid = aus(['mira-probe', null, 'enno-muster', 'fremd']); await W.query('update public.profiles set mitarbeiter_id = $1, email = $2 where id = $3', [mid, aus(['mira@example.invalid', 'keine@example.invalid']), KONTEN.ma.sub])
      await schreibe('app:stammdaten', J({ mitarbeiter: z() < 0.8 ? [{ id: 'mira-probe', name: 'Mira  Probe', email: 'mira@example.invalid' }, { id: 'enno-muster', name: z() < 0.5 ? 'Enno Muster' : '' }] : [] }))
      for (const demo of [false, true, null]) { const a = await lies('alt', demo), b = await lies('public', demo); expect(b, `Lauf ${i} ${demo}`).toEqual(a); if (a.length) voll++; montage += a.filter((x) => !x.includes(',null,')).length }
      const c = (await q("select count(*) filter (where s.key is not null)::int m, count(*) filter (where s.key is null)::int o from public.app_state a left join public.app_state_ma_zellen_stand s on s.key = a.key and s.version = a.version where a.key like '%plan:week:%' and a.value is not null"))[0]; mitIndex += c.m; ohneIndex += c.o
    }
    expect(voll).toBeGreaterThan(200); expect(mitIndex).toBeGreaterThan(300); expect(ohneIndex).toBeGreaterThan(100); expect(montage).toBeGreaterThan(200)
  }, 600000)
  it('mit aktuellem Index wird keine Woche in Zellen zerlegt ; ein anderer Nutzer kommt nicht heran', async () => {
    await W.exec("update public.app_config set value = value || '{\"ma_wochen_index\":\"an\"}' where key = 'read_from'; select public.app_state_ma_zellen_nachfuellen()")
    const zahl = async (sch) => { await W.exec("begin; set local track_functions = 'all'"); const c = async () => Number((await q("select coalesce(sum(calls), 0) c from pg_stat_xact_user_functions where funcname = 'app_state_ma_woche_zellen'"))[0].c); const a = await c(); await lies(sch, false); const b = await c(); await W.exec('rollback'); return b - a }
    expect(await zahl('public')).toBe(0)
    expect(await q("select has_function_privilege(r, 'public.dokumente_ma_kaesten(boolean)', 'execute') f from unnest(array['anon', 'authenticated']) r")).toEqual([{ f: false }, { f: false }])
  })
})
