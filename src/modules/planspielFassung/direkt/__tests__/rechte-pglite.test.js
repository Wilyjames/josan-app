// C2-KONZEPT-RECHTE (23.12.2026) · 20261222152000_planspiel_lese_sicht_1223 (PGlite, toutes les migrations, droits de la production). DONNÉES INVENTÉES.
// La fonction dit pour 15 profils ce que la RLS laisse VRAIMENT voir : chaque mot est recalculé ici, ligne à ligne, sous le même compte.
import fs from 'node:fs'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, als, code, DROLES } from '../../../../__tests__/m2-s-droits/_welt.js'
import { bedarf, sichtLesen, BUERO, LEITUNG } from '../rechte.js'
import { alleTeile } from '../lauf.js'
const NAME = '20261222152000_planspiel_lese_sicht_1223', MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, 'utf8'), INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, 'utf8')
const KEYS = ['app:stammdaten', 'state:antraege', 'state:fuhrpark', 'state:rechnreg', 'state:gibtsnicht']
const TAB = ['ist_zeiten', 'event_log', 'kraftstoff_wochen', 'papierkorb', 'plan_wochen', 'profiles', 'app_config', 'zeitbefunde', 'zwilling_fakten', 'gibtsnicht']
let W
const sicht = async (wer, t = TAB, k = KEYS) => (await als(W, wer, () => W.query('select public.planspiel_lese_sicht_1223($1::text[], $2::text[]) r', [t, k]))).rows[0].r
const zahl = async (sql) => Number((await W.query(sql)).rows[0].n)
/** une ligne quelconque dans une table, sans connaître ses colonnes : les obligatoires reçoivent une valeur de leur type */
const fuellen = async (t) => {
  if (await zahl(`select count(*) n from public.${t}`)) return
  const sp = (await W.query("select column_name c, data_type d, udt_name u from information_schema.columns where table_schema='public' and table_name=$1 and is_nullable='NO' and column_default is null and is_identity='NO' and is_generated='NEVER'", [t])).rows
  const w = (s) => (/int|numeric|double|real/.test(s.d) ? '1' : s.d === 'boolean' ? 'false' : s.d === 'uuid' ? 'gen_random_uuid()' : /date|timestamp/.test(s.d) ? "'2026-12-21'" : /json/.test(s.d) ? "'{}'" : s.d === 'ARRAY' ? "'{}'" : s.d === 'USER-DEFINED' ? `(enum_range(null::public.${s.u}))[1]` : "'x'")
  await W.exec(`set session_replication_role = replica; do $f$ declare r record; begin
    for r in select conname from pg_constraint where conrelid = 'public.${t}'::regclass and contype = 'c' loop execute format('alter table public.${t} drop constraint %I', r.conname); end loop; end $f$;
    insert into public.${t} ${sp.length ? `(${sp.map((s) => s.c).join(',')}) values (${sp.map(w).join(',')})` : 'default values'}; set session_replication_role = origin;`)
}
beforeAll(async () => { W = await weltAufbauen(); for (const t of ['ist_zeiten', 'event_log', 'kraftstoff_wochen', 'papierkorb', 'plan_wochen']) await fuellen(t)
  await W.exec("set session_replication_role = replica; insert into public.app_state (key, value) values ('app:stammdaten','{}'), ('state:antraege','[]'), ('state:fuhrpark','{}'), ('state:rechnreg','{}') on conflict (key) do nothing; set session_replication_role = origin;") }, 900000)
afterAll(async () => { if (W) await W.close() })

describe('planspiel_lese_sicht_1223', () => {
  it('15 profils : chaque mot est exactement ce que la RLS laisse voir', async () => {
    const zu = {}
    for (const d of DROLES) {
      const r = await sicht(d); expect(r.tabellen.gibtsnicht).toBe('unbekannt'); expect(r.tabellen.zwilling_fakten).toBe('tuer'); expect(r.schluessel['state:gibtsnicht']).toBe('leer')
      for (const t of TAB.filter((x) => !['gibtsnicht', 'zwilling_fakten'].includes(x))) {
        const da = await zahl(`select count(*) n from public.${t}`), n = Number((await als(W, d, () => W.query(`select count(*) n from public.${t}`))).rows[0].n)
        expect(r.tabellen[t], `${d} ${t} ${n}/${da}`).toBe(da === 0 ? 'leer' : n === 0 ? 'zu' : n < da ? 'teil' : 'offen')
      }
      for (const k of KEYS.slice(0, 4)) { const l = (await als(W, d, () => W.query('select public.app_state_lesbar($1) l', [k]))).rows[0].l; if (l) expect(r.schluessel[k], `${d} ${k}`).toBe('offen'); else expect(['zu', 'teil'], `${d} ${k}`).toContain(r.schluessel[k]) }
      zu[d] = Object.keys(r.tabellen).filter((t) => r.tabellen[t] === 'zu')
    }
    for (const d of LEITUNG) expect(zu[d], d).toEqual([])            // la direction voit tout
    expect(zu.fuhrpark).toEqual(expect.arrayContaining(['ist_zeiten', 'event_log'])); expect(zu.teamleiter).not.toContain('ist_zeiten')
    expect([...LEITUNG, ...BUERO].sort()).toEqual([...DROLES].sort())
  })
  it('fermée : Mitarbeiter, compte désactivé, sans profil, anonyme ; la fonction compagne ne leur dit rien', async () => {
    for (const w of ['ma', 'inaktiv', 'ohne', 'anon']) expect(await code(als(W, w, () => W.query("select public.planspiel_lese_sicht_1223(array['ist_zeiten'], '{}')"))), w).toBe('42501')
    for (const w of ['ma', 'inaktiv', 'ohne']) { expect((await als(W, w, () => W.query("select public.planspiel_zeilen_vergleich_1223('ist_zeiten', 0) r"))).rows[0].r).toBe(null); expect((await als(W, w, () => W.query("select public.planspiel_schluessel_zu_1223(array['app:stammdaten']) r"))).rows[0].r).toEqual([]) }
  })
  it('rien ne sort que des mots ; un nom qui n’est pas une table n’exécute rien ; bornes', async () => {
    const r = await sicht('fuhrpark', ['ist_zeiten; drop table public.papierkorb', 'pg_authid', 'IST_ZEITEN', null, 'papierkorb'], [])
    expect(new Set(Object.values(r.tabellen))).toEqual(new Set(['unbekannt', 'zu'])); expect(await zahl("select count(*) n from pg_class where relname='papierkorb'")).toBe(1)
    expect(await code(als(W, 'chefin', () => W.query("select public.planspiel_lese_sicht_1223((select array_agg('t'||g) from generate_series(1,201) g), '{}')")))).toBe('22023')
  })
  it('le Teil : le besoin de tous les Teile, lu sous un profil', async () => {
    const { teile } = await alleTeile(), b = bedarf(teile), client = { rpc: async (n, p) => ({ data: (await als(W, 'material', () => W.query(`select public.${n}($1::text[], $2::text[]) r`, [p.p_tabellen, p.p_schluessel]))).rows[0].r, error: null }) }
    const R = await sichtLesen(client, 'material', b); expect(R.geprueft).toBe(true); expect(R.sicht.ist_zeiten).toBe('zu'); expect(Object.keys(R.sicht).sort()).toEqual([...b.tabellen, ...b.schluessel].sort())
    expect(Object.entries(R.sicht).filter(([, v]) => v === 'unbekannt').map(([k]) => k), 'une table nommée par un Teil n’existe pas').toEqual([])
  })
  it('bien plus de clés que la porte n’en prend d’un coup (60)', async () => { const k = [...Array.from({ length: 150 }, (_, i) => `state:frei${i}`), ...KEYS], r = await sicht('chefin', [], k); expect(Object.keys(r.schluessel).length).toBe(155); expect(r.schluessel['state:rechnreg']).toBe('offen'); expect(r.schluessel['state:frei7']).toBe('leer') })
  it('rejouée deux fois, inverse deux fois', async () => { await W.exec(MIG); await W.exec(MIG); expect((await sicht('chefin')).tabellen.plan_wochen).toBe('offen'); await W.exec(INV); await W.exec(INV); expect(await zahl("select count(*) n from pg_proc where proname ~ '^planspiel_(lese_sicht|zeilen_vergleich|schluessel_zu|buero_aktiv)_1223'")).toBe(0); await W.exec(MIG) })
})

describe('planspiel_fassung_fakten_meine_1223 : mes faits, sans rien écrire', () => {
  const lesen = (wer, f = 'planspiel_fassung_fakten_meine_1223') => als(W, wer, () => W.query(`select public.${f}() r`)).then((x) => x.rows[0].r), ids = (r) => r.fakten.map((x) => x.id).sort()
  const F = [['p-el', '{einsatzleiter}', false], ['p-fz', '{fuhrpark}', false], ['p-lohn', '{lohn}', false], ['p-schutz', '{qm}', true], ['p-niemand', '{}', false]]
  beforeAll(async () => {
    await W.query("insert into public.app_config (key, value) values ('read_from', '{\"zwilling:zustand_1204\":\"an\"}') on conflict (key) do update set value = public.app_config.value || excluded.value")
    const garde = (await W.query("select prosrc s from pg_proc where proname = 'zwilling_zustand_an'")).rows[0].s, k = [...garde.matchAll(/'([a-z0-9_]+:[a-z0-9_]+)'/g)].map((m) => m[1])
    for (const x of k) await W.query("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [x])
    await W.exec('set session_replication_role = replica')
    for (const [id, inh, g] of F) await W.query("insert into public.zwilling_fakten (id, quelle, herkunft, melder, regel, titel, daten, inhaber, geschuetzt, offen) values ($1, 'ereignis', 'probe', '{}', 'probe', $1, '{}', $2::text[], $3, true)", [id, inh, g])
    await W.exec('set session_replication_role = origin')
  })
  it('chaque profil : exactement les faits que l’app lui donne (zwilling_fakten_lesen), dans la même forme que la direction', async () => {
    for (const d of BUERO) { const a = await lesen(d), vor = (await W.query('select count(*)::int n from public.zwilling_fakt_klingel')).rows[0].n; expect(ids(a), d).toEqual(ids(await lesen(d, 'zwilling_fakten_lesen'))); expect((await W.query('select count(*)::int n from public.zwilling_fakt_klingel')).rows[0].n, d + ' : la lecture de l’app, elle, écrit').toBeGreaterThanOrEqual(vor) }
    expect(ids(await lesen('fuhrpark'))).toContain('p-fz'); expect(ids(await lesen('fuhrpark'))).not.toEqual(expect.arrayContaining(['p-el'])); expect(ids(await lesen('fuhrpark'))).not.toContain('p-lohn'); expect(ids(await lesen('einsatzleiter'))).not.toContain('p-schutz')
  })
  it('n’écrit rien ; fermée au Mitarbeiter, au compte désactivé, sans profil, à l’anonyme', async () => {
    await W.exec('delete from public.zwilling_fakt_klingel'); await lesen('fuhrpark'); expect((await W.query('select count(*)::int n from public.zwilling_fakt_klingel')).rows[0].n).toBe(0)
    for (const w of ['ma', 'inaktiv', 'ohne', 'anon']) expect(await code(lesen(w)), w).toBe('42501')
  })
})
