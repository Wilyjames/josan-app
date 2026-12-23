// C2-NICHT-GELESEN · 23.12.2026 — CHAQUE LECTURE COUPÉE, UNE PAR UNE. Un Teil qui reste « fertig » alors qu'une lecture dont il se sert a échoué
//  n'a pas le droit de rendre un 0, un « keine » ou une liste vide là où il rendait une valeur : c'est un faux zéro. Monde INVENTÉ, rien hors du processus.
//   KARTE=<clés>.tsv BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/ausfall-lesungen.mjs [bout de nom d'une lecture …]
import fs from 'node:fs'
import { bankNode } from '../planspiel-innen-w2-1223/bank-node.mjs'
process.on('unhandledRejection', () => {})
const nur = process.argv.slice(2), sagt = console.log
const bank = await bankNode({ saat: async (db) => { for (const m of fs.readdirSync('supabase/migrations').filter((f) => /planspiel_|20261223/.test(f)).sort()) await db.exec(fs.readFileSync('supabase/migrations/' + m, 'utf8')).catch((e) => sagt('Migration', m, e.message)) } })
const echt = globalThis.fetch; let aus = null; const gesehen = new Map()
const nameVon = (u, b) => { const p = new URL(u), t = p.pathname.replace(/^.*\/rest\/v1\//, ''); if (t === 'app_state') return 'app_state ' + (p.searchParams.get('key') || ''); if (/^rpc\/(kv_tabellen|app_state_eigen)/.test(t)) return t; return t }
globalThis.fetch = async (url, init = {}) => {
  const u = typeof url === 'string' ? url : url.url || String(url); if (!/\/rest\/v1\//.test(u)) return echt(url, init)
  const n = nameVon(u, init.body); gesehen.set(n, (gesehen.get(n) || 0) + 1)
  if (aus !== null && n === aus) return new Response('{"message":"Störung (Bank)","code":"XX000"}', { status: 500, headers: { 'content-type': 'application/json' } })
  return echt(url, init)
}
const { KONTEN } = await import('../r33/boot-bank/welt.mjs'), k = KONTEN.find((x) => x.drole === 'chefin'); (await bank.lade('/src/lib/verlauf.js')).setVerlaufAkteur({ id: k.id, name: 'Leitung (Übung)', rolle: 'disposition', drole: 'chefin', droles: ['chefin'] })
const { kontextNeu } = await bank.lade('/src/modules/planspielFassung/direkt/kontext.js'), { laufen, alleTeile } = await bank.lade('/src/modules/planspielFassung/direkt/lauf.js'), { sagen } = await bank.lade('/src/modules/planspielFassung/host/sagen.js'), { teile } = await alleTeile()
const jetzt = Date.now(), lauf = async () => { const K = kontextNeu({ sb: bank.sb, jetzt }), r = await laufen(K, teile); return { K, z: new Map(r.bericht.map((e) => [e.name, e])), sagt: sagen(r.bericht, teile, new Map(), K.werte.get('RECHTE') || null, { gefallen: r.gefallen, quellen: K.werte.get('QSTAND') || [] }).map((x) => x.was) } }
const flach = (v, p = '', o = new Map(), t = 0) => { if (t > 7 || o.size > 60000) return o; if (Array.isArray(v)) { o.set(p + '.#', v.length); { const da = new Set(); v.forEach((x, i) => { let k = x && typeof x === 'object' ? (Array.isArray(x) ? (typeof x[0] === 'string' ? x[0] : null) : x.id ?? x.key ?? x.name ?? x.n ?? x.t) : null; k = k == null || typeof k === 'object' || da.has(String(k)) ? '#' + i : String(k); da.add(k); flach(x, `${p}.${k}`, o, t + 1) }) } } else if (v && typeof v === 'object') { if (v instanceof Map || v instanceof Set) { o.set(p + '.#', v.size); return o } for (const q of Object.keys(v)) flach(v[q], `${p}.${q}`, o, t + 1) } else if (typeof v !== 'function') o.set(p, v); return o }
const NICHTS = /^(0|0 .*|kein(e|er|es)?\b.*|still.*|heute still.*|nichts.*)$/i
await lauf(); const vor = new Set(gesehen.keys()); gesehen.clear(); const A = await lauf(); const B = await lauf()
sagt('Teile', teile.length, 'fertig', [...A.z.values()].filter((e) => e.zustand === 'fertig').length, 'Lesungen je Passage', gesehen.size, 'nur beim ersten:', [...vor].filter((x) => !gesehen.has(x)).length)
for (const e of A.z.values()) if (e.zustand !== 'fertig') sagt('  schon ohne Ausfall:', e.name, e.zustand, e.grund)
const base = new Map(), wackel = new Set(); for (const t of teile) for (const w of t.liefert) if (A.K.werte.has(w)) { const a = flach(A.K.werte.get(w)), b = flach(B.K.werte.get(w)); base.set(w, a); for (const [p, x] of a) if (!Object.is(b.get(p), x)) wackel.add(w + p) }
const [st, sv] = (process.env.STUECK || '1/1').split('/').map(Number), liste = [...gesehen.keys()].sort().filter((n, i) => i % sv === st - 1 && (!nur.length || nur.some((x) => n.includes(x)))); let summe = 0; const stumm = []; sagt('ohne Ausfall gesagt:', A.sagt.join(', ') || 'nichts')
for (const n of liste) {
  aus = n; const C = await lauf().catch((e) => { sagt('ABSTURZ', n, e.message); return null }); aus = null; if (!C) continue; const N = process.env.HEIL ? await lauf().catch(() => null) : null   // HEIL=1: nach dem Ausfall wieder heil?
  const rest = !process.env.HEIL ? [] : N ? teile.flatMap((t) => t.liefert.filter((w) => { const a = base.get(w); if (!a || !N.K.werte.has(w)) return !!a; const c = flach(N.K.werte.get(w)); return [...a].some(([p, x]) => !wackel.has(w + p) && !Object.is(c.get(p), x)) })) : ['ABSTURZ']
  const kaputt = [...C.z.values()].filter((e) => e.zustand !== 'fertig').map((e) => e.name), aus2 = []
  for (const t of teile) { if (C.z.get(t.name).zustand !== 'fertig') continue; for (const w of t.liefert) { const a = base.get(w); if (!a) continue; const c = flach(C.K.werte.get(w)), f = [], leer = []
    for (const [p, x] of c) { const v = a.get(p); if (v === undefined || Object.is(v, x) || wackel.has(w + p)) continue; if (p.endsWith('.#') ? x === 0 : (x === 0 || (typeof x === 'string' && NICHTS.test(x)))) (p.endsWith('.#') ? leer : f).push(`${p.slice(1)}: ${JSON.stringify(v)} → ${JSON.stringify(x)}`.slice(0, 130)) }
    if (f.length || leer.length) aus2.push([t.name, w, f, leer]) } }
  const neu = C.sagt.filter((x) => !A.sagt.includes(x)); if (aus2.length && !neu.length) stumm.push(n)
  if (aus2.length || kaputt.length || neu.length) sagt(`\n## ${n}\n   ${neu.length ? 'gesagt: ' + neu.join(', ') : 'STUMM'}${kaputt.length ? ' · ohne Ergebnis: ' + kaputt.join(', ') : ''}`)
  else sagt(`\n## ${n}\n   ohne Wirkung`)
  if (rest.length) sagt('   DANACH NICHT HEIL: ' + rest.join(', '))
  for (const [t, w, f, l] of aus2) { summe += f.length + l.length; sagt(`   ${t} · ${w}: ${f.length} Nullen, ${l.length} leere Listen`); for (const x of [...f.slice(0, 4), ...l.slice(0, 3)]) sagt('      ' + x) }
}
sagt('\nveränderte Stellen:', summe, '· STUMME Ausfälle:', stumm.length, stumm.join(', ')); await bank.zu(); process.exit(0)
