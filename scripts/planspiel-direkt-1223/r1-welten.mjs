// K8 · 23.12.2026 — RÉSERVE R1 : tous les Teile et Bauer présents, joués ensemble sur d'autres mondes INVENTÉS. Aucun réseau, rien n'est écrit hors du banc.
//   KARTE=<clés>.tsv BANK_TMP=<dossier> [TAG=JJJJ-MM-TTTHH:MM] node scripts/planspiel-direkt-1223/r1-welten.mjs <normal|leer|ohneFahrzeug|ohnePlan> [dossier de sortie]
//   leer : la semaine en cours et les suivantes n'ont aucune case ; ohnePlan : aucune semaine ; ohneFahrzeug : le Fuhrpark est vide ; TAG : l'horloge de l'app est avancée.
import fs from 'node:fs'
import { bankNode } from '../planspiel-innen-w2-1223/bank-node.mjs'
process.on('unhandledRejection', (e) => console.log('nicht gefangen:', String((e && e.message) || e).slice(0, 160)))
const welt = process.argv[2] || 'normal', aus = process.argv[3]
const saat = async (db) => {
  for (const m of fs.readdirSync('supabase/migrations').filter((f) => /planspiel_fassung|planspiel_direkt/.test(f)).sort()) await db.exec(fs.readFileSync('supabase/migrations/' + m, 'utf8')).then(() => console.log('  Migration', m), (e) => console.log('  Migration', m, 'FEHLER', String(e.message).slice(0, 120)))
  if (welt === 'ohneFahrzeug') { console.log('Fuhrpark:', (await db.query("update public.app_state set value = jsonb_set(value::jsonb, '{fahrzeuge}', '[]'::jsonb)::text where key = 'state:fuhrpark'")).affectedRows, 'Zeile'); for (const t of ['fahrzeuge', 'fuhrpark_kv_eintraege']) await db.query(`delete from public.${t}`).then((r) => console.log(' ', t, r.affectedRows), (e) => console.log(' ', t, String(e.message).slice(0, 80))) }
  if (welt === 'ohnePlan' || welt === 'leer') for (const t of ['schicht_zeilen', 'schichten', ...(welt === 'ohnePlan' ? ['plan_wochen'] : [])]) await db.query(`delete from public.${t}`).then((r) => console.log(' ', t, r.affectedRows), (e) => console.log(' ', t, String(e.message).slice(0, 120)))
}
const bank = await bankNode({ saat })
{ const { KONTEN } = await import('../r33/boot-bank/welt.mjs'), k = KONTEN.find((x) => x.drole === 'chefin'); (await bank.lade('/src/lib/verlauf.js')).setVerlaufAkteur({ id: k.id, name: 'Leitung (Übung)', rolle: 'disposition', drole: 'chefin', droles: ['chefin'] }) }   // comme App.jsx ; sans lui, certaines lectures attendent 15 s puis se taisent
if (process.env.TAG) { const D = Date, v = new D(process.env.TAG + ':00+01:00').getTime() - D.now(); globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v) } static now() { return D.now() + v } } }
const { kontextNeu } = await bank.lade('/src/modules/planspielFassung/direkt/kontext.js'), { laufen, alleTeile } = await bank.lade('/src/modules/planspielFassung/direkt/lauf.js'), { teile, fehler } = await alleTeile()
if (fehler && fehler.length) console.log('Laden:', fehler)
let K
for (let n = 1; n <= 2; n++) { K = kontextNeu({ sb: bank.sb }); const t = Date.now(), r = await laufen(K, teile); console.log(`Passage ${n}: ${Date.now() - t} ms`, r.fehler && r.fehler.length ? r.fehler : '')
  if (n === 2) { console.log(r.bericht.length, 'Teile, fertig', r.bericht.filter((x) => x.zustand === 'fertig').length, '· langsamste:', [...r.bericht].sort((a, b) => b.ms - a.ms).slice(0, 5).map((x) => `${x.name} ${x.ms}`).join(', ')); for (const x of r.bericht) if (x.zustand !== 'fertig') console.log('  ', x.zustand, x.name, '·', String(x.grund || '').slice(0, 170)) } }
// des valeurs qui n'ont pas de sens à l'écran, avec leur chemin
const schlecht = []; const seh = (v, p, t = 0) => { if (t > 9 || schlecht.length > 60) return; if (typeof v === 'number' && !Number.isFinite(v)) schlecht.push(p + ' = ' + v); else if (typeof v === 'string' && /\bundefined\b|\bNaN\b|\[object|\bnull\b(?! =)|Invalid Date/.test(v)) schlecht.push(p + ' „' + v.slice(0, 110) + '“'); else if (v && typeof v === 'object' && !(v instanceof Map)) for (const k in v) seh(v[k], p + '.' + k, t + 1) }
for (const w of ['D1', 'D2', 'Z_bew', 'Z_betr', 'Z_profil', 'FAELLE', 'MOTOREN', 'SIGNALE', 'EINSTELLEN', 'ABLAEUFE', 'KOSTENWELT', 'SAKRA', 'VERLAUF']) if (K.werte.has(w)) { const v = K.werte.get(w); try { seh(JSON.parse(JSON.stringify(v)), w) } catch (e) { console.log(w, 'nicht als JSON:', e.message) } if (aus) { fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(`${aus}/${w}.json`, JSON.stringify(v, null, 1)) } }
console.log('Unsinn im Ergebnis:', schlecht.length); for (const x of schlecht.slice(0, 25)) console.log('  ', x)
if (K.werte.has('Z_bew')) { const b = K.werte.get('Z_bew'); console.log('bew:', b.schicht ? `${b.schicht.wann} · BS ${b.schicht.bs} · obj ${b.schicht.obj} · ${b.optionen.length} Wege · ${b.uhr.map((x) => x[1]).join(' ')} · nicht gelesen: ${b.nichtGelesen} · Funk ${b.funk.reserviert} · Fz ${b.fzGesamt}` : b) }
await bank.zu(); process.exit(0)
