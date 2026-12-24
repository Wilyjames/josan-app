// Les relances retirées (L13) sur l'arbre ENTIER des migrations, données INVENTÉES : totaux par jour de Berlin, direction seule, ni paie ni identité, rien d'écrit, pose ×2, inverse ×2.
import fs from 'node:fs'; import path from 'node:path'; import process from 'node:process'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
import { rueckzugBereinigen } from '../../../planspiel1215/host/KanalOrt1221.jsx'

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8'), NAME = '20261223030000_v2_erinnerungen_zurueckgezogen_1223'
const MIG = lies(`supabase/migrations/${NAME}.sql`), INV = lies(`supabase/rollback/${NAME}_inverse.sql`)
let W; const q = async (sql, p) => (await W.query(sql, p)).rows
const ruf = async (k, von, bis) => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: 'authenticated' })]); await W.exec('set local role authenticated'); const r = await q('select tag::text, anzahl from public.v2_erinnerungen_zurueckgezogen($1::date, $2::date)', [von, bis]); await W.exec('commit'); return { data: r } } catch (e) { await W.exec('rollback'); return { code: e.code } }
}
const stand = async () => (await q("select count(*)::int n, md5(string_agg(x::text, '|' order by x::text)) h from public.notifications x"))[0]

beforeAll(async () => {
  W = await weltAufbauen()
  // 20261223030100 pose le texte de la production (d'autres colonnes) : son retour d'abord, ce banc juge le fichier de 20261223030000
  await W.exec(lies('supabase/rollback/20261223030100_v2_erinnerungen_wie_produktion_1224_inverse.sql'))
  await W.exec(MIG); await W.exec(MIG); await W.exec('set session_replication_role = replica'); await W.exec('delete from public.notifications')
  const Z = [['bestaetigung_erinnerung', '2026-12-20T22:59:00Z'], ['bestaetigung_erinnerung', '2026-12-20T23:01:00Z'], ['tagesbericht_erinnerung', '2026-12-21T12:00:00Z'], ['bestaetigung_erinnerung', null],
    ['lohn_erinnerung', '2026-12-21T12:00:00Z'], ['vorschuss_erinnerung', '2026-12-21T12:00:00Z'], ['chat_nachricht', '2026-12-21T12:00:00Z'], ['bestaetigung_erinnerung', '2026-12-22T23:00:00Z']]
  for (const [i, [typ, am]] of Z.entries()) await q("insert into public.notifications (id, empfaenger_id, typ, titel, text, zurueckgezogen_am) values ($1, $2, $3, 'Geheimer Titel', 'Geheimer Text', $4)", [`00000000-0000-4000-8000-00000000000${i}`, KONTEN.chefin.sub, typ, am])
  await W.exec('set session_replication_role = origin')
}, 600000)
afterAll(async () => { if (W) await W.close() })

describe('v2_erinnerungen_zurueckgezogen', () => {
  it('zählt je Tag in Berlin, nur Erinnerungen, ohne Lohn; der Leser der App versteht die Antwort', async () => {
    const vor = await stand(), { data } = await ruf('chefin', '2026-12-20', '2026-12-22')
    expect(data).toEqual([{ tag: '2026-12-20', anzahl: 1 }, { tag: '2026-12-21', anzahl: 2 }]); expect(await stand()).toEqual(vor)
    const r = rueckzugBereinigen(data); expect(r.gelesen).toBe(true); expect(r.zeilen.map((z) => z.anzahl).sort()).toEqual([1, 2])
    expect((await ruf('chefin', '2026-12-01', '2026-12-05')).data).toEqual([])
  })
  it('nur die Leitung; ein unmöglicher Zeitraum wird abgelehnt', async () => {
    for (const k of ['teamleiter', 'ma', 'inaktiv']) expect((await ruf(k, '2026-12-20', '2026-12-22')).code, k).toBe('42501')
    expect((await ruf('chefin', '2026-12-22', '2026-12-20')).code).toBe('22023'); expect((await ruf('chefin', null, '2026-12-20')).code).toBe('22023')
    expect((await q("select has_function_privilege('anon', 'public.v2_erinnerungen_zurueckgezogen(date,date)', 'execute') a"))[0].a).toBe(false)
  })
  it('Rückweg zweimal: die Tür ist weg', async () => { await W.exec(INV); await W.exec(INV); expect((await ruf('chefin', '2026-12-20', '2026-12-22')).code).toBe('42883') })
})
