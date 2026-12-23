// ============================================================
//  C2-KONZEPT-RECHTE · 23.12.2026 — LE PASSAGE DU DIRECT, SOUS CHAQUE PROFIL. Monde INVENTÉ (PGlite, toutes les migrations, RLS), aucun réseau.
//  Joue tous les Teile et Bauer présents (direkt/teile, direkt/bauer) avec la session du profil et dit : fertig / verborgen / fehler, ce qui est
//  caché, les fonctions refusées, les accès à une source de paie, et CE QUI A ÉCRIT (la base compte ses transactions : une lecture n'en ouvre aucune).
//    node scripts/planspiel-direkt-1223/profile.mjs [--profile chefin,fuhrpark] [--karte CLES.tsv] [--json sortie.json] [--welt monde.tar] [--pakete dossier]
//  --pakete : écrit d1, d2, d3 de chaque profil, tels que l'hôte les enverrait (pour ouvrir la page avec).
//  Un profil = un processus : les caches de l'app ne passent pas d'un compte à l'autre.
// ============================================================
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ICH = fileURLToPath(import.meta.url), WURZEL = path.resolve(path.dirname(ICH), '../..'), arg = (n, d = null) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d }
process.chdir(WURZEL)
const ALLE = ['chefin', 'master', 'teamleiter', 'einsatzleiter', 'statistiker', 'projektmanager', 'lnb', 'qm', 'verwaltung', 'lohn', 'kraftstoff', 'fuhrpark', 'material', 'unterkunft', 'fahrgemeinschaft']
const { PGlite } = await import('@electric-sql/pglite'), { pgcrypto } = await import('@electric-sql/pglite/contrib/pgcrypto')
const welt = arg('welt', path.join(os.tmpdir(), `planspiel-direkt-welt-${new Date().toISOString().slice(0, 10)}.tar`))

if (!arg('ein')) {
  if (!fs.existsSync(welt)) {
    const { weltBauen, KONTEN, LESETUER_STAGING } = await import('../r33/boot-bank/welt.mjs'), { wocheBauen } = await import('../planspiel-abnahme-1222/woche.mjs')
    const { db, tags } = await weltBauen({ log: (s) => console.error('[welt]', s), lesetuer: LESETUER_STAGING }); await wocheBauen(db, { tags, konten: KONTEN })
    if (arg('karte')) { const { kartelesen } = await import('../planspiel-abnahme-1222/bank.mjs'); await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(kartelesen(arg('karte')))]) }
    fs.writeFileSync(welt, Buffer.from(await (await db.dumpDataDir('none')).arrayBuffer())); await db.close()
  }
  const aus = []
  for (const p of (arg('profile') || ALLE.join(',')).split(',')) {
    const r = spawnSync(process.execPath, [ICH, '--ein', p, '--welt', welt, ...(arg('pakete') ? ['--pakete', path.resolve(arg('pakete'))] : [])], { encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, TZ: 'Europe/Berlin' } }), z = r.stdout.split('\n').find((l) => l.startsWith('ERGEBNIS '))
    if (!z) { console.log(p, 'KEIN ERGEBNIS', r.stderr.slice(-600)); aus.push({ profil: p, zustand: 'kein Ergebnis' }); continue }
    const e = JSON.parse(z.slice(9)); aus.push(e); const je = (s) => e.bericht.filter((b) => b.zustand === s)
    console.log(`${p.padEnd(17)} fertig ${je('fertig').length} · verborgen ${je('verborgen').length} · aus ${je('aus').length} · fehler ${je('fehler').length} · ausgelassen ${je('ausgelassen').length} · ${e.ms} ms · Paie ${e.paie.length ? e.paie.join(' + ') : 'keine'} · schreibt: ${Object.keys(e.schreibt).join(', ') || 'nichts'}`)
    if (e.paket) console.log(`    Paket: ${e.paket.fehlt.length ? 'NICHT GESENDET, es fehlt ' + e.paket.fehlt.join(', ') : 'vollständig'} · Beträge roh ${e.paket.euroRoh}, gesendet ${e.paket.euroGesendet ?? 'nicht geprüft'} · Häuser mit „nicht gelesen“: ${Object.entries(e.paket.ng).map(([h, l]) => `${h} (${l.join(' / ')})`).join('; ') || 'keine'}`)
    for (const s of e.rechte.saetze) console.log('    ' + s); for (const b of [...je('fehler'), ...je('ausgelassen')]) console.log(`    ${b.zustand} ${b.name}: ${b.grund}`)
  }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(aus, null, 1))
  process.exit(0)
}

// ---- un profil ----
Object.assign(process.env, { VITE_SUPABASE_URL_STAGING: 'https://bank.supabase.co', VITE_SUPABASE_KEY_STAGING: 'sb_publishable_bank', VITE_SUPABASE_URL_PRODUKTION: 'http://127.0.0.1:9', VITE_SUPABASE_KEY_PRODUKTION: 'bidon', VITE_SUPABASE_URL: 'https://bank.supabase.co', VITE_SUPABASE_ANON_KEY: 'sb_publishable_bank' })
const { KONTEN, PASSWORT } = await import('../r33/boot-bank/welt.mjs'), { PgRest } = await import('../r33/boot-bank/pgrest.mjs')
const db = new PGlite({ extensions: { pgcrypto }, loadDataDir: new Blob([fs.readFileSync(welt)]) }); await db.waitReady
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k]))), rufe = []; let hoert = false, kette = Promise.resolve()
const stand = async () => String((await db.query('select pg_snapshot_xmax(pg_current_snapshot())::text x')).rows[0].x)
const antworten = async (url, init = {}) => {
  const u = (typeof url === 'string' ? url : url.url || String(url)).replace(/^https?:\/\/[^/]+/, 'https://bank.supabase.co')
  if (!/^https:\/\/bank\.supabase\.co\/(rest|auth)\/v1\//.test(u)) throw new TypeError('kein Netz')
  const h = {}; new Headers(init.headers || {}).forEach((v, k) => { h[k] = v }); const vor = hoert ? await stand() : null; let a
  try { a = await rest.behandeln({ method: init.method || 'GET', url: u, headers: h, body: init.body }) } catch (e) { a = { status: 400, body: JSON.stringify({ message: String(e.message) }) } }
  if (hoert) rufe.push({ weg: new URL(u).pathname.replace('/rest/v1/', ''), status: a.status, schreibt: (await stand()) !== vor, body: (typeof init.body === 'string' ? init.body : '') + ' ' + decodeURIComponent(new URL(u).search) })
  return new Response([204, 304].includes(a.status) ? null : a.body, { status: a.status, headers: { 'content-type': 'application/json', ...(a.headers || {}) } })
}
globalThis.fetch = (url, init) => { const p = kette.then(() => antworten(url, init)); kette = p.catch(() => {}); return p }   // l'un après l'autre : sinon une écriture serait attribuée au voisin
await import(pathToFileURL(path.join(path.dirname(ICH), 'profile-huelle.mjs')).href)
const { createServer } = await import('vite'), vite = await createServer({ root: WURZEL, logLevel: 'silent', mode: 'development', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } })
const D = '/src/modules/planspielFassung/direkt/', lade = (p) => vite.ssrLoadModule(p), { supabase } = await lade('/src/supabase.js')
const [{ alleTeile }, { kontextNeu }, { laufenMitRechten }, F] = [await lade(D + 'lauf.js'), await lade(D + 'kontext.js'), await lade(D + 'rechte.js'), await lade('/src/data/backendFlag.js')]
const konto = KONTEN.find((k) => k.drole === arg('ein')), an = await supabase.auth.signInWithPassword({ email: konto.email, password: PASSWORT }); if (an.error) throw an.error
await F.leseReadFrom(); (await lade('/src/lib/verlauf.js')).setVerlaufAkteur({ name: konto.name || konto.drole, rolle: konto.drole, drole: konto.drole }); const { teile, fehler } = await alleTeile(); hoert = true
const K = kontextNeu({ sb: supabase, profil: konto.drole }), r = await laufenMitRechten(K, teile), schreibt = {}, paie = new Set()
for (const x of rufe) { if (x.schreibt) schreibt[x.weg] = (schreibt[x.weg] || 0) + 1; if (/^(rpc\/)?(lohn|gehalt)/.test(x.weg) || (/state:lohn/.test(x.body) && !/lese_sicht/.test(x.weg))) paie.add(x.weg + ' ' + [...new Set(x.body.match(/state:lohn[a-z_]*/g) || [])].join(' ')) }
// ce que l'hôte enverrait : les blocs d1, d2, d3, passés par ohneBetraege.js ; il ne part rien tant qu'un bloc de START manque (host/protokoll.js)
const { fuerProfil } = await lade(D + 'ohneBetraege.js').catch(() => ({})), { ichVon } = await lade(D + 'ich.js').catch(() => ({})), d3 = {}; for (const [n, w] of K.werte) if (/^Z_[a-z]+$/.test(n)) d3[n.slice(2)] = w
const roh = { d1: K.werte.get('D1'), d2: K.werte.get('D2'), d3 }, euro = (x) => (JSON.stringify(x || null).match(/\d\s?€/g) || []).length, sauber = fuerProfil && ichVon && roh.d1 && roh.d2 ? fuerProfil(roh, ichVon(konto.drole).k) : null
const paket = { fehlt: ['D1', 'D2', 'Z_kern', 'Z_kom', 'Z_ged', 'Z_betr', 'Z_bew', 'Z_einst'].filter((n) => !K.werte.has(n)), euroRoh: euro(roh), euroGesendet: sauber ? euro(sauber) : null, ng: Object.fromEntries(Object.entries((roh.d1 || {}).h || {}).filter(([, h]) => (h.ng || []).length).map(([k, h]) => [k, h.ng])) }
if (arg('pakete') && sauber) { const z = path.join(arg('pakete'), konto.drole); fs.mkdirSync(z, { recursive: true }); for (const k of ['d1', 'd2', 'd3']) fs.writeFileSync(path.join(z, k + '.json'), JSON.stringify(sauber[k])) }
console.log('ERGEBNIS ' + JSON.stringify({ paket, profil: konto.drole, ms: r.ms, bericht: r.bericht, rechte: r.rechte, formfehler: [...fehler, ...r.fehler], rufe: rufe.length, abgelehnt: [...new Set(rufe.filter((x) => x.status >= 400).map((x) => x.weg))], schreibt, paie: [...paie] }))
process.exit(0)
