// C2-VITESSE-SERVEUR (23.12.2026) — 20261223648000 : der Fünf-Minuten-Tick merkt sich zwei Rechnungen (Unterkunft-Bedarf, Material-Rückgabe).
//  Nach jeder ausgelosten Änderung laufen der alte Körper (aus der Inverse, im Schema alt, danach zurückgerollt) und der neue vom selben Stand aus :
//  gleiche Rückgabe, gleiche Glocken. Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen } from '../m2-s-droits/_welt.js'
const NR = '20261223648000', DAT = `${NR}_waechter_rechnung_gemerkt_1223`, M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
const NAMEN = ['uk_bedarf_fuehren', 'material_rueckgabe_fuehren', '_uk_bedarf_soll_kreis', '_mat_rg_soll']
let W, s = 7; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)]
const q = async (sql, p) => (await W.query(sql, p)).rows
const md = async () => JSON.stringify(await q('select proname, md5(prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname = any ($1) order by 1', [NAMEN]))
const setz = (k, v) => W.query('insert into public.app_state as a (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = a.version + 1, updated_at = clock_timestamp()', [k, typeof v === 'string' ? v : JSON.stringify(v)])
const TAG = 86400000, iso = (t) => new Date(t).toISOString().slice(0, 10), HEUTE = Date.parse(iso(Date.now()) + 'T12:00:00Z'), MO = HEUTE - ((new Date(HEUTE).getUTCDay() + 6) % 7) * TAG
const BS = ['Baustelle Nord', 'baustelle  nord', 'Süd ', 'Süd', 'West 7', '', null, 0, 5, 'Baustelle Ost'], PERS = ['Probe Eins', 'probe  eins', 'Probe Zwei', 'Probe Drei', 'Niemand', '']
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d))
const kasten = () => { const t = aus(BS); return z() < 0.15 ? { titles: sieben(() => (z() < 0.7 ? t : aus(BS))), days: sieben(() => aus([null, { kunde: 'K' }, { marken: { geplant: aus([true, 1, 'x', false]) } }, {}])), p: [] }
  : { a: aus(['', 'Hauptstraße 1, 69117 Heidelberg', 'Weg 2, 10115 Berlin']), t: aus([sieben(() => (z() < 0.7 ? t : aus(BS))), [t], null]), d: sieben(() => aus([null, ['07:00', '', ''], ['', 'Kunde', ''], ['', '', '', '', '', '', 'Storniert'], ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', { geplant: 'x' }]])),
    p: Array.from({ length: n(4) }, () => { const p = aus(PERS); return sieben(() => (z() < 0.8 ? ['SIPO', p, z() < 0.1 ? aus(PERS) : '', '', aus(['', 'pp-1', 'pp-2']), ''] : null)) }) } }
const wochen = Array.from({ length: 7 }, (_, i) => i - 3), woche = (i) => ({ tag: `w${i}`, monday: aus([iso(MO + i * 7 * TAG), iso(MO + i * 7 * TAG) + 'T00:00:00.000Z']), blocks: Array.from({ length: 1 + n(3) }, kasten) })
const personal = () => ({ mitarbeiter: ['Probe Eins', 'Probe Zwei', 'PROBE DREI', 'Probe  Eins'].filter(() => z() < 0.9).map((name, i) => ({ id: aus(['pp-1', 'pp-2', `pp-${i}`]), name, start: aus(['Weg 9, 80331 München', 'Gasse 1, 69115 Heidelberg', '', null]) })), baustellenAdr: { 'Baustelle Nord': aus(['Str. 1, 20095 Hamburg', '']) } })
const zeit = () => aus([iso(HEUTE - n(12) * TAG), new Date(Date.now() - 7 * TAG + (n(40) - 20) * 60000).toISOString(), new Date(HEUTE - n(20) * TAG).toISOString(), ''])
const material = () => ({ inventar: Array.from({ length: 1 + n(3) }, (_, i) => ({ id: `a${i}`, name: `Artikel ${i}` })), rueckgaben: z() < 0.3 ? [{ artikelId: 'a0', baustelle: 'Süd', menge: 1, status: 'pruefung' }] : [],
  bewegungen: Array.from({ length: n(9) }, (_, i) => ({ id: `b${i}`, artikelId: `a${n(3)}`, typ: aus(['ausgabe', 'ausgabe', 'ausgabe', 'rueckgabe']), menge: 1 + n(4), baustelle: aus(BS), empfaenger: aus(PERS), ts: zeit(), ...(z() < 0.2 ? { baustelleEntfallenAm: zeit() } : {}) })) })
const haeuser = () => ({ unterkuenfte: [{ id: 'h1', belegungen: Array.from({ length: n(3) }, () => ({ maId: 'pp-1', name: aus(PERS), von: iso(HEUTE - TAG), bis: aus(['', iso(HEUTE + 3 * TAG)]) })) }] })
const schalter = (k, an) => W.query("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, an ? 'an' : 'aus'])
const SCHRITTE = [
  async () => { const i = aus(wochen); await setz(`plan:week:w${i}`, woche(i)) }, async () => { const i = aus(wochen); await setz(`plan:week:w${i}`, woche(i)) }, async () => {},
  async () => setz('app:stammdaten', personal()), async () => setz('state:material', material()), async () => setz('state:material', material()), async () => setz('state:unterkunft', haeuser()),
  async () => setz('state:unterkunft_zuordnungen', { zuordnungen: z() < 0.5 ? [] : [{ unterkunftId: 'h1', baustelle: aus(['Baustelle Nord', 'Süd']), von: iso(HEUTE - TAG), bis: '', geplant: 1 + n(2) }] }),
  async () => setz('state:unterkunft_regeln', { bedarfAbStufe: aus(['mittel', 'fern']) }), async () => setz('plan:index', wochen.filter(() => z() < 0.8).map((i) => `w${i}`)),
  async () => { const k = aus(['plan:week:w0', 'plan:week:w1', 'state:unterkunft', 'state:material', 'app:stammdaten', 'plan:index']), v = (await q('select value from public.app_state where key = $1', [k]))[0]?.value; await setz(k, '{kaputt'); kaputt = [k, v] },
  async () => W.query('delete from public.app_state where key = $1', [`plan:week:w${aus(wochen)}`]),
  async () => W.query("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, '{}') on conflict (tag) do update set deleted_at = case when public.plan_wochen.deleted_at is null then now() end", [`w${aus(wochen)}`, iso(MO + 7 * TAG)]),
  async () => schalter('unterkunft:plan_kreis_1208', z() < 0.7), async () => schalter('glocke:keine_auferstehung_1064', z() < 0.5),
  async () => W.query("update public.notifications set zurueckgezogen_am = now() where id in (select id from public.notifications where quelle_id ~ '^(uk-bedarf|material-rg)' order by quelle_id limit 2)"),
  async () => W.query("delete from public.notifications where id in (select id from public.notifications where quelle_id ~ '^(uk-bedarf|material-rg)' order by quelle_id desc limit 1)"),
]
let kaputt = null
const lauf = async (sch, jetzt) => { const r = []; for (const f of [`${sch}.uk_bedarf_fuehren()`, `${sch}.material_rueckgabe_fuehren($1)`]) r.push((await q(`select ${f} r`, f.includes('$1') ? [jetzt] : []))[0].r); return r }
const glocken = () => q("select empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, zurueckgezogen_am is null as da, created_at = now() as neu from public.notifications where quelle_id ~ '^(uk-bedarf|material-rg)' order by quelle_id, empfaenger_id")
beforeAll(async () => {
  W = await weltAufbauen()
  await W.exec('create schema alt')
  for (const [, d] of I.matchAll(/execute \$c2alt\$([\s\S]*?)\$c2alt\$;/g)) await W.exec(d.replace(/FUNCTION public\./, 'FUNCTION alt.').replace(/public\.(_uk_bedarf_soll_wahl|_mat_rg_soll)\(/g, 'alt.$1('))
  await W.exec((await q("select pg_get_functiondef('public._uk_bedarf_soll_wahl(boolean,jsonb,jsonb,jsonb,jsonb,date,jsonb)'::regprocedure) d"))[0].d.replace('FUNCTION public.', 'FUNCTION alt.').replace('public._uk_bedarf_soll_kreis(', 'alt._uk_bedarf_soll_kreis('))
  await W.exec("set session_replication_role = replica; insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing"); await schalter('material:rueckgabe_server_1130', true); await schalter('unterkunft:plan_kreis_1208', true)
  await setz('plan:index', wochen.map((i) => `w${i}`)); for (const i of wochen) await setz(`plan:week:w${i}`, woche(i)); await setz('app:stammdaten', personal()); await setz('state:material', material()); await setz('state:unterkunft', haeuser()); await setz('state:unterkunft_zuordnungen', { zuordnungen: [] })
}, 900000)
afterAll(async () => { if (W) await W.close() })
describe('20261223648000 : gemerkt, aber dieselbe Antwort', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt die Körper zurück', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); expect((await q("select count(*)::int c from pg_proc where proname = any ($1) and position('20261223648000' in prosrc) > 0", [NAMEN]))[0].c).toBe(4)
    await W.exec(I); const alt = await md(); expect(alt).not.toBe(neu); expect((await q("select to_regclass('public.waechter_rechnung_1223') t"))[0].t).toBe(null); await W.exec(I); expect(await md()).toBe(alt); await W.exec(M); expect(await md()).toBe(neu)
  })
  it('nach jeder Änderung : gleiche Rückgabe, gleiche Glocken wie der alte Körper', async () => {
    let gemerkt = 0, da = 0, faul = 0, mat = 0; const stand = async () => JSON.stringify(await q('select aufgabe, am from public.waechter_rechnung_1223 order by 1'))
    for (let i = 0; i < 320; i++) {
      if (kaputt) { const [k, v] = kaputt; kaputt = null; if (v) await setz(k, v) } else await aus(SCHRITTE)()
      // die Uhr : jetzt, vor und zurück, und genau um eine Frist herum
      const g = (await q("select gilt_bis from public.waechter_rechnung_1223 where aufgabe = 'material-rueckgabe'"))[0]?.gilt_bis, jetzt = new Date(z() < 0.35 && g ? new Date(g).getTime() + aus([-1, 0, 1]) : Date.now() + aus([0, 0, 0, 5, 60, 1500, -300]) * 60000).toISOString()
      await W.exec('begin'); const a = [await lauf('alt', jetzt), await glocken()]; await W.exec('rollback')
      const vor = await stand(); await W.exec('begin'); const b = [await lauf('public', jetzt), await glocken()]; await W.exec('commit'); if (vor === await stand()) gemerkt++
      expect(b, `Schritt ${i}`).toEqual(a); da += b[1].filter((x) => x.da).length; if (b[0][0].fehler || b[0][1].lauf !== 'gelaufen') faul++; if (b[0][1].soll) mat++
    }
    expect(gemerkt).toBeGreaterThan(30); expect(da).toBeGreaterThan(300); expect(faul).toBeGreaterThan(5); expect(mat).toBeGreaterThan(50)
  }, 600000)
  it('niemand liest den Merker von aussen', async () => {
    const r = await q("select has_table_privilege(r, 'public.waechter_rechnung_1223', 'select') t, has_function_privilege(r, 'public.waechter_rechnung_stand_1223(text)', 'execute') f from unnest(array['anon', 'authenticated']) r")
    expect(r).toEqual([{ t: false, f: false }, { t: false, f: false }])
  })
})
