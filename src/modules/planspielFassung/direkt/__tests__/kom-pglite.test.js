// ============================================================
//  Bauer „kom“ (Z_kom) sur l'arbre ENTIER des migrations, données INVENTÉES.
//   ① égalité avec le script d'origine sur trois mondes (semaine courante, passage d'année, vieux retards) ;
//   ② monde vide : null et 0 comptés, rien d'inventé ; règle et type inconnus gardés ;
//   ③ droits : hors direction « warn » et « meld » null avec la raison ; hors bureau 42501 ; ni nom, ni texte, ni paie ; rien n'est écrit ;
//   ④ pose ×2, inverse ×2 ; sans la porte, le Bauer échoue (« nicht gelesen »).
// ============================================================
import fs from 'node:fs'; import path from 'node:path'; import process from 'node:process'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, KONTEN } from '../../../../__tests__/m2-s-droits/_welt.js'
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'
import { teil, NICHT_SICHTBAR } from '../bauer/kom.js'
import { ursprung } from './ursprung/komUrsprung.js'

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8'), J = JSON.stringify
const MIG = lies('supabase/migrations/20261222188000_planspiel_kom_lesen_1223.sql'), INV = lies('supabase/rollback/20261222188000_planspiel_kom_lesen_1223_inverse.sql')
const TAG = 86400000, iso = (ms) => new Date(ms).toISOString(), tag = (ms) => iso(ms).slice(0, 10)
let W; const q = async (sql, p) => (await W.query(sql, p)).rows
const als = async (k, sql, p) => {
  await W.exec('begin')
  try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: 'authenticated' })]); await W.exec('set local role authenticated'); const r = await q(sql, p); await W.exec('commit'); return { data: r, error: null } } catch (e) { await W.exec('rollback'); return { data: null, error: { code: e.code, message: e.message } } }
}
const roh = (k, name) => als(k, `select public.${name}() r`).then((a) => (a.error ? a : { data: a.data[0].r, error: null }))
const client = (k) => ({ rpc: (name) => roh(k, name),
  from: (t) => { const o = [], b = { select: (s) => { b.s = s; return b }, order: (x) => { o.push(x); return b }, range: (von, bis) => als(k, `select to_jsonb(x) j from (select ${b.s} from public.${t} order by ${o.join(',')} offset ${von} limit ${bis - von + 1}) x`).then((a) => (a.error ? a : { data: a.data.map((z) => z.j), error: null })) }; return b } })
const bauen = async (k, jetzt) => { const K = kontextNeu({ sb: client(k), jetzt, profil: k }), { bericht } = await laufen(K, [teil]); return { K, b: bericht[0], z: K.werte.get('Z_kom') } }

const TAB = ['zwilling_fakt_klingel', 'zwilling_fakten', 'zwilling_kette_woche_verlauf', 'zwilling_kette_woche', 'zwilling_prognose_woche', 'n3_prognose_ist', 'notifications']
const leeren = async () => { await W.exec('set session_replication_role = replica'); for (const t of TAB) await W.exec(`delete from public.${t}`); await W.exec('set session_replication_role = origin') }
const rein = async (t, zeilen) => { if (zeilen.length) await q(`insert into public.${t} (${Object.keys(zeilen[0]).join(',')}) select ${Object.keys(zeilen[0]).join(',')} from jsonb_populate_recordset(null::public.${t}, $1::jsonb)`, [J(zeilen)]) }
const REGELN = ['rechnung_fehlt', 'frist_droht', 'ln_fehlt', 'schicht_offen', 'beleg_fehlt', 'nachweis_laeuft_ab'], ARTEN = ['zuweisung_status', 'kraftstoff_freigabe', 'antrag_neu', 'fz_tuev', 'ma_absage']
/** Un monde inventé, reproductible : `saat` change tout. */
async function welt(jetzt, saat, n) {
  let s = saat; const z = () => ((s = (s * 48271) % 2147483647) / 2147483647), wahl = (l) => l[Math.floor(z() * l.length)], oder = (p, a, b = null) => (z() < p ? a() : b)
  const K = kontextNeu({ jetzt }), mo = Date.parse(K.montag + 'T12:00:00Z'), konten = ['chefin', 'teamleiter', 'qm'].map((k) => KONTEN[k].sub)
  await leeren(); await W.exec('set session_replication_role = replica')
  const kette = [], fest = [], verlauf = [], n3 = []
  for (let w = 6; w >= 1; w--) for (let g = 1; g <= 7; g++) { const am = mo - (w - 1) * 7 * TAG + z() * TAG; kette.push({ montag: tag(mo - w * 7 * TAG), glied: g, stunden: oder(0.85, () => Math.round(z() * 9000) / 10), geschrieben_am: iso(am) }); if (z() < 0.2) verlauf.push({ montag: tag(mo - w * 7 * TAG), glied: g, vorher: oder(0.8, () => Math.round(z() * 900)), nachher: Math.round(z() * 900), am: iso(am + z() * 5 * TAG), grund: 'erfunden' }) }
  for (let w = -3; w <= 1; w++) for (let g = 1; g <= 3; g++) fest.push({ montag: tag(mo + w * 7 * TAG), glied: g, stunden: Math.round(z() * 9000) / 10, geschrieben_am: iso(mo + (w * 7 - 5) * TAG) })
  for (let w = -2; w <= 3; w++) for (const art of ['abdeckung', 'abwesenheit']) for (let d = 3; d >= 1; d--) { const m = tag(mo + w * 7 * TAG), kk = kontextNeu({ jetzt: Date.parse(m + 'T12:00:00Z') })
    n3.push({ iso_jahr: +tag(mo + (w * 7 + 3) * TAG).slice(0, 4), kw: kk.kw, art, genommen_am: tag(mo + (w * 7 - d * 2) * TAG), montag: m, werte: art === 'abdeckung' ? { bedarf: Math.round(z() * 90), kapazitaet: Math.round(z() * 90), defizit: Math.round(z() * 9), ...(z() < 0.5 ? { unsicher: 2 } : {}) } : { sicher: { personen: Math.round(z() * 5), tage: Math.round(z() * 20) }, ...(z() < 0.6 ? { moeglich: { personen: 1, tage: 3 } } : {}), schichten: Math.round(z() * 9) } }) }
  const fakten = [], klingel = [], meld = []
  for (let i = 0; i < n; i++) { const am = jetzt - z() * 11 * TAG, offen = z() < 0.6, lohn = i % 40 === 7
    fakten.push({ id: `netz:erfunden:${i}`, quelle: 'netz', herkunft: z() < 0.3 ? 'vorausblick' : 'netz', regel: lohn ? 'lohn_offen' : wahl(REGELN), titel: 'Geheimer Titel ' + i, offen, ende: offen ? null : wahl(['geschlossen', 'nicht_mehr_gemeldet', null]), frist: oder(0.8, () => tag(jetzt + (z() * 14 - 9) * TAG)), erste_am: iso(am), letzte_am: iso(am), geschlossen_am: offen ? null : iso(am + z() * 3 * TAG) })
    for (const p of konten) if (z() < 0.5) klingel.push({ fakt_id: `netz:erfunden:${i}`, profil_id: p, am: iso(am + z() * 4e6) }) }
  for (let i = 0; i < n * 4; i++) { const am = jetzt - z() * 13 * TAG, t = i % 50 === 3 ? 'vorschuss_neu' : i % 50 === 9 ? 'chat_nachricht' : wahl(ARTEN)
    meld.push({ empfaenger_id: wahl(konten), typ: t, prioritaet: wahl(['info', 'info', 'wichtig', 'kritisch']), titel: 'Geheimer Titel', text: 'Geheimer Text', gelesen_am: oder(0.3, () => iso(am + z() * 2 * TAG)), zurueckgezogen_am: oder(0.2, () => iso(am + z() * TAG)), bestaetigt_am: oder(0.05, () => iso(am + 5e6)), abgelehnt_am: oder(0.05, () => iso(am + 5e6)), deadline: oder(0.1, () => iso(am + TAG)), created_at: iso(am) }) }
  await rein('zwilling_kette_woche', kette); await rein('zwilling_kette_woche_verlauf', verlauf); await rein('zwilling_prognose_woche', fest); await rein('n3_prognose_ist', n3); await rein('zwilling_fakten', fakten); await rein('zwilling_fakt_klingel', klingel); await rein('notifications', meld.map((m, i) => ({ id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, ...m })))
  await W.exec('set session_replication_role = origin')
  // les tables brutes, comme le script d'origine les lisait (même ordre de lignes ; à égalité de nombre, l'urgence la plus forte d'abord)
  const T = async (sql) => (await q(`select to_jsonb(x) j from (${sql}) x`)).map((r) => r.j)
  const dateien = { 'zwilling_kette_woche.json': await T('select * from public.zwilling_kette_woche'), 'zwilling_kette_woche_verlauf.json': await T('select * from public.zwilling_kette_woche_verlauf'), 'zwilling_prognose_woche.json': await T('select * from public.zwilling_prognose_woche'), 'n3_prognose_ist.json': await T('select * from public.n3_prognose_ist order by montag, art, genommen_am'),
    'zwilling_fakten.json': await T('select * from public.zwilling_fakten'), 'zwilling_fakt_klingel.json': await T('select * from public.zwilling_fakt_klingel'), '_meldungen.json': await T("select * from public.notifications order by typ, array_position(array['kritisch','wichtig','info'], prioritaet::text)") }
  const seit = (await q("select min((erste_am at time zone 'Europe/Berlin')::date)::text t from public.zwilling_fakten where regel !~ 'lohn'"))[0].t
  return ursprung({ dateien, STAND: iso(jetzt), HEUTE: K.heute, MONTAG_HEUTE: K.montag, ANLAUF: tag(Date.parse(seit + 'T12:00:00Z') + 2 * TAG) })
}

beforeAll(async () => { W = await weltAufbauen(); await W.exec(MIG); await W.exec(MIG) }, 600000)
afterAll(async () => { if (W) await W.close() })

// Les noms viennent depuis h97b d'une seule source (signalName.js) ; le script d'origine garde les anciens mots. Ces trois mots seuls changent, nommés ici ; tous les nombres restent comparés.
const NAMEN_NEU = { 'TÜV wird fällig': 'TÜV läuft ab oder ist abgelaufen', 'Leistungsnachweis fehlt': 'LN fehlt', 'Beleg fehlt': 'Tankbeleg fehlt noch' }
const mitNamen = (soll) => { let n = 0; const r = JSON.parse(J(soll), (_k, v) => (Object.hasOwn(NAMEN_NEU, v) ? (n++, NAMEN_NEU[v]) : v)); expect(n).toBeGreaterThan(0); return r }

describe('Bauer kom · Z_kom', () => {
  it.each([['Dienstag, laufende Woche', Date.UTC(2026, 11, 22, 13, 3), 11, 400], ['Neujahrsnacht, KW 53', Date.UTC(2026, 11, 31, 23, 30), 77, 120], ['Sommerzeit, Sonntagabend', Date.UTC(2027, 5, 27, 22, 10), 4242, 60]])('① dieselben Werte wie das Ursprungsskript: %s', async (_n, jetzt, saat, n) => {
    const soll = mitNamen(await welt(jetzt, saat, n)), { b, z } = await bauen('chefin', jetzt)
    expect(b.grund).toBeUndefined(); const { dat, nichtGelesen, ...ist } = z
    expect(dat).toBeNull(); expect(nichtGelesen).toEqual({}); expect(ist).toEqual(soll); expect(Object.keys(ist)).toEqual(Object.keys(soll)); expect(ist.warn.n).toBeGreaterThan(50); expect(ist.meld.arten.length).toBe(5)
    console.log(`kom · ${_n} : ${b.ms} ms, ${Math.round(J(z).length / 1024)} KB`)
  }, 60000)
  it('② Unbekannte Regel und Art behalten ihren Code; ein leerer Stand erfindet nichts', async () => {
    const jetzt = Date.UTC(2026, 11, 22, 13, 3)
    await q("update public.zwilling_fakten set regel = 'ganz_neu' where id = 'netz:erfunden:1'"); await q("update public.notifications set typ = 'art_von_morgen' where typ = 'fz_tuev'")
    let { z } = await bauen('chefin', jetzt); expect(z.warn.regeln.map((r) => r[0])).toContain('Weitere Art: ganz neu'); expect(z.meld.arten.map((r) => r[0])).toContain('Weitere Art: art von morgen')
    await leeren(); ({ z } = await bauen('chefin', jetzt))
    expect(z).toMatchObject({ kette: [], erst: {}, korr: [], fest: [], n3: { n: 0, von: null, bis: null, reihen: [] }, warn: { n: 0, seit: null, medStd: null, regeln: [] }, meld: { n: 0, von: null, medStd: null, arten: [] } })
  })
  it('② b mehr als 1000 Aufnahmen: jede Zeile genau einmal, mit dem Socle von heute und von morgen', async () => {
    const jetzt = Date.UTC(2026, 11, 22, 13, 3), zeilen = Array.from({ length: 1205 }, (_, i) => { const m = tag(Date.UTC(2025, 0, 6) + Math.floor(i / 14) * 7 * TAG), kk = kontextNeu({ jetzt: Date.parse(m + 'T12:00:00Z') }); return { iso_jahr: 2025, kw: kk.kw, art: i % 2 ? 'abdeckung' : 'abwesenheit', genommen_am: tag(Date.parse(m + 'T12:00:00Z') - (1 + (i % 14 >> 1)) * TAG), montag: m, werte: {} } })
    await leeren(); await rein('n3_prognose_ist', zeilen); const { z } = await bauen('chefin', jetzt)
    expect(z.nichtGelesen).toEqual({}); expect(z.n3.n).toBe(1205); expect(new Set(z.n3.reihen.flatMap((r) => r[4].map((x) => r[0] + r[2] + x[0]))).size).toBe(1205)
  })
  it('② c ein leeres oder ungültiges Datum: nur diese Zeile ist „nicht gelesen“, der Rest von kom lebt', async () => {
    const jetzt = Date.UTC(2026, 11, 22, 13, 3); await welt(jetzt, 5, 60); const gut = (await bauen('chefin', jetzt)).z
    // aus der echten Datenbank: „infinity“ ist dort ein erlaubtes Datum
    await q("update public.zwilling_fakten set erste_am = 'infinity' where id = 'netz:erfunden:1'"); await q("update public.zwilling_fakten set frist = 'infinity' where id = 'netz:erfunden:2'")
    let { b, z } = await bauen('chefin', jetzt); expect(b.zustand).toBe('fertig'); expect(z.warn.n).toBe(gut.warn.n - 2); expect(z.warn.seit).toMatch(/^2026-12-/)
    expect(z.nichtGelesen).toEqual({ warn: 'nicht gelesen: 2 Zeilen mit leerem oder ungültigem Datum' }); for (const k of ['kette', 'erst', 'korr', 'fest', 'lernen', 'n3', 'meld']) expect(z[k]).toEqual(gut[k])
    // jede Art von Zeile, jede schlechte Form ; auch als Zeitpunkt gelieferte Tage (so lieferte eine Bank die Spalte `date`)
    await welt(jetzt, 5, 60)
    for (const schlecht of [null, '', 'infinity', '2026-02-31', '2026-12-28T00:00:00.000Z', 'morgen']) {
      const C = client('chefin'), sb = { rpc: async (n) => { const a = await C.rpc(n), d = structuredClone(a.data); d.kette[0][0] = schlecht; d.korr[0][0] = schlecht; d.fest[0][0] = schlecht; d.fakten[0][5] = schlecht === '2026-12-28T00:00:00.000Z' ? null : schlecht; d.meldungen.alle.von = schlecht === '2026-12-28T00:00:00.000Z' ? null : schlecht; return { data: d, error: null } },
        from: (t) => { const x = C.from(t), alt = x.range; x.range = async (...w) => { const a = await alt(...w); return a.data && a.data.length ? { ...a, data: a.data.map((y, i) => (i ? y : { ...y, montag: schlecht })) } : a }; return x } }
      const K = kontextNeu({ sb, jetzt, profil: 'chefin' }), { bericht } = await laufen(K, [teil]), k = K.werte.get('Z_kom'); expect(bericht[0].grund, String(schlecht)).toBeUndefined()
      const eine = 'nicht gelesen: 1 Zeile mit leerem oder ungültigem Datum'; expect(k.nichtGelesen).toEqual({ kette: eine, korr: eine, fest: eine, n3: eine, warn: eine, meld: 'nicht gelesen: Zeitraum der Mitteilungen' })
      expect([k.kette.length, k.korr.length, k.fest.length, k.n3.n, k.warn.n]).toEqual([gut.kette.length - 1, gut.korr.length - 1, gut.fest.length - 1, gut.n3.n - 1, gut.warn.n - 1]); expect(k.meld).toEqual({ ...gut.meld, von: null }); expect(J(k)).not.toMatch(/1970|infinity|NaN/)
    }
  })
  it('③ Rechte: das Büro sieht die Kette, nur die Leitung die Zähler; keine Namen, Texte oder Lohnzeilen; nichts wird geschrieben', async () => {
    const jetzt = Date.UTC(2026, 11, 22, 13, 3); await welt(jetzt, 5, 60)
    const stand = async () => J(await Promise.all(TAB.map((t) => q(`select count(*)::int n, md5(string_agg(x::text, '|' order by x::text)) h from public.${t} x`)))), vorher = await stand()
    const chef = await roh('chefin', 'planspiel_kom_lesen'); expect(J(chef.data)).not.toMatch(/Geheim|lohn_offen|vorschuss|[0-9a-f]{8}-[0-9a-f]{4}-/); expect(chef.data.lohn_aussen).toBe(true)
    const { z } = await bauen('teamleiter', jetzt); expect(z.kette.length).toBe(42); expect(z.warn).toBeNull(); expect(z.meld).toBeNull(); expect(z.nichtGelesen).toMatchObject({ warn: NICHT_SICHTBAR, meld: NICHT_SICHTBAR })
    for (const k of ['ma', 'inaktiv']) expect((await roh(k, 'planspiel_kom_lesen')).error.code).toBe('42501')
    expect(await stand()).toBe(vorher)
    expect((await q("select has_function_privilege('anon', 'public.planspiel_kom_lesen()', 'execute') a"))[0].a).toBe(false)
  })
  it('④ Rückweg zweimal: ohne die Tür ist Z_kom nicht da, statt leer', async () => {
    await W.exec(INV); await W.exec(INV); const { b, K } = await bauen('chefin', Date.UTC(2026, 11, 22, 13, 3))
    expect(b.zustand).toBe('fehler'); expect(b.grund).toMatch(/planspiel_kom_lesen/); expect(K.werte.has('Z_kom')).toBe(false); await W.exec(MIG)
  })
})
