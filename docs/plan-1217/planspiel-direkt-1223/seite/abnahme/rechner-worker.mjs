// Beweis für den Ausgangsstand (C2-SIM-KERN, 23.12.2026): rechnet der Worker dasselbe wie bauer/vorab.mjs, wie schnell, und geht ein Klick vor?
//   node muster/auspacken.mjs <ordner> ; node seite/abnahme/rechner-worker.mjs <ordner> [zusatz-vorab.json aus bauer/vorab.mjs]
import { createRequire } from 'node:module'; import path from 'node:path'; import http from 'node:http'; import fs from 'node:fs'; const { chromium } = createRequire(import.meta.url)('playwright')
const [M, ALT] = process.argv.slice(2), P = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), kq = fs.readFileSync(P + '/seite/kern/kern.js', 'utf8') + '\n' + fs.readFileSync(P + '/seite/rechner.js', 'utf8'), stand = fs.readFileSync(P + '/seite/stand.js', 'utf8'), R0 = stand.slice(stand.indexOf('const R = (() => {'), stand.indexOf('AN.hoerer.push('))
const d1 = JSON.parse(fs.readFileSync(M + '/d1.json')), z = JSON.parse(fs.readFileSync(M + '/d3.json'))
const html = `<!DOCTYPE html><meta charset=utf-8><script id="kq">${kq}</script><script>
const ZUSATZ={kern:${JSON.stringify(z.kern)}},MA=${JSON.stringify(d1.ma.map((m) => ({ n: m.n })))},BS=${JSON.stringify(d1.bs.map((m) => ({ n: m.n })))},toast=()=>{},AN={nr:0,hoerer:[],s:()=>RECHNER.AN0,zahl:()=>0};
const POST=[];{const O=window.Worker;window.Worker=class extends O{constructor(u){super(u);this.addEventListener('message',e=>{POST.push([performance.now(),e.data.k||'',e.data.vor||0,e.data.s,e.data.vorabFertig||0,e.data.r])})}}}
const T0=performance.now();${R0}
let stau=0,l=performance.now();setInterval(()=>{const n=performance.now();stau=Math.max(stau,n-l-20);l=n},20);
window.X={R,POST,T0,stau:()=>stau,AN}</script>`
const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(html) }).listen(0); const url = 'http://127.0.0.1:' + srv.address().port
const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', (e) => console.log('SEITENFEHLER', e.message)); await p.goto(url)
// ein Klick mitten im Vorrechnen
await p.waitForTimeout(6000)
const klick = await p.evaluate(async () => { const f = { art: 'woche' }, an = { ab: [3], aus: [], fz: [], gen: [] }, t = performance.now(); X.R.hole(f, an, 1); while (!X.R.hole(f, an, 1)) await new Promise((r) => setTimeout(r, 10)); return Math.round(performance.now() - t) }); console.log('Klick während des Vorrechnens beantwortet nach', klick, 'ms')
await p.waitForFunction(() => X.POST.some((x) => x[4]), null, { timeout: 120000 })
const e = await p.evaluate(() => { const v = X.POST.filter((x) => x[2]); return { erste: Math.round(v[0][0] - X.T0), faelle: Math.round(v.filter((x) => x[1].startsWith('[{"art":"fall"')).at(-1)[0] - X.T0), alle: Math.round(X.POST.find((x) => x[4])[0] - X.T0), n: v.length, stau: Math.round(X.stau()), aus: Object.fromEntries(v.map((x) => [x[1], x[5]])) } })
const alt = ALT ? JSON.parse(fs.readFileSync(ALT)) : {}; delete alt['#']; const { isDeepStrictEqual: gl } = await import('node:util'); const ks = Object.keys(alt); console.log('erste Antwort', e.erste, 'ms · alle Fälle', e.faelle, 'ms · fertig', e.alle, 'ms ·', e.n, 'Fragen · längster Stillstand der Seite', e.stau, 'ms'); console.log('gleich wie vorab.mjs:', ks.filter((k) => gl(alt[k], e.aus[k])).length + '/' + ks.length, 'zusätzlich', Object.keys(e.aus).filter((k) => !(k in alt)).length)
// neue Daten
const n = await p.evaluate(async () => { const K = ZUSATZ.kern, ma = MA.map((m) => m.n), bs = BS.map((m) => m.n), a = {}; a.nurUhr = X.R.neu({ ...K, jetzt: K.jetzt + 2 }, ma, bs); a.cacheDa = !!X.R.hole({ art: 'woche' }); a.viertel = X.R.neu({ ...structuredClone(K), jetzt: K.jetzt + 20 }, ma, bs); a.cacheWeg = !X.R.hole({ art: 'woche' }); const K3 = structuredClone(K); K3.welt.engagements.pop(); a.schicht = X.R.neu(K3, ma, bs); const t = performance.now(); let r; while (!(r = X.R.hole({ art: 'woche' }))) await new Promise((q) => setTimeout(q, 10)); a.nach = Math.round(performance.now() - t); a.n = r.lage.v.n; a.fremd = X.POST.filter((x) => x[3] === 1).length; return a }); console.log(JSON.stringify(n))
await b.close(); srv.close()
