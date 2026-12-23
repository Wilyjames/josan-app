// K8 · 23.12.2026 — ÉGALITÉ du Bauer « bew » avec bauer/bezug-bauen.mjs, sur le même monde INVENTÉ (banc PGlite, aucun réseau, aucune écriture hors du banc).
//   BUS=<bus>/docs/plan-1217/planspiel-direkt-1223 MUSTER=<d1.json déballé> KARTE=<clés>.tsv BANK_TMP=<dossier> [UM=JJJJ-MM-TTTHH:MM,…] [REPARIERT=1] node scripts/planspiel-direkt-1223/gleich-bew.mjs [fichier de sortie]
//   Le script d'origine est joué tel quel avec son propre kern.js. Seules ses constantes (jour, heure, Schicht) reçoivent ce que la règle du Bauer a trouvé, et sa fin est la vraie fin de la Schicht (son propre interrupteur).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process'
import { bankNode } from '../planspiel-innen-w2-1223/bank-node.mjs'
process.on('unhandledRejection', (e) => console.log('nicht gefangen:', String((e && e.message) || e).slice(0, 160)))
const BUS = process.env.BUS, WERK = fs.mkdtempSync(path.join(os.tmpdir(), 'gleich-bew-')), FINAL = WERK + '/final/', J = (f) => JSON.parse(fs.readFileSync(FINAL + f, 'utf8'))
for (const d of ['echt/app', 'echt/roh', 'echt/bau', 'kern/daten', 'alt-beispiel']) fs.mkdirSync(FINAL + d, { recursive: true })
const ZEITEN = process.env.UM ? process.env.UM.split(',').map((x) => new Date(x + ':00+01:00').getTime()) : [Date.now()]
const bank = await bankNode(), lade = bank.lade
const { kontextNeu } = await lade('/src/modules/planspielFassung/direkt/kontext.js'), { laufen } = await lade('/src/modules/planspielFassung/direkt/lauf.js')
const { teil: quellen } = await lade('/src/modules/planspielFassung/direkt/teile/quellen.js'), { teil } = await lade('/src/modules/planspielFassung/direkt/bauer/bew.js'), { teil: kosten } = await lade('/src/modules/planspielFassung/direkt/teile/kosten.js')
let K = kontextNeu({ sb: bank.sb }); await laufen(K, [quellen])

/* ---------- D1 et KENN, par les scripts d'origine ---------- */
const F = Object.getPrototypeOf(async function () {}).constructor, FS = { writeFileSync: fs.writeFileSync, readFileSync: fs.readFileSync, existsSync: fs.existsSync }
const skript = async (name) => { const t = fs.readFileSync(`${BUS}/ausfuhr/${name}.js`, 'utf8').replaceAll('2026-12-22', K.heute).replaceAll('2026-12-21', K.montag); return new F('I', 'Q', 'IQ', 'ST', 'DB', 'FS', 'S', 'L', 'INFO', t)(K.I, K.Q, K.IQ, K.ST, bank.db, FS, WERK, lade, () => null) }
await skript('f/g0'); await (await lade('/src/lib/v2Zufuhr.js')).v2ZusatzLaden({ an: () => true, sofort: true })   // Fuhrpark, Material, Unterkünfte : ce que l'écran V2 lit en plus
for (const s of ['s2', 's3', 's5', 's6', 's7']) await skript(s)
if (!fs.existsSync(FINAL + 'echt/app/bs-alt.json')) fs.writeFileSync(FINAL + 'echt/app/bs-alt.json', JSON.stringify(globalThis.BSALT || {}))
{ const alt = J('echt/app/bs-alt.json'); for (const b of K.IQ.baustellen) alt[b.id] = alt[b.id] || {}; fs.writeFileSync(FINAL + 'echt/app/bs-alt.json', JSON.stringify(alt)) }
const def = JSON.parse(fs.readFileSync(process.env.MUSTER, 'utf8')).def   // les maisons de l'entwurf (noms de salles et meubles), depuis l'échantillon anonyme
fs.writeFileSync(FINAL + 'module.json', '{}'); fs.writeFileSync(FINAL + 'alt-beispiel/haeuser.js', `const HAUS=${JSON.stringify(def)},BHF=0,BRK=0,FUND=0,MODIC=0,MODART=0;`)
const datum = (iso) => iso.split('-').reverse()
const hier = (t) => t.replaceAll('/WERKSTATT', WERK).replaceAll('2026-12-22', K.heute).replaceAll('22\\.12\\.2026', datum(K.heute).join('\\.')).replaceAll('/home/user/josan-app', process.cwd()).replaceAll('/APP/', process.cwd() + '/')
fs.copyFileSync(`${BUS}/bauer/daten.mjs`, FINAL + 'daten.mjs'); fs.writeFileSync(FINAL + 'bauen.mjs', hier(fs.readFileSync(`${BUS}/bauer/bauen.mjs`, 'utf8')))
console.log(execFileSync('node', [FINAL + 'bauen.mjs'], { encoding: 'utf8' }).split('\n').filter((z) => /ohne Modell|dinge|Platz/.test(z)).join(' ').trim())
const FEST = new Map([...['Q', 'ST', 'I', 'IQ'].map((n) => [n, K[n]]), ['D1', J('echt/bau/haeuser.json')], ['KENN', J('echt/bau/kennung.json')], ['AS', globalThis.AS]])

const GEBAUT = K.montag   // D1 et KENN sont bâtis une fois, pour la semaine de ce banc
const GEWOLLT = [
  [/^(ankunft|abfahrt|fahrtRegel|zeit\.geprueft|schicht\.bedingungen)/, 'neues Feld'], [/^schicht\.(obj|orte)/, 'Schicht einer anderen Woche: nicht das Ding der gleichen Nummer aus dieser Woche', (n) => n.quelle.gerechnetFuer.von !== GEBAUT],
  [/^(schichtBed\.(nach|mit)\.gruende|wocheBed\.\d+\.(rot|gut|achtung|ohne|roteAndere|diese|gruende))/, 'mit dem geplanten Team gelesen, wie der Rechenkern selbst (r.bedingungen)'],
  [/^(kandidaten\.\d+\.schein|schichtBed\.mit\.bed\.fahrzeug)$/, 'Führerschein zur Zeit der Schicht (wie fahrerSetzen), nicht am Ende der Woche'],
  [/^stand$/, 'Lesezeit statt Bauzeit'], [/^uhr\.[0-6]\.1$/, 'Uhr folgt der Schicht statt 05:39'], [/^(schicht\.personen|kollegen)\./, 'alle Personen der Schicht, nicht eine je Posten'],
  [/^optionen\.\d+\.(aktionen|handarbeit)/, 'echte Woche statt der leeren {tag:"x"} : die App kann den Schritt selbst eintragen'], [/^optionen\.\d+\.warum/, 'Rechenkern der App von heute nennt den Grund'],
]
for (const UHR of ZEITEN) {
K = kontextNeu({ sb: bank.sb, jetzt: UHR }); for (const [n, w] of FEST) K.werte.set(n, w)
/* ---------- le Bauer ---------- */
const stub = { name: 'vorher', braucht: [], liefert: ['D1', 'KENN', 'AS'], tabellen: [], rechne: async () => ({ D1: K.D1, KENN: K.KENN, AS: K.AS }) }
bank.zaehl.tabellen.clear(); bank.zaehl.rufe = 0
const { bericht } = await laufen(K, [quellen, stub, kosten, teil], { nur: new Set(['kosten', 'bew']) }), z = bericht.find((x) => x.name === 'bew')
if (z.zustand !== 'fertig') { console.log(z); continue }
const neu = JSON.parse(JSON.stringify(K.Z_bew)); const t1 = performance.now(); await teil.rechne(K); const zweite = Math.round(performance.now() - t1)
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(neu, null, 1))
if (!neu.schicht) { console.log(JSON.stringify({ ms: z.ms, zweite, ...neu })); continue }

/* ---------- le monde du moteur d'origine (welt-roh.json), lu par la même lecture de l'app ---------- */
const { weltLesen, scheinVon } = await lade('/src/modules/planspiel1215/host/plan1222/simkern/lesen.js'), { berlinMinuten } = await lade('/src/modules/v2/kern/zeit.js')
const { montagVon } = await lade('/src/modules/planspielFassung/direkt/kontext.js'), tag = datum(neu.schicht.tag.replaceAll('.', '-')).join('-')
const stand = globalThis.AS.appStand(), mo = montagVon(tag), W = weltLesen(stand, [mo]), ende = scheinVon(stand, berlinMinuten(mo, '00:00') + 7 * 1440)
fs.writeFileSync(FINAL + 'kern/daten/welt-roh.json', JSON.stringify({ stand: neu.quelle.kopie, welt: W.welt, namen: Object.fromEntries(W.namen), fremd: W.fremd, mehrdeutig: [...W.mehrdeutig], nichtGelesen: W.nichtGelesen, schein: Object.fromEntries([...W.namen.keys()].map((id) => [id, ende(id)])) }))
fs.copyFileSync(`${BUS}/seite/kern/kern.js`, FINAL + 'kern/kern.js')
const regel = (await bank.db.query("select daten from public.unterkunft_kv_eintraege where quelle='state:unterkunft_entscheidung_regeln'").catch(() => ({ rows: [] }))).rows[0] || (await bank.db.query("select value as daten from public.app_state where key='state:unterkunft_entscheidung_regeln'")).rows[0]
fs.writeFileSync(FINAL + 'echt/roh/unterkunft_kv_eintraege.json', JSON.stringify(regel ? [{ quelle: 'state:unterkunft_entscheidung_regeln', daten: regel.daten }] : []))
let t = hier(fs.readFileSync(`${BUS}/bauer/bezug-bauen.mjs`, 'utf8'))
for (const [a, b] of [["TAG = '2026-12-21', UM = '05:40', EINSATZ = '21.12-27.12.26|2|0'", `TAG = '${tag}', UM = '${neu.quelle.um}', EINSATZ = '${neu.quelle.einsatz}'`], ['ENDE_WIE_HEFT = true', 'ENDE_WIE_HEFT = false']]) { if (!t.includes(a)) throw new Error('Stelle nicht gefunden: ' + a); t = t.replace(a, b) }
for (const [i, alt] of ['05:39', '05:40', '05:41', '05:43', '05:44', '05:48', '05:52'].entries()) t = t.replace(`, '${alt}']`, `, '${neu.uhr[i][1]}']`)   // sa table des heures est écrite en dur ; elle suit la Schicht, sinon ses propres contrôles l'arrêtent
// trois réparations du script d'origine, seulement si REPARIERT=1 : un pas sans personne (véhicule) l'arrête, et sa serrure refuse l'identifiant que le moteur écrit dans « warum », et `_w` n'existe plus dans le kern.js bâti depuis l'app
if (process.env.REPARIERT) t = t.replace('ma: o.schritte.map(s => ma(s.personId))', 'ma: [...new Set(o.schritte.filter(s => s.personId != null).map(s => ma(s.personId)))]').replace('const GANZ = [', "const GANZ = [...[...namen].map(([k, n]) => [k, '{MA:' + maVon.get(n) + '}']), ").replace('jeSchicht(r.optionen[0]._w)', 'jeSchicht(KERN.fahrerSetzen(KERN.optionAnwenden(r._a, r._st, r.optionen[0]._o, { fuehrerschein: r._schein }), roh.stand0 || {}))')
fs.writeFileSync(FINAL + 'echt/bezug-bauen.mjs', "process.on('uncaughtException', (e) => { console.error(String(e && e.stack || e).split('\\n').filter((z) => z.length < 400).slice(-6).join('\\n')); process.exit(1) })\n" + t)   // kern.js tient sur une ligne : sans cela, l'erreur se perd dans son texte
let alt = null; try { execFileSync('node', [FINAL + 'echt/bezug-bauen.mjs'], { encoding: 'utf8' }); alt = J('echt/bau/zusatz-bew.json') } catch (e) { console.log('ORIGINAL:', String(e.stderr || e).split('\n').filter((x) => x.length < 400 && /^\w*Error|^\s+at .*bezug-bauen/.test(x)).slice(0, 3).join(' | ')) }

/* ---------- champ par champ ---------- */
const flach = (v, p = '', aus = new Map()) => { if (v && typeof v === 'object' && Object.keys(v).length) for (const k in v) flach(v[k], p ? p + '.' + k : k, aus); else aus.set(p, JSON.stringify(v)); return aus }
if (alt) {
  const a = flach(alt), b = flach(neu), alle = new Set([...a.keys(), ...b.keys()]), anders = [...alle].filter((k) => a.get(k) !== b.get(k)), offen = [], je = {}
  for (const k of anders) { const w = GEWOLLT.find(([r, , wenn]) => r.test(k) && (!wenn || wenn(neu))); if (w) je[w[1]] = (je[w[1]] || 0) + 1; else offen.push(k) }
  console.log(`Gleich ${alle.size - anders.length}/${alle.size}, gewollt anders ${anders.length - offen.length}, unerklärt ${offen.length}`, JSON.stringify(je)); for (const k of offen) console.log('  anders:', k, a.get(k), '→', b.get(k))
}
console.log(JSON.stringify({ ms: z.ms, zweite, tabellen: [...bank.zaehl.tabellen], um: neu.quelle.um, schicht: neu.schicht.wann, uhr: neu.uhr.map((q) => q[1]).join(' '), optionen: neu.optionen.length, abfahrt: neu.abfahrt, suche: neu.suche, nichtGelesen: neu.nichtGelesen }))
}
fs.rmSync(WERK, { recursive: true, force: true }); await bank.zu(); process.exit(0)
