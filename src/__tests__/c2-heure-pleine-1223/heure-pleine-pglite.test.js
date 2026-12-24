// C2-VITESSE-SERVEUR (23.12.2026) — 20261223653000 : planbar wird je Person gemerkt ; nur wer sich geändert hat, wird neu beurteilt.
//  Dieselbe ausgeloste Folge von Änderungen, alter Körper gegen neuen : gleiches Personal, gleiche Unterlagen, gleiche Glocken, gleiches Journal. Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen } from '../m2-s-droits/_welt.js'
const NR = '20261223653000', DAT = `${NR}_heure_pleine_1223`, M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
const Z1 = ['20261224005600_falsche_alarme_personen_1224.sql', '20261224013700_dok_ablauf_eine_glocke_1224.sql'].map((f) => fs.readFileSync('supabase/migrations/' + f, 'utf8')).join('\n')   // le même corps, repris depuis par fragments : ils se reposent après M
let W; const q = async (sql, p) => (await W.query(sql, p)).rows, J = JSON.stringify, FN = [['100 SI'], ['150 SA', '100 SI'], ['300 SAS'], []]
const md = async () => J(await q("select proname, md5(prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname in ('dokumente_ablauf_pruefen', 'waechter_rechnung_stand_1223') order by 1"))
// die zwei Folgen laufen nacheinander : die Schreibzeit einer Zeile wird nicht verglichen
const bild = async () => JSON.parse(J({
  personal: await q('select name, aktiv, planbar, gesperrte_funktionen g from public.mitarbeiter order by name'), stuecke: await q('select source_key k, status::text s, ablauf_am::text a from public.ma_dokumente order by source_key'),
  glocken: await q('select p.drole d, n.typ, n.titel, n.text, n.ref_id::text r, n.prioritaet::text pr, count(*)::int n from public.notifications n join public.profiles p on p.id = n.empfaenger_id group by 1, 2, 3, 4, 5, 6 order by 1, 2, 3, 4, 5, 6'),
  journal: await q("select typ, ref_id::text r, payload, count(*)::int n from public.event_log where typ like 'dokument%' or typ like 'mitarbeiter.%' group by 1, 2, 3 order by 1, 2, 3::text"), mahnungen: await q('select typ, stufe, ref_id::text r, count(*)::int n from public.erinnerungen group by 1, 2, 3 order by 1, 2, 3'),
}).replace(/"(updated_at|created_at|deleted_at)":"[^"]*"/g, '"$1":"Uhr"'))
const rufe = async () => Number((await q("select coalesce(sum(calls), 0) n from pg_stat_xact_user_functions where funcname = 'mitarbeiter_planbar_setzen'"))[0].n)
/** Eine ausgeloste Änderung ; `eine` : sie trifft nur eine Person. */
const wuerfeln = (samen, zahl) => {
  let s = samen; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)], p = () => `Probe ${n(12)}`, d = () => `pd-${n(12)}-${n(3)}`
  const ARTEN = [
    () => ['', null], () => ['', null],
    () => ['eine', `update public.ma_dokumente set ablauf_am = current_date + ${aus([-1, 0, 1, 400, 30, 7])} where source_key = '${d()}'`], () => ['eine', `update public.ma_dokumente set ablauf_am = (now() at time zone 'Europe/Berlin')::date + ${aus([30, 7, -1])} where source_key = '${d()}'`],
    () => ['eine', `update public.ma_dokumente set deleted_at = case when deleted_at is null then now() end where source_key = '${d()}'`], () => ['eine', `update public.mitarbeiter set funktionen = '${aus(['{150 SA}', '{100 SI}', '{}', '{200 Helfer,100 SI}'])}' where name = '${p()}'`],
    () => ['eine', `update public.mitarbeiter set planbar = not planbar where name = '${p()}'`], () => ['eine', `update public.mitarbeiter set aktiv = not aktiv where name = '${p()}'`],
    () => ['alle', `update public.dokument_typen set pflicht = not pflicht where name = 'Probe ${aus(['A', 'B', 'C'])}'`], () => ['alle', `update public.app_state set value = '{"dokumentRegel":"${aus(['auch_fehlend', 'nur_abgelaufen'])}"}' where key = 'app:stammdaten'`],
    () => ['alle', `update public.app_config set value = value || '{"plan.sperre_serveur":"${aus(['ein', 'aus'])}","plansperre.je_funktion":"ein"}' where key = 'read_from'`], () => ['alle', `update public.app_config set value = value || '{"berliner_tag":"${aus(['ein', 'aus'])}"}' where key = 'read_from'`],
  ]
  return Array.from({ length: zahl }, () => aus(ARTEN)())
}
const folge = async (koerper, liste) => {
  await W.exec('begin'); await W.exec("set local track_functions = 'all'"); await W.exec(koerper); const out = []
  for (const [art, sql] of [['Start', null], ...liste]) {
    if (sql) { await W.exec('set local session_replication_role = replica'); await W.query(sql); await W.exec('set local session_replication_role = origin') }   // sans déclencheur : seul le passage peut rattraper
    const vor = await rufe(), r = (await q('select public.dokumente_ablauf_pruefen() r'))[0].r; out.push({ art, sql, r, rufe: (await rufe()) - vor, bild: await bild() })
  }
  await W.exec('rollback'); return out
}
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec("insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing; set session_replication_role = replica; insert into public.app_state (key, value) values ('app:stammdaten', '{}') on conflict (key) do update set value = '{}'; delete from public.ma_dokumente; delete from public.dokument_typen")
  const typ = []; for (const [n, p, f] of [['Probe A', true, []], ['Probe B', false, ['100 SI']], ['Probe C', false, ['150 SA']]]) typ.push((await q('insert into public.dokument_typen (name, pflicht, voraussetzung_fuer_funktionen) values ($1, $2, $3) returning id', [n, p, f]))[0].id)
  for (let i = 0; i < 12; i++) { const m = (await q('insert into public.mitarbeiter (name, funktionen, aktiv) values ($1, $2, $3) returning id', [`Probe ${i}`, FN[i % 4], i !== 7]))[0].id; for (let t = 0; t < 3; t++) await q('insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am, source_key) values ($1, $2, current_date + $3::int, $4)', [m, typ[t], [200, -5, 500, -1][(i + t) % 4], `pd-${i}-${t}`]) }
  await W.exec('set session_replication_role = origin')
}, 900000)
afterAll(async () => { if (W) await W.close() })
describe('20261223653000 : je Person gemerkt', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt die Körper zurück ; von aussen zu', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); await q('select public.dokumente_ablauf_pruefen()'); await W.exec(I); const alt = await md(); expect(alt).not.toBe(neu); expect((await q("select to_regprocedure('public.waechter_ablauf_stand_je_ma_1223()') f, (select count(*)::int from public.waechter_gemerkt_1223 where aufgabe = 'ablauf-je-person') n"))[0]).toEqual({ f: null, n: 0 })
    await W.exec(I); expect(await md()).toBe(alt); await W.exec(M); await W.exec(Z1); expect(await md()).toBe(neu); expect(await q("select has_function_privilege(r, 'public.waechter_ablauf_stand_je_ma_1223()', 'execute') f from unnest(array['anon', 'authenticated']) r")).toEqual([{ f: false }, { f: false }])
    await W.exec(I); await W.exec(M)   // la suite compare 20261223653000 à son inverse, sans les fragments venus après
  })
  it('dieselbe Folge : derselbe Zustand nach jedem Durchgang ; eine Änderung an einer Person beurteilt nur diese', async () => {
    let gesperrt = 0; const arten = new Set()
    for (const samen of [3, 17, 29]) {
      const l = wuerfeln(samen, 60), a = await folge(I, l), n = await folge('select 1', l)
      for (let i = 0; i < a.length; i++) expect({ sql: n[i].sql, r: n[i].r, bild: n[i].bild }, `${samen}/${i}`).toEqual({ sql: a[i].sql, r: a[i].r, bild: a[i].bild })
      // höchstens zwei : die geänderte, und die des Durchgangs davor, dessen Urteil ihre Zeile neu geschrieben hat ; nach « alle » darf einmal alles kommen
      n.forEach((x, i) => { const vor = i ? n[i - 1].art : 'alle'; if (['', 'eine'].includes(x.art) && ['', 'eine'].includes(vor)) expect(x.rufe, `${samen}/${i} ${x.sql}`).toBeLessThanOrEqual(3); if (x.art === '' && vor === '' && i > 1 && n[i - 2].art !== 'alle') expect(x.rufe).toBe(0) })
      gesperrt += n.at(-1).bild.journal.length; for (const x of n) arten.add(J(x.bild.personal))
    }
    expect(gesperrt).toBeGreaterThan(20); expect(arten.size).toBeGreaterThan(30)
  }, 600000)
  it('das Netz ohne Anlass : alle sechs Stunden, jeder zu seiner Minute, nie alle zur vollen Stunde', async () => {
    const f = (await q("select prosrc s from pg_proc where proname = 'waechter_ablauf_stand_je_ma_1223'"))[0].s; expect(f).toMatch(/\/ 21600/); expect(f).not.toMatch(/date_trunc/)
    const r = (await q("select max(n)::int m, count(*)::int k from (select (pg_catalog.hashtext(gen_random_uuid()::text) & 1023) % 72 x, count(*) n from generate_series(1, 200) group by 1) t"))[0]; expect(r.k).toBeGreaterThan(50); expect(r.m).toBeLessThan(15)
    expect((await q("select prosrc s from pg_proc where proname = 'waechter_rechnung_stand_1223'"))[0].s).toMatch(/interval '25 minutes'\) \/ 21600/)
  })
})
