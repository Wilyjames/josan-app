// C2-VITESSE-SERVEUR (23.12.2026) — 20261223652000 : netz_eskalation_lesen merkt sich die Schutz-Urteile, solange sich nichts geändert hat, was das Urteil liest.
//  Nach jeder ausgelosten Änderung gleiche Antwort wie der alte Körper (aus der Inverse, im Schema alt). Alle Migrationen in PGlite, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'node:fs'
import { weltAufbauen, als } from '../m2-s-droits/_welt.js'
const NR = '20261223652000', DAT = `${NR}_schutz_karte_gemerkt_1223`, M = fs.readFileSync(`supabase/migrations/${DAT}.sql`, 'utf8'), I = fs.readFileSync(`supabase/rollback/${DAT}_inverse.sql`, 'utf8')
const P149 = fs.readFileSync('supabase/migrations/20261223149100_planspiel_alles_lesen_1_1223.sql', 'utf8')
let W, s = 5; const z = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, n = (k) => Math.floor(z() * k), aus = (l) => l[n(l.length)]
const q = async (sql, p) => (await W.query(sql, p)).rows, J = JSON.stringify
const md = async () => J(await q("select proname, md5(prosrc) m, proacl::text a, prosecdef, provolatile, proconfig::text c from pg_proc where proname = 'netz_eskalation_lesen'"))
const schalter = (k, w) => W.query("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w])
const TITEL = ['Fahrzeug bereitstellen', 'Rechnung schreiben', 'Lohn prüfen', 'Mahnung senden', 'Geh@lt klären', 'Bericht ablegen', 'Kunde anrufen', 'Material packen']
let ABL = [], FID = []
const eineKlasse = async () => (await q("select art, element from public.netz_schutz_klassen where element like 'probe_a%' order by md5(art || element || $1) limit 1", [String(n(1e6))]))[0]
const SCHRITTE = [
  async () => {},
  async () => { const a = aus(ABL); await W.query("update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,titel}', to_jsonb($1::text)) where id = $2 and jsonb_array_length(schritte) > 0", [aus(TITEL), a]) },
  async () => { const a = aus(ABL); await W.query("update public.tagesbericht_ablaeufe set schritte = jsonb_set(schritte, '{0,funktion_id}', to_jsonb($1::text)) where id = $2 and jsonb_array_length(schritte) > 0", [aus(FID), a]) },
  async () => W.query('update public.tagesbericht_ablaeufe set name = $1 where id = $2', [aus(TITEL) + ' ' + n(5), aus(ABL)]), async () => W.query('update public.tagesbericht_ablaeufe set archiviert_am = case when archiviert_am is null then now() end where id = $1', [aus(ABL)]),
  async () => W.query('update public.tagesbericht_funktionen set name = $1 where id = $2', [aus(TITEL), aus(FID)]),
  async () => { const k = await eineKlasse(); if (k) await W.query('update public.netz_schutz_klassen set kategorie = $1 where art = $2 and element = $3', [aus(['frei', 'geld', 'kunde', 'paie']), k.art, k.element]) },
  async () => { const k = await eineKlasse(); if (k) await W.query('delete from public.netz_schutz_klassen where art = $1 and element = $2', [k.art, k.element]) },
  async () => W.query("update public.netz_motor_einstellungen set werte = coalesce(werte, '{}') || jsonb_build_object('schutz_extra', $1::jsonb) where id = 1", [J(z() < 0.4 ? [] : [aus(ABL), aus(ABL) + '#1'])]),
  async () => schalter(aus(['netz:schutz_erweitert_1202', 'netz:echt_alles_1202', 'netz:paie_schritt_1204', 'netz:geld_stufe1_1204', 'zwilling:alle_sinne_1213', 'perf:netz_wort_memo_1221', 'perf:netz_schutz_wort_1222', 'perf:schluessel_einmal_1222']), aus(['an', 'aus'])),
]
const lesen = async (sch) => als(W, 'chefin', async () => (await q(`select ${sch}.netz_eskalation_lesen() r`))[0].r)
beforeAll(async () => {
  W = await weltAufbauen(); await W.exec('create schema alt; grant usage on schema alt to authenticated')
  await W.exec(I.match(/\$c2alt\$([\s\S]*?)\$c2alt\$/)[1].replace('FUNCTION public.', 'FUNCTION alt.'))
  await W.exec("insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing"); for (const k of ['zwilling:eskalation_1204', 'tagesbericht:modul', 'tagesbericht:ablauf']) await schalter(k, 'an')
  await W.exec('set session_replication_role = replica; insert into public.netz_motor_einstellungen (id, werte) values (1, \'{}\') on conflict (id) do nothing')
  // die Welt bringt keine Modelle mit : vierzehn erfundene, die Hälfte frei gestellt
  for (let i = 0; i < 8; i++) await W.query('insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict (id) do nothing', [`probe_f${i}`, 'Funktion ' + i, 900 + i])
  for (let i = 0; i < 14; i++) await W.query('insert into public.tagesbericht_ablaeufe (id, name, schritte) values ($1, $2, $3) on conflict (id) do nothing', [`probe_a${i}`, `Ablauf ${i}`, J(Array.from({ length: 1 + n(5) }, (_, k) => ({ nr: k + 1, funktion_id: `probe_f${n(8)}`, titel: aus(TITEL) })))])
  await W.exec("insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) select 'ablauf', a.id, 'frei', 'Probe', md5(a.name) from public.tagesbericht_ablaeufe a where a.id ~ '^probe_a[0-6]$' union all select 'schritt', a.id || '#' || (s ->> 'nr'), 'frei', 'Probe', md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')) from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s where a.id ~ '^probe_a[0-6]$' on conflict do nothing")
  ABL = Array.from({ length: 14 }, (_, i) => `probe_a${i}`); FID = Array.from({ length: 8 }, (_, i) => `probe_f${i}`)
}, 900000)
afterAll(async () => { if (W) await W.close() })
describe('20261223652000 : gemerkt, aber dieselbe Antwort', () => {
  it('die Migration sitzt, ist wiederholbar ; die Inverse gibt den Körper zurück', async () => {
    const neu = await md(); await W.exec(M); expect(await md()).toBe(neu); await W.exec(I); const alt = await md(); expect(alt).not.toBe(neu); expect((await q("select to_regclass('public.netz_schutz_karte_gemerkt_1223') t, to_regprocedure('public.netz_schutz_karte_1223(text)') f"))[0]).toEqual({ t: null, f: null }); await W.exec(I); expect(await md()).toBe(alt); await W.exec(M)
    // die Umkehr legt den Körper VOR 149100 (« Planspiel alles lesen ») zurück : danach gehört 149100 noch einmal gespielt, sonst fehlt dessen Leseweg
    expect(await md()).not.toBe(neu); await W.exec(P149); expect(await md()).toBe(neu)
  })
  it('nach jeder Änderung dieselbe Antwort ; ohne Änderung wird nicht geurteilt', async () => {
    let gemerkt = 0; const arten = new Set(), stand = async () => J(await q('select stand, am from public.netz_schutz_karte_gemerkt_1223'))
    for (let i = 0; i < 220; i++) { await aus(SCHRITTE)(); const a = await lesen('alt'), vor = await stand(), b = await lesen('public'); if (vor === await stand()) gemerkt++; expect(b, `Schritt ${i}`).toEqual(a); for (const v of Object.values(b.schutz)) arten.add(v) }
    expect(gemerkt).toBeGreaterThan(10); expect(gemerkt).toBeLessThan(140); expect(arten.size).toBeGreaterThan(3)
  }, 600000)
  it('jede der sieben Quellen erneuert die Karte, ein Leseversuch in einer Lesetransaktion schreibt nichts', async () => {
    const stand = async () => (await q('select stand s from public.netz_schutz_karte_gemerkt_1223'))[0].s
    await W.exec("insert into public.netz_echt_alles (id) values (1) on conflict (id) do nothing; insert into public.netz_steuerung_versionen (version, art, werte, stufen) values (990001, 'ausgangslage', '{}', '[]') on conflict do nothing"); await lesen('public')
    for (const t of ['tagesbericht_ablaeufe', 'tagesbericht_funktionen', 'netz_schutz_klassen', 'netz_motor_einstellungen', 'netz_echt_alles', 'netz_steuerung_versionen', "app_config where key = 'read_from'"]) {
      const vor = await stand(); await lesen('public'); expect(await stand(), t).toBe(vor); const name = t.split(' ')[0], sp = (await q("select attname a from pg_attribute where attrelid = ('public.' || $1)::regclass and attnum = 1", [name]))[0].a
      await W.exec(`update public.${name} set ${sp} = ${sp} where ctid = (select ctid from public.${t} limit 1)`); await lesen('public'); expect(await stand(), t).not.toBe(vor)
    }
    await W.exec("update public.netz_motor_einstellungen set version = version + 1"); const vor = await stand(); await W.exec('begin transaction read only'); await q('select public.netz_schutz_karte_1223(\'^[1-8]$\')'); await W.exec('commit'); expect(await stand()).toBe(vor)
  })
  it('mit dem weiten Filter (jumeau_nr_filter_setzen) : Schritt 9 erscheint, Hin und Zurück der Migration behalten den Filter', async () => {
    const W9 = '([1-9]|[1-3][0-9]|40)', src = async () => (await q("select prosrc p from pg_proc where proname = 'netz_eskalation_lesen' and pronamespace = 'public'::regnamespace"))[0].p, eng = await src()
    await W.exec('alter table public.tagesbericht_ablaeufe drop constraint tagesbericht_ablaeufe_schritte_check')   // hier zählt der Filter, nicht die Länge
    await W.query("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('probe_lang', 'Langer Ablauf', $1)", [J(Array.from({ length: 9 }, (_, k) => ({ nr: k + 1, funktion_id: 'probe_f0', titel: 'Material packen' })))])
    expect(Object.keys((await lesen('public')).schutz)).not.toContain('probe_lang#9')
    await schalter('concept:jumeau_ablaeufe_1216', 'an'); await W.exec('select public.jumeau_nr_filter_setzen(true)'); expect((await src()).split(W9).join('[1-8]')).toBe(eng); expect(Object.keys((await lesen('public')).schutz)).toContain('probe_lang#9')
    const weit = await src(); await W.exec(I); expect(await src()).toContain(W9); expect(await src()).not.toContain('20261223652000'); expect(Object.keys((await lesen('public')).schutz)).toContain('probe_lang#9'); await W.exec(M); await W.exec(P149); expect(await src()).toBe(weit)
    await W.exec('select public.jumeau_nr_filter_setzen(false)'); expect(await src()).toBe(eng); expect(Object.keys((await lesen('public')).schutz)).not.toContain('probe_lang#9')
  })
  it('die Rechte bleiben : andere Profile werden weiter abgewiesen ; der Merker ist von aussen zu', async () => {
    for (const p of ['ma', 'teamleiter', 'lohn']) { const c = async (sch) => als(W, p, () => q(`select ${sch}.netz_eskalation_lesen()`)).then(() => '', (e) => e.code); const b = await c('public'); expect(b, p).toBe(await c('alt')); expect(b, p).not.toBe('') }
    expect(await q("select has_table_privilege(r, 'public.netz_schutz_karte_gemerkt_1223', 'select') t, has_function_privilege(r, 'public.netz_schutz_karte_1223(text)', 'execute') f from unnest(array['anon', 'authenticated']) r")).toEqual([{ t: false, f: false }, { t: false, f: false }])
  })
})
