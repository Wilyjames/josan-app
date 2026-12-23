/* AUSFALL (C2-NICHT-GELESEN, 23.12.2026): Was sagt die Seite, wenn ein Teil der Daten fehlt? Jeder Block wird einzeln weggenommen, dann alle zusammen.
   Rot, wenn die Seite schwarz bleibt, ein Fehler fällt oder irgendwo „undefined“, „NaN“, „null“ steht. Daten: die anonyme Fassung aus muster/.
   node abnahme/ausfall.mjs <Ordner mit baufertiger Seite (bauen.py läuft dort)> <Ordner mit d1.json d2.json d3.json> [Breite] [Fall …] */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright');
const W = path.resolve(process.argv[2]), M = path.resolve(process.argv[3]), breit = +(process.argv[4] || 1440), nur = process.argv.slice(5), lies = k => JSON.parse(fs.readFileSync(path.join(M, k + '.json'), 'utf8')), B2 = ['sh', 'pr', 'si', 'ab', 'ei', 'm', 'f', 'e'], B3 = ['kern', 'vorab', 'kom', 'ged', 'betr', 'bew', 'einst'];
/* So nennt der Bauer „rest“ ein fehlendes Stück (form/rest.js). */
const NG = { ...Object.fromEntries(Object.entries({ sh: 'stunde', pr: 'profile', si: 'signale', ab: 'ablaeufe', ei: 'einstellen', f: 'faelle', e: 'verlauf' }).map(([k, n]) => [k, [[n, 'nicht gelesen']]])), m: ['ziel', 'geht', 'folgen', 'plan', 'halt', 'kommt', 'kosten', 'gelernt', 'selbst'].map(n => ['motor ' + n, 'nicht gelesen']) };
const FAELLE = { alles: () => {}, ...Object.fromEntries(B2.map(k => ['d2.' + k, (b) => { b[k] = null; b.ng = NG[k]; }])), f_leer: b => { b.f = []; }, ...Object.fromEntries(B3.map(k => ['d3.' + k, (b, c) => { delete c[k]; }])),
  ohne_alles: (b, c) => { for (const k of B2) b[k] = null; b.ng = Object.values(NG).flat(); for (const k in c) delete c[k]; } };
/* Eine fehlende Lesung darf nie wie „alles in Ordnung“ aussehen: diese Sätze sind dann falsch. */
const LUEGE = { f: /Kein offener Fall|wartet hier nichts/, si: /heute still|davon haben gerade|0 Signale/, ab: /\b0 Abläufe|705 Abläufe/, ei: /nichts einzustellen|\b0 Einstellungen/, e: /noch kein Eintrag|\b0 Einträge/ };
const WEGE = ['modus:2', 'sim:1', 'sim:2', 'sim:3', 'sim:4', 'sim:5', 'gedR:1', 'gedR:2', 'modus:3', 'hor:0', 'hor:3', 'modus:1', 'modus:0', 'live', 'live', 'tourFall', 'tourEnde', 'legende', 'zu', 'liste', 'zu', ...['fuhrpark', 'zwilling', 'einsatzleitung', 'signale', 'kat', 'netz', 'g3', 'chefin'].flatMap(h => ['haus:' + h, 'raus']), 'folgen', 'folgenZu', ...[0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => ['motor:' + i, 'zu']), 'profile', 'zu', 'bahnhoefe', 'zu', 'josan', 'zu', 'einst:zwilling', 'einstZu', 'protokoll', 'zu', 'profil:el', 'profil:sa', 'profil:lo', 'profil:gf'];
/* Einmal bauen, dann nur die gepackten Datenblöcke tauschen: So ist es dieselbe Seite, nur mit einer Lücke. */
const bau = path.join(W, 'echt/bau'); fs.mkdirSync(bau, { recursive: true }); for (const x of fs.readdirSync(bau)) fs.unlinkSync(path.join(bau, x));
fs.writeFileSync(path.join(bau, 'haeuser.json'), JSON.stringify(lies('d1'))); fs.writeFileSync(path.join(bau, 'rest.json'), JSON.stringify(lies('d2'))); for (const [k, v] of Object.entries(lies('d3'))) fs.writeFileSync(path.join(bau, `zusatz-${k}.json`), JSON.stringify(v));
execFileSync('python3', [path.join(W, 'bauen.py')], { cwd: W }); const SEITE = fs.readFileSync(path.join(W, 'JOSAN-Planspiel-echt.html'), 'utf8'), pack = o => zlib.deflateRawSync(Buffer.from(JSON.stringify(o))).toString('base64');
const tausch = (h, id, o) => { const a = `<script type="text/plain" id="${id}">`, i = h.indexOf(a) + a.length; if (i < a.length) throw new Error('Block fehlt: ' + id); return h.slice(0, i) + pack(o) + h.slice(h.indexOf('</script>', i)); };
const br = await chromium.launch(); let rot = 0;
for (const [n, f] of Object.entries(FAELLE)) {
  if (nur.length && !nur.includes(n)) continue; const b = lies('d2'), c = lies('d3'); f(b, c); fs.writeFileSync(path.join(W, 'ausfall.html'), tausch(tausch(SEITE, 'd2', b), 'd3', c));
  const p = await br.newPage({ viewport: { width: breit, height: breit < 700 ? 844 : 900 } }), err = [], wort = new Map(); p.on('pageerror', e => err.push(String(e.message).slice(0, 120)));
  await p.goto('file://' + path.join(W, 'ausfall.html')); const da = await p.waitForFunction('window.FERTIG===1', null, { timeout: 12000 }).then(() => true, () => false);
  if (da) for (const d of WEGE) { await p.evaluate(x => act(x), d).catch(e => err.push(d + ': ' + String(e.message).slice(0, 120))); await p.waitForTimeout(120); for (const x of await p.evaluate(() => [...document.body.innerText.matchAll(/.{0,40}(?:undefined|NaN|\bnull\b|\[object).{0,30}/g)].map(q => q[0].trim()))) if (!wort.has(x)) wort.set(x, d); const T = await p.evaluate(() => document.body.innerText); for (const [k, r] of Object.entries(LUEGE)) if (b[k] === null) { const q = r.exec(T); if (q && !wort.has(q[0])) wort.set('FALSCH: ' + q[0], d); } }
  const gut = da && !err.length && !wort.size; if (!gut) rot++; console.log(gut ? 'grün' : 'ROT ', n.padEnd(10), da ? '' : 'SCHWARZ', [...new Set(err)].slice(0, 4).join(' | '), [...wort].slice(0, 8).map(q => q.join(' ← ')).join(' | '));
  if (process.env.BILD && da) { await p.waitForTimeout(500); await p.screenshot({ path: path.join(process.env.BILD, `ausfall-${n}-${breit}.png`) }); } await p.close(); }
await br.close(); console.log(rot ? rot + ' rot' : 'alles grün'); process.exit(rot ? 1 : 0);
