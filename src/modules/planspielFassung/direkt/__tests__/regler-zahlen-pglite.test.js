// 20261223023000_planspiel_regler_zahlen_1223 sur l'arbre entier des migrations (PGlite, données inventées) : direction seule, nombres seuls, inverse sans effacement.
import fs from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
const N = '20261223023000_planspiel_regler_zahlen_1223', MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, 'utf8'), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, 'utf8')
let W, q
const als = async (sub, rolle = 'authenticated') => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: rolle })]); await W.exec(`set local role ${rolle}`); const r = (await q('select public.planspiel_regler_zahlen() r'))[0].r; await W.exec('commit'); return r } catch (e) { await W.exec('rollback'); return e.code }
}
const ART = Object.keys(KONTEN), chef = () => als(KONTEN.chefin.sub)
describe('planspiel_regler_zahlen', () => {
  beforeAll(async () => { W = await weltAufbauen(); q = async (s, p) => (await W.query(s, p)).rows }, 240000)
  afterAll(async () => { if (W) await W.close() })
  it('nur Geschäftsführung und Administrator; sonst 42501', async () => {
    let ja = 0, nein = 0; for (const p of await q("select id, role::text rolle, drole, droles, coalesce(aktiv, true) aktiv from public.profiles")) { const soll = p.rolle === 'disposition' && p.aktiv && [p.drole, ...(p.droles || [])].some((d) => d === 'chefin' || d === 'master'), r = await als(p.id); if (soll) { ja++; expect(r).toHaveProperty('auftraege') } else { nein++; expect(r).toBe('42501') } }
    expect(ja).toBeGreaterThan(0); expect(nein).toBeGreaterThan(0); expect(await als(KONTEN[ART[0]].sub, 'anon')).toBe('42501')
  }, 60000)
  it('zählt alle Aufträge, auch über 200, ohne Entwurf und ohne Namen', async () => {
    await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, grund) select 'bank' || g, 'bank.geste', 'D4.bank', 's1', '{\"wer\":\"GEHEIM\"}', 2, case when g <= 230 then 'vorschlag' else 'wartet_ja' end, 'GEHEIM' from generate_series(1, 260) g")
    const r = await chef(); expect(r.auftraege.status.map((x) => [x.status, x.n])).toEqual([['vorschlag', 230], ['wartet_ja', 30]]); expect(r.auftraege).toMatchObject({ entschieden: 0, ausgefuehrt: 0, ablauf: [{ ablauf: 'D4.bank', n: 260 }] }); expect(JSON.stringify(r)).not.toContain('GEHEIM')
  }, 60000)
  it('zweimal anwendbar; die Umkehrung nimmt nur die Funktion', async () => {
    const n = async () => (await q('select count(*)::int n from public.zwilling_auftraege'))[0].n, a = await n(); await W.exec(MIG); await W.exec(INV); expect((await q("select to_regprocedure('public.planspiel_regler_zahlen()') r"))[0].r).toBeNull(); expect(await n()).toBe(a); await W.exec(MIG); expect(await chef()).toHaveProperty('netz')
  }, 60000)
})
