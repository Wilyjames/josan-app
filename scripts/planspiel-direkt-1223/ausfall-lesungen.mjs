// C2-NICHT-GELESEN · 23.12.2026 — CHAQUE LECTURE COUPÉE, UNE PAR UNE. Un Teil qui reste « fertig » alors qu'une lecture dont il se sert a échoué
//  n'a pas le droit de rendre un 0, un « keine » ou une liste vide là où il rendait une valeur : c'est un faux zéro. Monde INVENTÉ, rien hors du processus.
//   OFFEN='app_state eq.state:finanzen,rpc/…' : en plus, la page déjà ouverte (la valeur d'avant tient, puis tout revient).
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
const { antriebNeu } = await bank.lade('/src/modules/planspielFassung/host/antrieb.js'), LF = await bank.lade('/src/lib/leseFehler.js')
// une ouverture entière par l'hôte, en deux temps : ce que la page reçoit au premier (erst) et au second (sagt)
const jetzt = Date.now(), lauf = async () => {
  let K = null, erst = null, ende = null; const z = new Map()
  const a = antriebNeu({ teile: async () => ({ teile, fehler: [] }), kontext: (alt) => (K = kontextNeu({ sb: bank.sb, jetzt, alt })), inZweiZeiten: () => true, wiederMs: [], auf: () => () => {}, leseFehler: { liste: LF.leseFehlerListe }, gib: (s) => { const x = { sagt: s.nichtGelesen.filter((y) => y.grund !== 'wird gelesen').map((y) => y.was), offen: s.nichtGelesen.length, D1: s.werte.has('D1') }; if (s.erst) erst = { ...x, werte: new Map(s.werte) }; else ende = x } })
  await a.wecken(); for (const t of teile) z.set(t.name, { name: t.name, zustand: t.liefert.every((w) => K.werte.has(w)) ? 'fertig' : 'fehler' }); a.stop(); return { K, z, erst, sagt: ende.sagt }
}
const flach = (v, p = '', o = new Map(), t = 0) => { if (t > 7 || o.size > 60000) return o; if (Array.isArray(v)) { o.set(p + '.#', v.length); { const da = new Set(); v.forEach((x, i) => { let k = x && typeof x === 'object' ? (Array.isArray(x) ? (typeof x[0] === 'string' ? x[0] : x[0] && x[0].o && x[0].o.schluessel ? x[0].o.schluessel : null) : x.id ?? x.key ?? x.name ?? (x.a && x.n ? [x.a, x.n, x.u].join('|') : null)) : null; k = k == null || typeof k === 'object' ? '#' + i : String(k); { let n = 1; const k0 = k; while (da.has(k)) k = `${k0}~${++n}` } da.add(k); flach(x, `${p}.${k}`, o, t + 1) }) } } else if (v && typeof v === 'object') { if (v instanceof Map || v instanceof Set) { o.set(p + '.#', v.size); return o } for (const q of Object.keys(v)) flach(v[q], `${p}.${q}`, o, t + 1) } else if (typeof v !== 'function' && !p.endsWith('.ms')) o.set(p, v); return o }   // « ms » : la durée du calcul, pas une donnée
const TRENN = ' ¦ ', NICHTS = /^(0|0 .*|kein(e|er|es)?\b.*|still.*|heute still.*|nichts.*)$/i
await lauf(); const vor = new Set(gesehen.keys()); gesehen.clear(); const A = await lauf(); const B = await lauf()
sagt('Teile', teile.length, 'fertig', [...A.z.values()].filter((e) => e.zustand === 'fertig').length, 'Lesungen je Passage', gesehen.size, 'nur beim ersten:', [...vor].filter((x) => !gesehen.has(x)).length)
for (const e of A.z.values()) if (e.zustand !== 'fertig') sagt('  schon ohne Ausfall:', e.name, e.zustand, e.grund)
const base = new Map(), wackel = new Set(); for (const t of teile) for (const w of t.liefert) if (A.K.werte.has(w)) { const a = flach(A.K.werte.get(w)), b = flach(B.K.werte.get(w)); base.set(w, a); for (const [p, x] of a) if (!Object.is(b.get(p), x)) wackel.add(w + p) }
const stummErst = [], baseErst = new Map(), wackelErst = new Set(); if (A.erst && B.erst) for (const [w, v] of A.erst.werte) { const a = flach(v), b = flach(B.erst.werte.get(w)); baseErst.set(w, a); for (const [p, x] of a) if (!Object.is(b.get(p), x)) wackelErst.add(w + p) }
sagt('erstes Bild:', A.erst ? `${A.erst.werte.size} Lieferungen, ${A.erst.offen} „wird gelesen“` : 'KEINS')
const [st, sv] = (process.env.STUECK || '1/1').split('/').map(Number), liste = [...gesehen.keys()].sort().filter((n, i) => i % sv === st - 1 && (!nur.length || nur.some((x) => n.includes(x)))); let summe = 0; const stumm = []; sagt('ohne Ausfall gesagt:', A.sagt.join(', ') || 'nichts')
for (const n of liste) {
  aus = n; const C = await lauf().catch((e) => { sagt('ABSTURZ', n, e.message); return null }); aus = null; if (!C) continue; const N = process.env.HEIL ? await lauf().catch(() => null) : null   // HEIL=1: nach dem Ausfall wieder heil?
  const rest = !process.env.HEIL ? [] : N ? teile.flatMap((t) => t.liefert.filter((w) => { const a = base.get(w); if (!a || !N.K.werte.has(w)) return !!a; const c = flach(N.K.werte.get(w)); return [...a].some(([p, x]) => !wackel.has(w + p) && !Object.is(c.get(p), x)) })) : ['ABSTURZ']
  let G = null; const gegen = async () => { if (G) return G; const g = await lauf().catch(() => null); return (G = { ende: new Map(g ? teile.flatMap((t) => t.liefert.filter((w) => g.K.werte.has(w)).map((w) => [w, flach(g.K.werte.get(w))])) : []), erst: new Map(g && g.erst ? [...g.erst.werte].map(([w, v]) => [w, flach(v)]) : []) }) }   // Gegenprobe ohne Ausfall, gerade eben: was dort genauso steht, kommt von der Uhr (der Lauf dauert Stunden), nicht vom Ausfall
  const kaputt = [...C.z.values()].filter((e) => e.zustand !== 'fertig').map((e) => e.name), aus2 = []
  for (const t of teile) { if (C.z.get(t.name).zustand !== 'fertig') continue; for (const w of t.liefert) { const a = base.get(w); if (!a) continue; const c = flach(C.K.werte.get(w)), f = [], leer = []
    for (const [p, x] of c) { const v = a.get(p); if (v === undefined || Object.is(v, x) || wackel.has(w + p)) continue; if (p.endsWith('.#') ? x === 0 : (x === 0 || (typeof x === 'string' && NICHTS.test(x)))) (p.endsWith('.#') ? leer : f).push(`${p.slice(1)}: ${JSON.stringify(v)} → ${JSON.stringify(x)}`.slice(0, 130)) }
    if (f.length || leer.length) aus2.push([t.name, w, f, leer]) } }
  const neu = C.sagt.filter((x) => !A.sagt.includes(x)); if (aus2.length && !neu.length) { const g = await gegen(); for (const e of [...aus2]) { const h = g.ende.get(e[1]) || new Map(), c = flach(C.K.werte.get(e[1])), echtAnders = [...c].some(([p, x]) => { const v = base.get(e[1]).get(p); return v !== undefined && !Object.is(v, x) && !wackel.has(e[1] + p) && !Object.is(h.get(p), x) && (p.endsWith('.#') ? x === 0 : x === 0 || (typeof x === 'string' && NICHTS.test(x))) }); if (!echtAnders) aus2.splice(aus2.indexOf(e), 1) } if (aus2.length) stumm.push(n) }
  // erster Teil der Öffnung: Karte da? und wenn dort schon ein Wert auf nichts fällt, ist es dann schon gesagt?
  const e1 = C.erst ? C.erst.sagt.filter((x) => !A.sagt.includes(x)) : [], f1 = []; if (C.erst) for (const [w, v] of C.erst.werte) { const a = baseErst.get(w); if (a) for (const [p, x] of flach(v)) { const y = a.get(p); if (y !== undefined && !Object.is(y, x) && !wackelErst.has(w + p) && (p.endsWith('.#') ? x === 0 : x === 0 || (typeof x === 'string' && NICHTS.test(x)))) f1.push([w, p, x, 'vorher ' + y].join(TRENN)) } }
  if (f1.length && !e1.length) { const g = await gegen(); for (const s of [...f1]) { const [w, p, x] = s.split(TRENN); if (Object.is(String((g.erst.get(w) || new Map()).get(p)), x)) f1.splice(f1.indexOf(s), 1) } if (f1.length) stummErst.push(n) }
  sagt(`\n§ ${n} · erstes Bild: ${C.erst ? (e1.join(', ') || (f1.length ? 'STUMM ' + f1.slice(0, 3).join(' | ') : 'nichts zu sagen')) : 'KEINE KARTE'} · Ende: Karte ${C.K.werte.has('D1') ? 'da' : 'fehlt'}`)
  if (aus2.length || kaputt.length || neu.length) sagt(`\n## ${n}\n   ${neu.length ? 'gesagt: ' + neu.join(', ') : 'STUMM'}${kaputt.length ? ' · ohne Ergebnis: ' + kaputt.join(', ') : ''}`)
  else sagt(`\n## ${n}\n   ohne Wirkung`)
  if (rest.length) sagt('   DANACH NICHT HEIL: ' + rest.join(', '))
  for (const [t, w, f, l] of aus2) { summe += f.length + l.length; sagt(`   ${t} · ${w}: ${f.length} Nullen, ${l.length} leere Listen`); for (const x of [...f.slice(0, 4), ...l.slice(0, 3)]) sagt('      ' + x) }
}
// die Seite ist schon offen: die letzte gute Lesung hält, wird genannt, und nach dem Ausfall kommt alles von selbst zurück
if (process.env.OFFEN) for (const n of process.env.OFFEN.split(',')) {
  const eins = async (alt, tabellen) => { const K = kontextNeu({ sb: bank.sb, jetzt: Date.now(), alt }), r = await laufen(K, teile, { tabellen }); return { K, r } }, a = await eins(null, null), gz = (r) => r.bericht.filter((e) => e.zustand === 'fehler').map((e) => `${e.name} (${e.grund})`)
  aus = n; const b = await eins(a.K, null); aus = null; const c = await eins(b.K, []), d1 = (K) => (K.werte.has('D1') ? 'neu' : K.letzte.has('D1') ? 'alt, mit Uhrzeit' : 'WEG')
  sagt(`\n# offen · ${n}\n   Ausfall: D1 ${d1(b.K)} · nicht gelesen: ${gz(b.r).join(' ; ') || '-'} · Lücken: ${b.r.bericht.filter((e) => e.luecken).map((e) => e.name).join(', ') || '-'}\n   danach: D1 ${d1(c.K)} · fertig ${c.r.bericht.filter((e) => e.zustand === 'fertig').length}, behalten ${c.r.bericht.filter((e) => e.zustand === 'behalten').length}, Rest ${c.r.bericht.filter((e) => !['fertig', 'behalten'].includes(e.zustand)).length}, Lücken ${c.K.luecken.size}`)
}
sagt('\nveränderte Stellen:', summe, '· STUMME Ausfälle:', stumm.length, stumm.join(', '), '· im ersten Bild:', stummErst.length, stummErst.join(', ')); await bank.zu(); process.exit(0)
