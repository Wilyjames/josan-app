// 20261223010000_planspiel_signale_zahlen_1223 sur l'arbre entier des migrations (PGlite, données inventées) : direction seule, nombres seuls, inverse sans effacement.
import fs from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
const N = '20261223010000_planspiel_signale_zahlen_1223', MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, 'utf8'), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, 'utf8')
let W, q
const als = async (sub, rolle = 'authenticated') => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: rolle })]); await W.exec(`set local role ${rolle}`); const r = (await q('select public.planspiel_signale_zahlen() r'))[0].r; await W.exec('commit'); return r } catch (e) { await W.exec('rollback'); return e.code }
}
describe('planspiel_signale_zahlen', () => {
  beforeAll(async () => { W = await weltAufbauen(); q = async (s, p) => (await W.query(s, p)).rows }, 240000)
  afterAll(async () => { if (W) await W.close() })
  it('nur Geschäftsführung und Administrator; sonst 42501', async () => {
    const leute = await q("select id, role::text rolle, drole, droles, coalesce(aktiv, true) aktiv from public.profiles"); let ja = 0, nein = 0
    for (const p of leute) { const soll = p.rolle === 'disposition' && p.aktiv && [p.drole, ...(p.droles || [])].some((d) => d === 'chefin' || d === 'master'), r = await als(p.id); if (soll) { ja++; expect(r).toMatchObject({ tage: 30 }) } else { nein++; expect(r).toBe('42501') } }
    expect(ja).toBeGreaterThan(0); expect(nein).toBeGreaterThan(0); expect(await als(Object.values(KONTEN)[0].sub, 'anon')).toBe('42501')
  }, 60000)
  it('Zahlen je Regel und je Art, kein Text, kein Name; 30 Tage; eine Sammelmeldung ohne Zahl ist null', async () => {
    const chef = (await q("select id from public.profiles where role = 'disposition' and drole in ('chefin','master') limit 1"))[0].id
    await q('delete from public.zwilling_fakten'); const f = (id, regel, daten = {}, inhaber = ['einsatzleiter']) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, inhaber) values ($1,'kompass','bank',$2,'GEHEIM',$3,$4)", [id, regel, JSON.stringify(daten), inhaber])
    await f('kompass:a:1', 'schicht_offen'); await f('kompass:a:2', 'schicht_offen'); await f('kompass:a:3', 'schicht_offen', {}, []); await f('kompass:b:gesamt', 'ln_fehlt', { anzahl: 7 }); await f('kompass:b:1', 'ln_fehlt'); await f('kompass:c:gesamt', 'beleg_fehlt')
    await q("insert into public.notifications (empfaenger_id, typ, titel, created_at) values ($1,'bank_neu','GEHEIM', now()), ($1,'bank_neu','GEHEIM', now() - interval '29 days'), ($1,'bank_alt','GEHEIM', now() - interval '31 days')", [chef])
    const r = await als(chef); expect(r.faelle).toEqual({ schicht_offen: { gesamt: false, anzahl: 2 }, ln_fehlt: { gesamt: true, anzahl: 7 }, beleg_fehlt: { gesamt: true, anzahl: null } }); expect(r.meldungen.bank_neu.n).toBe(2); expect(r.meldungen.bank_alt).toBeUndefined(); expect(JSON.stringify(r)).not.toMatch(/GEHEIM/)
  }, 60000)
  it('zweimal anwendbar; die Umkehrung nimmt nur die Funktion', async () => {
    const n = (await q('select count(*)::int n from public.zwilling_fakten'))[0].n; await W.exec(MIG); await W.exec(INV); expect((await q("select to_regprocedure('public.planspiel_signale_zahlen()') r"))[0].r).toBeNull(); expect((await q('select count(*)::int n from public.zwilling_fakten'))[0].n).toBe(n); await W.exec(MIG)
  }, 60000)
})
