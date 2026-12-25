// ============================================================
//  S7-EINS 23.12.2026 — CE QUE LA VILLE MONTRE, lu à l'écran, pour chaque question à un chiffre de Josan (src/modules/planspielFassung/josan/zahlen.js).
//  La page servie (public/planspiel-fassung/) dans un vrai navigateur, avec l'exemplaire anonyme du bus (noms et montants inventés). Elle n'écrit rien en base.
//    node scripts/planspiel-direkt-1223/josan-gleich.mjs <dossier d1.json d2.json d3.json> [--schreiben]
//  --schreiben : pose l'exemplaire réduit et les nombres lus à l'écran dans josan/__tests__/ ; le test gleich.test.js y compare Josan, question par question.
// ============================================================
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright'), WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), OEFF = path.join(WURZEL, 'public'), DAT = process.argv[2], ZIEL = path.join(WURZEL, 'src/modules/planspielFassung/josan/__tests__')
const D = Object.fromEntries(['d1', 'd2', 'd3'].map((k) => [k, JSON.parse(fs.readFileSync(path.join(DAT, k + '.json'), 'utf8'))]))
delete D.d3.vorab   // die Seite soll selbst rechnen: Die Vorberechnung im Muster stammt vom Kern, mit dem es gebaut wurde
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.json': 'application/json' }
const HUELLE = '<!DOCTYPE html><html lang="de"><meta charset="utf-8"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><script>window.POST=[];addEventListener("message",e=>POST.push(e.data))</script><iframe id="r" src="/planspiel-fassung/direkt.html"></iframe></html>'
const srv = http.createServer((q, a) => { const u = new URL(q.url, 'http://x').pathname, f = path.join(OEFF, u); if (u === '/') { a.writeHead(200, { 'content-type': ART['.html'] }); return a.end(HUELLE) } if (f.startsWith(OEFF) && fs.existsSync(f) && fs.statSync(f).isFile()) { a.writeHead(200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); return a.end(fs.readFileSync(f)) } a.writeHead(404); a.end() })
await new Promise((r) => srv.listen(0, '127.0.0.1', r))
const EIGEN = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(EIGEN) ? { executablePath: EIGEN } : {}), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), aus = { raeume: {}, texte: {}, faelle: {}, wege: {} }
try {
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => window.POST.some((m) => m.art === 'bereit'))
  await p.evaluate((d) => document.getElementById('r').contentWindow.postMessage({ von: 'josan-app', art: 'stand', quelle: 'direkt', gelesen: new Date().toISOString(), ...d }, location.origin), D)
  await p.waitForFunction(() => window.POST.some((m) => m.art === 'gezeigt'), null, { timeout: 45000 })
  let R = null; for (const f of p.frames().slice(2)) if (await f.evaluate(() => window.FERTIG === 1).catch(() => false)) R = f
  // les pièces : l'onglet de chaque pièce porte son nombre
  /* global HAUS, act, faelle, S, PROFIL, FALLE, opts */
  aus.raeume = await R.evaluate(() => Object.fromEntries(Object.keys(HAUS).filter((h) => !/^(ma|bs)\./.test(h)).map((h) => { act('haus:' + h); return [h, [...document.querySelectorAll('#raumtabs button')].map((x) => [x.title, +((x.querySelector('em') || {}).textContent || 0)])] })))
  aus.texte = await R.evaluate(() => { const t = (id) => ((document.getElementById(id) || {}).innerText || '').replace(/\s+/g, ' '), r = {}; act('raus'); r.werte = t('werte'); for (const h of ['g1', 'g2', 'g3', 'g4', 'g5']) { act('haus:' + h); r[h] = t('seite') } act('raus'); act('bahnhoefe'); r.bahnhoefe = t('fenster'); act('zu'); S.profil = 'uk'; act('modus:0'); r.uk = document.body.innerText.replace(/\s+/g, ' '); S.profil = 'gf'; act('modus:0'); return r })
  aus.faelle = await R.evaluate(() => Object.fromEntries(['gf', 'el', 'fp', 'uk', 'lo'].map((k) => { S.profil = k; return [k, faelle().map((f) => [f.id, f.f.ti, f.f.z])] })))
  // les Wege calculés par la page elle-même (son Worker), tels qu'elle les nomme
  await R.evaluate(() => { S.profil = 'gf' })
  for (const id of Object.keys(D.d3.kern.faelle)) aus.wege[id] = await R.evaluate(async (id) => { act('fallId:' + id); for (let i = 0; i < 100; i++) { const r = window.R ? window.R.fall(id) : null; if (r && r.gelesen) break; /* gerechnet, nicht die mitgelieferte Vorberechnung: die steht schon vorher da */ await new Promise((g) => setTimeout(g, 100)) } return opts().map((o) => [o.n, o.t]) }, id)
  // l'expérience avec chaque personne, dans les mots de la page
  /* global GED */
  aus.erfahrung = await R.evaluate((l) => Object.fromEntries(l.map((i) => [i, (GED.erfahrung(+i) || {}).satz || null])), Object.keys(D.d3.ged.p))
} finally { await b.close(); srv.close() }
if (process.argv.includes('--schreiben')) {
  const ohneBetrag = (t) => t.replace(/-?\d[\d.]*(?:,\d+)? €/g, '1,00 €'), d1 = D.d1, d2 = D.d2, k = D.d3.kern
  const GL = new Map(); d1.o.forEach((o, i) => { const q = JSON.stringify(o); if (!GL.has(q)) GL.set(q, i) })   // welche Einträge ungekürzt wortgleich sind, bleibt erkennbar
  const klein = { D1: { h: d1.h, def: d1.def, bahn: d1.bahn, ma: d1.ma.map((m) => ({ n: m.n })), bs: d1.bs.map((m) => ({ n: m.n })), o: d1.o.map((o) => ({ gl: GL.get(JSON.stringify(o)), a: o.a, n: o.n, k: o.k, f: o.f, w: o.a === 'schicht' ? (o.w || []).slice(0, 1) : [] })) }, D2: { sh: d2.sh, f: d2.f, pr: { l: { uk: { z: d2.pr.l.uk.z } } } }, kern: { ...k, tarif: {}, vertrag: {} }, ged: { p: Object.fromEntries(Object.entries(D.d3.ged.p).map(([i, e]) => [i, { n: e.n, zu: e.zu, g8: e.g8, dw: e.dw, bs: e.bs }])) } }
  fs.writeFileSync(path.join(ZIEL, 'stadt.b64'), zlib.deflateRawSync(ohneBetrag(JSON.stringify(klein)), { level: 9 }).toString('base64')); const { texte, ...rest } = aus
  fs.writeFileSync(path.join(ZIEL, 'stadt-bildschirm.json'), ohneBetrag(JSON.stringify({ was: 'Vom Bildschirm der Stadt gelesen (scripts/planspiel-direkt-1223/josan-gleich.mjs), Daten anonym.', ...rest, woche: Object.values(texte).join(' ') })))
} else console.log(JSON.stringify(aus, null, 1))
