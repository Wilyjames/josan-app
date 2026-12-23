// K7 · 23.12.2026 — UNE COPIE DE L'APPAREIL N'EST PAS UNE LECTURE : tous les Teile présents, base inventée, pannes jouées. Aucun réseau.
//   KARTE=<clés>.tsv BANK_TMP=<dossier> node scripts/planspiel-direkt-1223/frisch-probe.mjs
//   NUR=<mot> : seulement les cas dont le nom contient ce mot.
//   « blind » : le même passage sans le témoin (direkt/frisch.js), comme avant. rc 0 = chaque cas dit ce qu'il doit.
import { bankNode } from '../planspiel-innen-w2-1223/bank-node.mjs'
process.on('unhandledRejection', (e) => console.log('nicht gefangen:', String((e && e.message) || e).slice(0, 160)))
const bank = await bankNode({}), L = (p) => bank.lade('/src/' + p), warn = console.warn; console.warn = () => {}
{ const { KONTEN } = await import('../r33/boot-bank/welt.mjs'), k = KONTEN.find((x) => x.drole === 'chefin'); (await L('lib/verlauf.js')).setVerlaufAkteur({ id: k.id, name: 'Leitung (Übung)', rolle: 'disposition', drole: 'chefin', droles: ['chefin'] }) }
const D = 'modules/planspielFassung/direkt/', { kontextNeu } = await L(D + 'kontext.js'), { laufen, alleTeile } = await L(D + 'lauf.js'), { dauerlaufNeu } = await L(D + 'dauerlauf.js'), F = await L('lib/leseFehler.js'), { teile } = await alleTeile()
const f0 = globalThis.fetch; let aus = null, zu = 0
globalThis.fetch = async (u, i) => { const s = decodeURIComponent(typeof u === 'string' ? u : u.url || String(u)) + ' ' + (i && typeof i.body === 'string' ? i.body : ''); if (!aus || !aus.wo.test(s)) return f0(u, i); zu++; if (aus.netz) throw new TypeError('Failed to fetch'); return new Response('{"message":"aus"}', { status: 503, headers: { 'content-type': 'application/json' } }) }
const T0 = Date.now(), M = 60000; let min = 0, schlecht = 0; const pruefe = (n, ok, x) => { if (!ok) schlecht++; console.log(ok ? '  gut ' : '  ROT ', n, ok ? '' : JSON.stringify(x && x.K ? { ...x, K: undefined } : x).slice(0, 500)) }
const lauf = async (alt, mehr = {}) => { const K = kontextNeu({ sb: bank.sb, jetzt: T0 + ++min * M, alt }), t = Date.now(), r = await laufen(K, teile, { gleichzeitig: 3, ...mehr }), z = (w) => r.bericht.filter((e) => e.zustand === w).map((e) => e.name); return { K, ms: Date.now() - t, fertig: z('fertig'), fehler: z('fehler'), weg: z('ausgelassen'), kopie: r.bericht.filter((e) => e.kopie).map((e) => `${e.name} (${e.kopie.length}: ${e.kopie.slice(0, 2).join(', ')})`) } }
await lauf(null); const gut = await lauf(null); console.log(teile.length, 'Teile, fertig', gut.fertig.length, 'fehler', gut.fehler, 'ausgelassen', gut.weg)
if (!process.env.NUR) { const a = [], b = []; for (let i = 0; i < 5; i++) { a.push((await lauf(null, { zeuge: null })).ms); b.push((await lauf(null)).ms) } const m = (l) => [...l].sort((x, y) => x - y)[2]; console.log('Dauer eines vollen Durchgangs, Mitte aus 5: ohne', m(a), 'ms, mit', m(b), 'ms') }
const ausfall = async (n, wo, soll, netz = false) => {
  if (process.env.NUR && !n.includes(process.env.NUR)) return
  aus = { wo, netz }; zu = 0; const blind = await lauf(gut.K, { zeuge: null }), r = await lauf(gut.K); aus = null
  console.log(`\n${n}: ${zu} Absagen. Vorher „fertig“ ${blind.fertig.length} von ${teile.length}, jetzt ${r.fertig.length}`); console.log('   Kopie erkannt bei', r.kopie.join('; ') || 'niemand', '· dadurch ausgelassen', r.weg.length); soll(r, blind)
  const alt = [...r.K.letzte.entries()].filter(([, x]) => x.gelesen != null); pruefe('jeder alte Wert trägt die Uhrzeit seiner echten Lesung', alt.every(([w, x]) => x.gelesen === gut.K.zeiten.get(w)), alt.map(([w]) => w))
  let z = await lauf(r.K), t = Date.now(); while (z.kopie.length && Date.now() - t < 45000) { await new Promise((x) => setTimeout(x, 3000)); z = await lauf(z.K) }   // après une coupure, l'app reste d'elle-même un moment sur l'appareil (data/netzTot.js)
  pruefe('danach wieder alles da', z.fertig.length === gut.fertig.length && !z.kopie.length, [z.fehler, z.weg, z.kopie])
}
await ausfall('app_state 503', /rest\/v1\/app_state|kv_tabellen_lesen/, (r) => { pruefe('quellen nicht fertig', r.fehler.includes('quellen'), r); pruefe('nichts mit app_state ist fertig', teile.filter((t) => t.tabellen.some((x) => /^app_state/.test(x)) && !t.kopieSelbst).every((t) => !r.fertig.includes(t.name)), r.fertig) })
await ausfall('Netz weg', /./, (r) => pruefe('quellen und appstand nicht fertig', ['quellen', 'appstand'].every((n) => !r.fertig.includes(n)), r.fertig), true)
await ausfall('nur Tankanfragen (state:fuelreq)', /state:fuelreq/, (r) => console.log('   Fehler bei', r.fehler.join(', ')))
await ausfall('nur Zahlungen der Unterkunft', /state:unterkunft_zahlungen/, (r) => { const neu = r.fehler.filter((n) => !gut.fehler.includes(n)); pruefe('nur wer den Schlüssel liest, und „quellen“ nicht', neu.includes('kosten') && !neu.includes('quellen') && neu.every((n) => r.kopie.some((k) => k.startsWith(n + ' '))), r) })
{ // un autre écran perd une clé que personne ici ne lit, pendant le passage
  const p = lauf(gut.K); setTimeout(() => F.leseFehlerMelden('state:bank_niemand_liest', { status: 503 }), 150); const r = await p; F.leseFehlerFrei('state:bank_niemand_liest'); console.log('\nFehler eines anderen Bildschirms'); pruefe('kein Teil ist betroffen', !r.kopie.length && r.fertig.length === gut.fertig.length, r.kopie) }
{ // première ouverture en panne, puis le retour, par le dauerlauf
  F._leseFehlerVergessen(); const st = []; aus = { wo: /rest\/v1/, netz: false }; const d = dauerlaufNeu({ teile, wiederMs: [1500], kontext: async (alt) => kontextNeu({ sb: bank.sb, alt }), fertig: (s) => st.push(s) }); await d.start(); console.log('\nErstes Öffnen im Ausfall')
  pruefe('kein Plan, keine Uhrzeit dazu', !st[0].K.werte.has('Q') && st[0].nichtGelesen.find((x) => x.name === 'quellen').zuletzt === null, st[0].nichtGelesen.map((x) => x.name)); aus = null; const t = Date.now(); while (st.at(-1).nichtGelesen.length > gut.fehler.length + gut.weg.length && Date.now() - t < 40000) await new Promise((r) => setTimeout(r, 200))
  pruefe('von selbst wieder da', st.at(-1).K.werte.has('Q'), st.length); console.log('   nach', Date.now() - t, 'ms'); d.halt() }
console.warn = warn; await bank.zu(); console.log(schlecht ? `\n${schlecht} ROT` : '\nalles gut'); process.exit(schlecht ? 1 : 0)
