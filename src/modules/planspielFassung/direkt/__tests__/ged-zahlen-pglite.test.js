// 20261223011000_planspiel_gedaechtnis_zahlen_1223 sur l'arbre entier des migrations (PGlite, données inventées) : direction seule, nombres seuls, inverse sans effacement.
import fs from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
const N = '20261223011000_planspiel_gedaechtnis_zahlen_1223', MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, 'utf8'), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, 'utf8')
let W, q
const als = async (sub, rolle = 'authenticated') => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: rolle })]); await W.exec(`set local role ${rolle}`); const r = (await q("select public.planspiel_gedaechtnis_zahlen('2026-12-21') r"))[0].r; await W.exec('commit'); return r } catch (e) { await W.exec('rollback'); return e.code }
}
describe('planspiel_gedaechtnis_zahlen', () => {
  beforeAll(async () => { W = await weltAufbauen(); q = async (s, p) => (await W.query(s, p)).rows }, 240000)
  afterAll(async () => { if (W) await W.close() })
  it('nur Geschäftsführung und Administrator; sonst 42501', async () => {
    const leute = await q("select id, role::text rolle, drole, droles, coalesce(aktiv, true) aktiv from public.profiles"); let ja = 0, nein = 0
    for (const p of leute) { const soll = p.rolle === 'disposition' && p.aktiv && [p.drole, ...(p.droles || [])].some((d) => d === 'chefin' || d === 'master'), r = await als(p.id); if (soll) { ja++; expect(r).toHaveProperty('gelesen_am') } else { nein++; expect(r).toBe('42501') } }
    expect(ja).toBeGreaterThan(0); expect(nein).toBeGreaterThan(0); expect(await als(Object.values(KONTEN)[0].sub, 'anon')).toBe('42501')
  }, 60000)
  it('Zahlen, Tage und Zustände, kein Titel und kein Grund', async () => {
    const chef = (await q("select id from public.profiles where role = 'disposition' and drole in ('chefin','master') limit 1"))[0].id
    await q('delete from public.zwilling_fakten'); await q('delete from public.zwilling_regler_verlauf'); /* 20261223150300 et les suivantes y écrivent leurs réglages de départ : le banc compte les siens */ const f = (id, offen, tage, ende, frist = null) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, inhaber, offen, erste_am, letzte_am, geschlossen_am, ende, frist, schwere) values ($1,'kompass','bank','r','GEHEIM','{}','{einsatzleiter}',$2, now() - $3 * interval '1 day', now(), case when $2 then null else now() end, $4, $5, 'rot')", ['kompass:' + id, offen, tage, ende, frist])
    await f('a', true, 10, null, '2020-01-01'); await f('b', true, 1, null, '2099-01-01'); await f('c', false, 4, 'geschlossen'); await f('d', false, 2, null); await f('e', false, 2, 'geschlossen')
    await q("insert into public.zwilling_prognose_woche (montag, glied, stunden) values ('2026-12-21', 2, 100), ('2026-12-14', 2, 90)"); await q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ('2026-12-14', 1, 5), ('2026-12-21', 1, 7)")
    await q("insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund) values ('autonomie','x','{\"stufe\":4}','{\"stufe\":2}','GEHEIM'), ('soll','x','{\"wert\":1}','{\"wert\":2}','GEHEIM')")
    const r = await als(chef); expect(r.fakten).toMatchObject({ n: 5, offen: 2, zu: 3, mitteTage: 2, offenUeber7: 1, offenAelteste: 10, mitFrist: 2, fristVorbei: 1, ende: { geschlossen: 2, ohne: 1 }, schwere: { rot: 2 } })
    expect(r.vor.prognose.map((x) => x.slice(0, 3))).toEqual([['2026-12-21', 2, 100]]); expect(r.vor.ist).toEqual([['2026-12-14', { 1: 5 }]]); expect(r.regler).toMatchObject({ n: 2, wechsel: [['4', '2', 1]], art: { autonomie: 1, soll: 1 } }); expect(JSON.stringify(r)).not.toMatch(/GEHEIM/)
  }, 60000)
  it('zweimal anwendbar; die Umkehrung nimmt nur die Funktion', async () => {
    const n = (await q('select count(*)::int n from public.zwilling_fakten'))[0].n; await W.exec(MIG); await W.exec(INV); expect((await q("select to_regprocedure('public.planspiel_gedaechtnis_zahlen(date)') r"))[0].r).toBeNull(); expect((await q('select count(*)::int n from public.zwilling_fakten'))[0].n).toBe(n); await W.exec(MIG)
  }, 60000)
})
