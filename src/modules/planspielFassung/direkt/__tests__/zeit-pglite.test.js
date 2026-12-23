// ============================================================
//  planspiel_zeit_lesen_1223 sur l'arbre ENTIER des migrations, données INVENTÉES.
//   ① un compte de la direction reçoit des comptes justes, sans nom, sans motif ; rien n'est écrit ;
//   ② chaque profil : une part est null exactement quand la table lui est refusée, jamais un faux 0 ;
//   ③ hors bureau (Mitarbeiter, compte désactivé, sans profil, anonyme) : refus ;
//   ④ pose ×2, inverse ×2.
// ============================================================
import fs from 'node:fs'; import path from 'node:path'; import process from 'node:process'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN, DROLES } from '../../../../__tests__/m2-s-droits/_welt.js'

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8'), J = JSON.stringify
const MIG = lies('supabase/migrations/20261222188200_planspiel_zeit_lesen_1223.sql'), INV = lies('supabase/rollback/20261222188200_planspiel_zeit_lesen_1223_inverse.sql')
let W; const q = async (sql, p) => (await W.query(sql, p)).rows
const als = async (k, sql) => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [J(k === 'anon' ? { role: 'anon' } : { sub: KONTEN[k].sub, role: 'authenticated' })]); await W.exec(`set local role ${k === 'anon' ? 'anon' : 'authenticated'}`); const r = await q(sql); await W.exec('commit'); return { r, code: null } } catch (e) { await W.exec('rollback'); return { r: null, code: e.code } }
}
const zeit = async (k) => { const a = await als(k, "select public.planspiel_zeit_lesen_1223('2026-12-27') r"); return { z: a.r && a.r[0].r, code: a.code } }
const fuell = async (t, zeilen) => { for (const z of zeilen) await q(`insert into public.${t} (${Object.keys(z).join(',')}) select ${Object.keys(z).join(',')} from jsonb_populate_record(null::public.${t}, $1::jsonb)`, [J(z)]) }
const U = (n) => `00000000-0000-4000-8000-00002222000${n}`

beforeAll(async () => {
  W = await weltAufbauen(); await W.exec(MIG); await W.exec(MIG); await W.exec('set session_replication_role = replica')
  for (const t of ['schicht_zeilen', 'schichten', 'ist_zeiten', 'kraftstoff_kv_eintraege']) await W.exec(`delete from public.${t}`)
  const s = { woche_id: U(9), block_id: U(8), baustelle_id: U(7), block_index: 0, wochentag: 1, datum: '2026-12-08', uhrzeit_text: '07:00 - 15:00', status: 'geplant', belegt: true, created_at: '2026-12-01T23:30:00Z', updated_at: '2026-12-10T08:00:00Z' }
  await fuell('schichten', [{ ...s, id: U(1) }, { ...s, id: U(2), wochentag: 2 }, { ...s, id: U(3), wochentag: 3, belegt: false }, { ...s, id: U(4), wochentag: 4, datum: '2027-01-05' }])
  const l = { created_at: '2026-12-01T10:00:00Z', updated_at: '2026-12-15T10:00:00Z' }
  await fuell('schicht_zeilen', [{ ...l, id: U(1), schicht_id: U(1), zeilen_index: 0, gemeldet_name: 'Geheime Person', abgerechnet_name: '' }, { ...l, id: U(2), schicht_id: U(1), zeilen_index: 1, gemeldet_name: ' Kein   Bestellung ', abgerechnet_name: null }])
  await fuell('ist_zeiten', [{ id: U(1), woche_tag: '07.12-13.12.26', block_idx: 0, tag_idx: 1, pos_idx: 0, ma_name: 'Geheime Person', von: '07:00', bis: '15:00', status: 'ok', motiv: 'Geheimer Grund', plan_minuten: 450, gemeldet_am: '2026-12-08T16:00:00Z', created_at: '2026-12-08T16:00:00Z', updated_at: '2026-12-09T16:00:00Z' }])
  await fuell('kraftstoff_kv_eintraege', [{ quelle: 'state:fuelreq', teil: 'anfragen', eintrag_id: 'f1', daten: { grund: 'Geheimer Grund' }, updated_at: '2026-12-12T10:00:00Z' }, { quelle: 'state:fuelreq', teil: 'belege', eintrag_id: 'f1', daten: {}, updated_at: '2026-12-20T10:00:00Z' }, { quelle: 'state:tankbelegzuordnung', eintrag_id: 'b1', daten: { ts: 5, name: 'Geheim' }, updated_at: '2026-12-12T10:00:00Z' }])
  await W.exec('set session_replication_role = origin')
}, 600000)
afterAll(async () => { if (W) await W.close() })

describe('planspiel_zeit_lesen_1223', () => {
  it('① Direktion: gezählt, in Berliner Tagen, ohne Namen und Gründe; nichts geschrieben', async () => {
    const vor = await q('select (select count(*) from public.schichten) a, (select max(updated_at) from public.ist_zeiten) b, (select count(*) from public.kraftstoff_kv_eintraege) c'), { z } = await zeit('chefin')
    expect(z.darf).toEqual({ plan: true, ist: true, tank: true, belege: true, bett: true })
    expect(z.plan).toEqual([['2026-12-08', '07:00 - 15:00', 'geplant', 0, '2026-12-02', '2026-12-10', '2026-12-10', 1], ['2026-12-08', '07:00 - 15:00', 'geplant', 1, '2026-12-02', '2026-12-10', '2026-12-15', 1]])   // libre et trop loin : pas comptées ; 23:30Z = le 02.12. à Berlin
    expect(z.ist).toEqual([['07.12-13.12.26', '07:00', '15:00', 'ok', '2026-12-09', 450, 1]]); expect(z.gemeldet).toEqual(['2026-12-08', '2026-12-08']); expect(z.tank).toEqual({ f1: '2026-12-12' }); expect(J(z)).not.toMatch(/Geheim/)
    expect(await q('select (select count(*) from public.schichten) a, (select max(updated_at) from public.ist_zeiten) b, (select count(*) from public.kraftstoff_kv_eintraege) c')).toEqual(vor)
    expect((await q("select provolatile v, prosecdef d from pg_proc where proname = 'planspiel_zeit_lesen_1223'"))[0]).toEqual({ v: 's', d: false })
  })
  it('② jedes Profil: null genau dort, wo die Tabelle ihm nichts zeigt, nie eine falsche 0', async () => {
    const bild = {}
    for (const p of DROLES) {
      const { z, code } = await zeit(p); expect(code, p).toBe(null)
      const sieht = async (t) => { const a = await als(p, `select count(*)::int n from public.${t}`); return !!a.r && a.r[0].n > 0 }
      expect([p, 'plan', z.plan ? z.plan.length > 0 : null]).toEqual([p, 'plan', (await sieht('schichten')) ? true : null]); expect([p, 'ist', z.ist ? z.ist.length > 0 : null]).toEqual([p, 'ist', (await sieht('ist_zeiten')) ? true : null])
      const kv = await als(p, "select quelle from public.kraftstoff_kv_eintraege"), hat = (n) => !!kv.r && kv.r.some((x) => x.quelle === n)
      expect([p, 'tank', z.tank ? Object.keys(z.tank).length > 0 : null]).toEqual([p, 'tank', hat('state:fuelreq') ? true : null]); expect([p, 'belege', z.darf.belege]).toEqual([p, 'belege', hat('state:tankbelegzuordnung')])
      bild[p] = Object.entries(z.darf).filter(([, v]) => !v).map(([k]) => k).join(',')
    }
    expect(Object.keys(bild)).toHaveLength(15); console.warn('gesperrt je Profil:', J(bild))
  }, 120000)
  it('③ außerhalb des Büros: Ablehnung', async () => { for (const k of ['ma', 'inaktiv', 'ohne', 'anon']) expect([k, (await zeit(k)).code]).toEqual([k, '42501']) })
  it('④ die Umkehr nimmt die Funktion weg, zweimal ohne Fehler; danach wieder gesetzt', async () => {
    await W.exec(INV); await W.exec(INV); expect((await zeit('chefin')).code).toBe('42883'); await W.exec(MIG); expect((await zeit('chefin')).z.ist).toHaveLength(1)
  })
})
