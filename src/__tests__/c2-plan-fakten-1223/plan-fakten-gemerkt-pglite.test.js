// C2-VITESSE-SERVEUR (23.12.2026) — 20261223649000 : die Plan-Fakten des Tages werden gemerkt, solange sich nichts geändert hat.
//  Nach jeder ausgelosten Änderung (Plan zweier Wochen, fünf Quellen) : gleiche Fakten wie der alte Körper (aus der Inverse, im Schema alt). Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen } from '../m2-s-droits/_welt.js'
const NR = '20261223649000', DAT = `${NR}_plan_fakten_gemerkt_1223`, M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
let W, s = 11; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)]
const q = async (sql, p) => (await W.query(sql, p)).rows
const md = async () => JSON.stringify(await q("select proname, md5(proowner || prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname in ('netz_plan_server_fakten', 'netz_plan_unterkunft_fehlt') order by 1"))
const setz = (k, v) => W.query('insert into public.app_state as a (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = a.version + 1', [k, typeof v === 'string' ? v : JSON.stringify(v)])
const BS = ['Baustelle Nord', 'baustelle  nord', 'Baustelle Süd', 'Süd ', ''], LEUTE = [['Probe Eins', 'pp-1'], ['probe  eins', ''], ['Probe Zwei', 'pp-2'], ['Probe Drei', 'pp-3'], ['pp-1', ''], ['', '']]
let HEUTE, MO; const tag = (k) => new Date(Date.parse(MO + 'T12:00:00Z') + k * 86400000).toISOString().slice(0, 10), J = JSON.stringify
const zelle = () => { const [name, id] = aus(LEUTE), ab = z() < 0.1 ? aus(LEUTE) : ['', '']; return z() < 0.1 ? null : ['SIPO', name, ab[0], aus(['x', '', '1']), id, ab[1]] }
const tagRoh = () => aus([null, ['07:00', 'Kunde', 'A-1', '', '', '', ''], ['07:00', '', '', '', '', '', 'Storniert'], ['', '', '', '', '', '', 'Ausfallschicht X'], ['07:00', 'Kunde', '', '', '', '', 'Problem'], ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', { geplant: 'x' }]])
const block = async (w, i) => {
  const t = Array.from({ length: 7 }, () => aus(BS)), zahl = 1 + n(4), b = (await q('insert into public.plan_bloecke (woche_id, block_index, kasten, material, zeilen_anzahl) values ($1, $2, $3, $4, $5) returning id', [w, i, J({ t: z() < 0.7 ? Array(7).fill(aus(BS)) : t, a: '' }), '[]', zahl]))[0].id
  for (let d = 0; d < 7; d++) { if (z() < 0.1) continue
    const sch = (await q("insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6) returning id", [tag(d), w, b, i, d, J(tagRoh())]))[0].id
    for (let p = 0; p < zahl; p++) if (z() < 0.9) await W.query('insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, $2, $3)', [sch, p, J(zelle())]) }
}
const haeuser = () => ({ unterkuenfte: Array.from({ length: 1 + n(4) }, (_, i) => ({ id: `h${i}`, name: `Haus ${i}`, baustelle: aus(BS), belegungen: z() < 0.1 ? null : Array.from({ length: n(4) }, () => { const [name, id] = aus(LEUTE); return z() < 0.05 ? 'kein Objekt' : { maId: aus([id, id, null, 5]), name, von: aus([tag(-3), tag(2), '', null]), bis: aus([null, '', tag(3), tag(-1)]) } }) })) })
const fuhrpark = () => ({ fahrzeuge: Array.from({ length: n(3) }, (_, i) => ({ id: `f${i}`, kennzeichen: `XX-T ${i}`, plaetze: aus([5, 2]), status: aus(['aktiv', 'stillgelegt']) })), zuordnungen: Array.from({ length: n(3) }, () => ({ fahrzeugId: `f${n(3)}`, maId: aus(['pp-1', 'pp-2']), name: aus(LEUTE)[0], von: tag(-2), bis: aus(['', tag(2)]) })) })
const fahrt = () => ({ fahrgemeinschaften: Array.from({ length: n(4) }, (_, i) => ({ id: `fg${i}`, status: aus(['Bestätigt', 'Problem', 'Offen']), datum: tag(n(7)), baustelle: aus(BS), fahrer: { name: aus(LEUTE)[0], maId: '' }, mitfahrer: [{ name: aus(LEUTE)[0], maId: aus(['pp-2', '']) }] })) })
const material = () => ({ inventar: [{ id: 'a0', name: 'Artikel' }], bewegungen: [{ id: 'b0', artikelId: 'a0', typ: 'ausgabe', menge: 2, ts: tag(-1) }], nichtErhalten: Array.from({ length: n(3) }, (_, i) => ({ id: `n${i}`, artikelId: 'a0', artikel: 'Artikel', menge: 1, baustelle: 'Baustelle Nord', datum: tag(i), tagDatum: tag(i), person: 'Probe Eins', ts: tag(-1), status: 'offen', eigentum: aus(['josan', 'fremd']) })) })
const eine = async (t) => (await q(`select id from public.${t} order by md5(id::text || $1) limit 1`, [String(n(1e6))]))[0]?.id
const SCHRITTE = [
  async () => {}, async () => W.query('update public.schicht_zeilen set roh = $1 where id = $2', [J(zelle()), await eine('schicht_zeilen')]), async () => W.query('update public.schichten set roh = $1 where id = $2', [J(tagRoh()), await eine('schichten')]),
  ...Array.from({ length: 4 }, () => async () => W.query("update public.schicht_zeilen z set roh = $1 from public.schichten s, public.plan_wochen w where s.id = z.schicht_id and w.id = s.woche_id and w.monday = $2 and z.zeilen_index = $3 and s.block_index = $4", [J(zelle()), aus([MO, tag(7)]), n(4), n(3)])),
  ...Array.from({ length: 3 }, () => async () => W.query('update public.schichten s set roh = $1 from public.plan_wochen w where w.id = s.woche_id and w.monday = $2 and s.wochentag = $3 and s.block_index = $4', [J(tagRoh()), MO, n(7), n(3)])),
  async () => W.query('delete from public.schicht_zeilen where id = $1', [await eine('schicht_zeilen')]), async () => W.query('update public.plan_bloecke set kasten = $1 where id = $2', [J({ t: Array(7).fill(aus(BS)) }), await eine('plan_bloecke')]),
  async () => W.query('update public.plan_wochen set deleted_at = case when deleted_at is null then now() end where id = $1', [await eine('plan_wochen')]), async () => { const w = await eine('plan_wochen'); await W.query('delete from public.schicht_zeilen where schicht_id in (select id from public.schichten where woche_id = $1 and block_index = 9)', [w]); await W.query('delete from public.schichten where woche_id = $1 and block_index = 9', [w]); await W.query('delete from public.plan_bloecke where woche_id = $1 and block_index = 9', [w]); await block(w, 9) },
  async () => setz('state:unterkunft', haeuser()), async () => setz('state:unterkunft', haeuser()), async () => setz('state:fuhrpark', fuhrpark()), async () => setz('state:fahrgemeinschaften', fahrt()), async () => setz('state:material', material()), async () => setz('state:verwaltung', { mitarbeiter: [] }),
  async () => setz(aus(['state:unterkunft', 'state:fuhrpark', 'state:material', 'state:fahrgemeinschaften']), '{kaputt'),
]
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec('create schema alt')
  const defs = [...I.matchAll(/execute \$c2alt\$([\s\S]*?)\$c2alt\$;/g)].map((x) => x[1]); defs.push((await q("select pg_get_functiondef('public.netz_plan_s90_fakten(date)'::regprocedure) d"))[0].d)
  for (const d of defs) await W.exec(d.replace(/FUNCTION public\./, 'FUNCTION alt.').replace(/public\.(netz_plan_unterkunft_fehlt|netz_plan_s90_fakten)\(/g, 'alt.$1('))
  await W.exec('set session_replication_role = replica; delete from public.schicht_zeilen; delete from public.schichten; delete from public.plan_bloecke; delete from public.plan_wochen')
  const h = (await q("select (now() at time zone 'Europe/Berlin')::date::text h, ((now() at time zone 'Europe/Berlin')::date - (extract(isodow from (now() at time zone 'Europe/Berlin')::date)::int - 1))::text m"))[0]; HEUTE = h.h; MO = h.m
  for (const [i, m] of [tag(-7), MO, tag(7)].entries()) { const w = (await q("insert into public.plan_wochen (tag, monday, rang, kopf) values ($1, $2, $3, '{}') returning id", [`w${i}`, m, i]))[0].id; for (let b = 0; b < 3; b++) await block(w, b) }
  await setz('state:unterkunft', haeuser()); await setz('state:fuhrpark', fuhrpark()); await setz('state:fahrgemeinschaften', fahrt()); await setz('state:material', material())
}, 900000)
afterAll(async () => { if (W) await W.close() })
describe('20261223649000 : gemerkt, aber dieselben Fakten', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt die Körper zurück', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); expect((await q("select to_regclass('public.netz_plan_fakten_1223') is not null t"))[0].t).toBe(true)
    await W.exec(I); const alt = await md(); expect(alt).not.toBe(neu); expect((await q("select to_regclass('public.netz_plan_fakten_1223') t, to_regprocedure('public.netz_plan_fakten_stand_1223(date)') f"))[0]).toEqual({ t: null, f: null }); await W.exec(I); expect(await md()).toBe(alt); await W.exec(M); expect(await md()).toBe(neu)
  })
  it('nach jeder Änderung dieselben Fakten ; ohne Änderung wird nicht gerechnet', async () => {
    let gemerkt = 0; const arten = new Map(), stand = async () => J(await q('select tag, am from public.netz_plan_fakten_1223'))
    for (let i = 0; i < 300; i++) {
      await aus(SCHRITTE)(); const h = z() < 0.15 ? tag(n(14) - 3) : HEUTE, a = (await q('select alt.netz_plan_server_fakten($1) f', [h]))[0].f, vor = await stand(), b = (await q('select public.netz_plan_server_fakten($1) f', [h]))[0].f
      if (h === HEUTE && vor === await stand()) gemerkt++; expect(b, `Schritt ${i}`).toEqual(a); for (const f of b) arten.set(f.typ, (arten.get(f.typ) || 0) + 1)
    }
    expect(gemerkt).toBeGreaterThan(10); expect((await q('select count(*)::int c from public.netz_plan_fakten_1223'))[0].c).toBe(1)
    for (const t of ['plan:schicht_problem', 'plan:fahrzeug_bedarf', 'plan:unterkunft_fehlt', 'plan:fahrt_nach_planaenderung', 'plan:material_nicht_bereit']) expect(arten.get(t) || 0, t).toBeGreaterThan(5)
  }, 600000)
  it('das fehlende Bett : 400 ausgeloste Wochen, Fall für Fall wie vorher', async () => {
    let faelle = 0
    for (let i = 0; i < 400; i++) {
      const w = { blocks: Array.from({ length: 1 + n(2) }, () => ({ t: Array(7).fill(aus(BS)), d: Array.from({ length: 7 }, tagRoh), p: Array.from({ length: 1 + n(4) }, () => { const c = zelle(); return Array.from({ length: 7 }, () => (z() < 0.8 ? c : zelle())) }) })) }
      const r = (await q('select alt.netz_plan_unterkunft_fehlt($1, $2, $3) a, public.netz_plan_unterkunft_fehlt($1, $2, $3) b', [J(w), MO, J(haeuser().unterkuenfte)]))[0]; expect(r.b, `Woche ${i}`).toEqual(r.a); faelle += r.a.length
    }
    expect(faelle).toBeGreaterThan(100)
  }, 300000)
  it('in einer Lesetransaktion : dieselbe Antwort, nichts geschrieben ; von aussen zu', async () => {
    await setz('state:unterkunft', haeuser()); const vor = J(await q('select stand from public.netz_plan_fakten_1223')); await W.exec('begin transaction read only'); const r = (await q('select alt.netz_plan_server_fakten($1) a, public.netz_plan_server_fakten($1) b', [HEUTE]))[0]; await W.exec('commit')
    expect(r.b).toEqual(r.a); expect(J(await q('select stand from public.netz_plan_fakten_1223'))).toBe(vor)
    const x = await q("select has_table_privilege(r, 'public.netz_plan_fakten_1223', 'select') t, has_function_privilege(r, 'public.netz_plan_fakten_stand_1223(date)', 'execute') f, has_function_privilege(r, 'public.netz_plan_fakten_merken_1223(date, text, jsonb)', 'execute') g, has_function_privilege(r, 'public.netz_plan_server_fakten_rechnen_1223(date)', 'execute') h from unnest(array['anon', 'authenticated']) r")
    for (const y of x) expect(y).toEqual({ t: false, f: false, g: false, h: false })
  })
})
