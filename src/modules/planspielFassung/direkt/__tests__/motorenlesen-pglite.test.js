// Migration 20261223020000 : la mémoire du Zwilling en une lecture. Tout l'arbre des migrations, données inventées.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8'), N = '20261223020000_planspiel_motoren_lesen_1223', FN = 'planspiel_motoren_lesen_1223'
const MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`)
let W
const q = async (sql, p) => (await W.query(sql, p)).rows
const als = async (k, rolle = 'authenticated') => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k ? { sub: KONTEN[k].sub, role: rolle } : {})]); await W.exec(`set local role ${rolle}`); const r = (await q(`select public.${FN}() r`))[0].r; await W.exec('commit'); return r } catch (e) { await W.exec('rollback'); return e.code }
}
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec(MIG)
  await q(`insert into public.app_config (key, value) values ('read_from', '{"zwilling:regler_1213":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`)
  // les réglages que les migrations du 24 et du 25.12 déposent (avec leur trace) ne sont pas ceux de l'essai
  await W.exec(`set session_replication_role = replica; delete from public.zwilling_regler_verlauf; set session_replication_role = origin;
    delete from public.zwilling_fakten;
    insert into public.zwilling_auftraege (schluessel, geste, stufe, status, erstellt_am, entschieden_am) select 'b' || i, 'g', 2, case when i <= 3 then 'vorschlag' else 'abgelehnt' end, '2026-12-01T10:00:00Z', case when i > 3 then now() end from generate_series(1, 210) i;
    insert into public.zwilling_regler_verlauf (art, ziel, am) select 'frist', 'z' || i, '2026-12-10T09:00:00Z'::timestamptz + i * interval '1 hour' from generate_series(1, 50) i;
    insert into public.zwilling_kette_woche (montag, glied, stunden) values ('2026-06-01', 1, 10), ('2026-12-14', 1, 20.5);
    insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am) select 'bank:' || i, 'netz', 'bank', case when i < 3 then 'a' else 'b' end, 'Geheimer Titel', i = 6, '2026-12-01T00:00:00Z', '2026-12-01T00:00:00Z'::timestamptz + i * interval '1 day' from generate_series(1, 6) i;
    insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('geld', 1, 1, 'alt'), ('geld', 3, 2, 'neu');`)
}, 600000)
afterAll(async () => { if (W) await W.close() })
describe('planspiel_motoren_lesen_1223', () => {
  it('zählt alles, auch über die Grenzen der alten Lesungen (200, 40, 12 Wochen), und nur das Gelöste', async () => {
    const r = await als('chefin'); expect(r.auftraege.map((x) => [x.status, x.n, x.entschieden, x.ausgefuehrt])).toEqual([['abgelehnt', 207, 207, 0], ['vorschlag', 3, 0, 0]]); expect(r.regler[0]).toMatchObject({ art: 'frist', n: 50 }); expect(r.kette).toEqual([{ montag: '2026-06-01', glied: 1, stunden: 10 }, { montag: '2026-12-14', glied: 1, stunden: 20.5 }])
    expect(r.geloest).toEqual({ zahl: 5, mitte_tage: 3, je_regel: [{ regel: 'b', n: 3 }, { regel: 'a', n: 2 }] }); expect(r.entscheidungen).toBe(0); expect(r.selbst.filter((x) => x.bereich === 'geld')).toMatchObject([{ stufe: 3, grund: 'neu' }]); expect(JSON.stringify(r)).not.toMatch(/Geheim/)
  })
  it('leer heißt leer, nicht Fehler', async () => { await W.exec("begin; delete from public.zwilling_fakten; delete from public.zwilling_auftraege"); const r = await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.chefin.sub, role: 'authenticated' })]).then(() => q(`select public.${FN}() r`)); await W.exec('rollback'); expect(r[0].r).toMatchObject({ auftraege: [], geloest: { zahl: 0, mitte_tage: null, je_regel: [] } }) })
  it('nur die Geschäftsführung; niemand sonst, auch nicht ohne Anmeldung', async () => {
    for (const k of Object.keys(KONTEN).filter((x) => !['chefin', 'master'].includes(x))) expect([k, await als(k)]).toEqual([k, '42501']); expect(await als(null, 'anon')).toBe('42501')
  })
  it('liest nur (stable), und die Inverse nimmt alles zurück', async () => {
    expect((await q('select provolatile v from pg_proc where proname = $1', [FN]))[0].v).toBe('s'); await W.exec(MIG); await W.exec(INV); await W.exec(INV); expect(await als('chefin')).toBe('42883'); await W.exec(MIG); expect(await als('chefin')).toHaveProperty('auftraege')
  })
})
