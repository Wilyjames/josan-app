// planspiel_fassung_fakten : la direction lit tous les faits, un fait protégé reste fermé, personne d'autre ne lit, rien n'est écrit.
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { PGlite } from '@electric-sql/pglite'
const W = fileURLToPath(new URL('../../../../../supabase/', import.meta.url)), N = '20261222160100_planspiel_fassung_fakten_1223', sql = (p) => readFileSync(W + p, 'utf8')
let db
const als = async (rolle, fn) => { await db.exec(`set probe.drole = '${rolle}'; set role authenticated`); try { return await fn() } finally { await db.exec('reset role') } }
const lesen = () => db.query('select public.planspiel_fassung_fakten() as r').then((x) => x.rows[0].r)
beforeAll(async () => {
  db = new PGlite()
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create function public.app_state_drole() returns text language sql stable as $$ select nullif(current_setting('probe.drole', true), '') $$;
    create table public.zwilling_fakten (id text primary key, regel text, titel text not null, daten jsonb not null default '{}', frist date, schwere text default 'info', inhaber text[] not null default '{}', geschuetzt boolean not null default false,
      offen boolean not null default true, erste_am timestamptz default now(), letzte_am timestamptz default now(), gemeldet_am timestamptz);
    create table public.notifications (id bigserial primary key, typ text, titel text, created_at timestamptz not null default now());
    revoke all on public.zwilling_fakten, public.notifications from public, anon, authenticated;
    insert into public.zwilling_fakten (id, regel, titel, daten, inhaber, geschuetzt, offen) values
      ('a', 'schicht_unbestaetigt', 'Schicht offen', '{"ursache":"Probe"}', '{einsatzleiter}', false, true), ('b', 'schicht_unbestaetigt', 'Schicht zu', '{}', '{}', false, false),
      ('c', 'probe_schutz', 'Geheimer Titel', '{"x":"geheim"}', '{}', true, true), ('d', 'probe_lohn', 'Geheimer Titel', '{"x":"geheim"}', '{lohn}', false, true);
    insert into public.notifications (typ, titel, created_at) values ('bestaetigung_erinnerung', 'Text', now() - interval '2 days'), ('bestaetigung_erinnerung', 'Text', now() - interval '1 day'), ('bestaetigung_erinnerung', 'Text', now() - interval '40 days'), (null, 'Text', now());`)
  await db.exec(sql(`migrations/${N}.sql`))
}, 60000)
afterAll(() => db && db.close())
describe('planspiel_fassung_fakten', () => {
  it('Geschäftsführung und Administrator lesen alle Fakten, offene und geschlossene', async () => {
    for (const r of ['chefin', 'master']) { const a = await als(r, lesen); expect(a.fakten.map((f) => [f.id, f.offen])).toEqual([['a', true], ['b', false], ['c', true], ['d', true]]); expect(a.fakten[0]).toMatchObject({ titel: 'Schicht offen', daten: { ursache: 'Probe' }, gesperrt: false }) }
  })
  it('ein geschützter Fakt und ein Fakt nur für den Lohn bleiben zu', async () => {
    const a = await als('chefin', lesen); expect(JSON.stringify(a)).not.toMatch(/geheim/i)
    for (const f of a.fakten.slice(2)) expect(f).toMatchObject({ titel: null, daten: {}, gesperrt: true })
  })
  it('Meldungen: Zahl und letzter Tag je Art, nur 30 Tage, ohne Text', async () => {
    const m = (await als('chefin', lesen)).meldungen; expect(Object.keys(m)).toEqual(['bestaetigung_erinnerung']); expect(m.bestaetigung_erinnerung.n).toBe(2); expect(Object.keys(m.bestaetigung_erinnerung).sort()).toEqual(['letzte', 'n'])
  })
  it('jede andere Rolle und jeder ohne Anmeldung: 42501', async () => {
    for (const r of ['einsatzleiter', 'lohn', 'qm', 'mitarbeiter', '']) await expect(als(r, lesen)).rejects.toMatchObject({ code: '42501' })
    await db.exec("set probe.drole = 'chefin'; set role anon"); try { await expect(lesen()).rejects.toMatchObject({ code: '42501' }) } finally { await db.exec('reset role') }
  })
  it('stable: PostgreSQL verweigert hier jedes Schreiben; zweimal einspielen und zurück geht', async () => {
    expect((await db.query("select provolatile v from pg_proc where proname = 'planspiel_fassung_fakten'")).rows[0].v).toBe('s')
    await db.exec(sql(`migrations/${N}.sql`)); await db.exec(sql(`rollback/${N}_inverse.sql`))
    expect((await db.query("select count(*)::int n from pg_proc where proname = 'planspiel_fassung_fakten'")).rows[0].n).toBe(0)
  })
})
