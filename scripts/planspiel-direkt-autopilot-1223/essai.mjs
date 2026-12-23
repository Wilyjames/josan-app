// Autopilot im Direkt, im echten Browser: erfundene Datenbank (PGlite) → Sockel der App (lauf, kontext, dauerlauf) → gebaute Seite im Rahmen.
//   node essai.mjs <gebaute-seite.html> [bilder-ordner]
// Kein Netz nach außen, keine echte Datenbank, nichts wird geschrieben außer in der erfundenen Datenbank dieses Laufs.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'
import { PGlite } from '@electric-sql/pglite'
const { chromium } = createRequire(import.meta.url)('playwright'), REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), SEITE = path.resolve(process.argv[2]), BILD = process.argv[3]
const db = new PGlite(); await db.exec(`create table schichten(id int primary key, wert text); create table regeln(id int primary key, wert text); insert into schichten values (1,'erfunden A'); insert into regeln values (1,'Stufe 4')`)
let kaputt = ''
const HOST = `<!DOCTYPE html><meta charset=utf-8><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block}</style><iframe id=f src="/seite"></iframe><script type="module">
import { kontextNeu } from '/src/modules/planspielFassung/direkt/kontext.js'; import { dauerlaufNeu } from '/src/modules/planspielFassung/direkt/dauerlauf.js'; import { lesungFuerAutopilot } from '/src/modules/planspielFassung/direkt/autopilotLesung.js'
const sb = { from: (t) => { const q = { select: () => q, order: () => q, range: async () => { const r = await fetch('/lies/' + t); return r.ok ? { data: await r.json() } : { error: { message: 'nicht lesbar' } } } }; return q } }
const T = (name, braucht, liefert, tabellen, rechne) => ({ name, braucht, liefert, tabellen, rechne })
const teile = [T('plan', [], ['PLAN'], ['schichten'], async (K) => ({ PLAN: await K.alle('schichten') })), T('regeln', [], ['REGELN'], ['regeln'], async (K) => ({ REGELN: await K.alle('regeln') })),
  T('faelle', ['PLAN'], ['FAELLE'], [], async (K) => ({ FAELLE: K.PLAN })), T('ablaeufe', ['REGELN'], ['ABLAEUFE'], [], async (K) => ({ ABLAEUFE: K.REGELN })), T('rest', ['PLAN', 'REGELN'], ['D2'], [], async (K) => ({ D2: [K.PLAN, K.REGELN] })), T('kern', ['PLAN'], ['Z_kern'], [], async (K) => ({ Z_kern: { welt: { engagements: K.PLAN } } })), T('ged', ['REGELN'], ['Z_ged'], [], async (K) => ({ Z_ged: K.REGELN && { auto: { motor: { stufeMax: 3, einspruchStd: 24 }, seite: { global: [4, ''] } } } }))]
const f = document.getElementById('f'), bereit = () => new Promise((r) => { const n = () => (f.contentWindow.FERTIG ? r() : setTimeout(n, 50)); n() })
let letzte = null; const d = dauerlaufNeu({ teile, wiederMs: [], kontext: async (alt) => kontextNeu({ sb, alt }), fertig: async (s) => { await bereit(); letzte = lesungFuerAutopilot(s.K, teile); f.contentWindow.AUTO.lesung(letzte) } })
window.mensch = async (m) => { await bereit(); f.contentWindow.AUTO.mensch(m) }; window.geaendert = (t) => d.geaendert(t); window.gleiche = false
await bereit(); f.contentWindow.AUTO.fragen = () => window.gleiche ? { ...letzte } : d.start().then(() => letzte); await d.start(); window.VERBUNDEN = 1
</script>`
const srv = http.createServer(async (q, a) => {
  const u = decodeURIComponent(q.url.split('?')[0]), gib = (t, x, c = 200) => { a.writeHead(c, { 'content-type': t }); a.end(x) }
  if (u === '/') return gib('text/html', HOST); if (u === '/seite') return gib('text/html', fs.readFileSync(SEITE))
  const m = /^\/lies\/(schichten|regeln)$/.exec(u); if (m) return kaputt === m[1] ? gib('text/plain', '', 500) : gib('application/json', JSON.stringify((await db.query(`select * from ${m[1]} order by id`)).rows))
  if (/^\/src\/modules\/planspielFassung\/direkt\/\w+\.js$/.test(u)) return gib('text/javascript', fs.readFileSync(path.join(REPO, u)))
  gib('text/plain', '', 404)
}).listen(0, '127.0.0.1'); await new Promise((r) => srv.once('listening', r))
const URL0 = `http://127.0.0.1:${srv.address().port}/`, GF = { name: 'Geschäftsführung', darf: true }, b = await chromium.launch(); let rot = 0, gruen = 0
const pruefe = (n, ok, x) => { if (ok) gruen++; else { rot++; console.log('ROT', n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)) } }
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const cx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', timezoneId: 'America/New_York' }), p = await cx.newPage(), fehler = [], netz = []   // Gerät absichtlich in einer anderen Zeitzone
  p.on('pageerror', (e) => fehler.push(String(e).slice(0, 200))); p.on('request', (r) => { if (!r.url().startsWith(URL0) && !/^(blob|data):/.test(r.url())) netz.push(r.url()) })
  const T0 = Date.UTC(2026, 11, 23, 8, 0, 0); await p.clock.install({ time: T0 }); await p.goto(URL0)
  const F = () => p.frames().find((x) => x.url().endsWith('/seite')), warte = async (fn, arg) => { for (let i = 0; i < 400; i++) { if (await fn(arg).catch(() => false)) return true; await p.clock.runFor(50); await new Promise((r) => setTimeout(r, 15)) } return false }
  // Nach dem Laden zeichnet die Seite die Tafel zwei Sekunden lang mehrmals neu (gemessen: 14-mal). Erst danach klicken.
  const ruhig = async () => { await F().evaluate('window.neuGezeichnet=0;new MutationObserver(()=>{window.neuGezeichnet++}).observe(document.getElementById("tafelR"),{childList:true})'); for (let i = 0, still = 0, vor = -1; i < 60 && still < 7; i++) { await new Promise((r) => setTimeout(r, 100)); const n = await F().evaluate('window.neuGezeichnet'); still = n === vor ? still + 1 : 0; vor = n } }
  const offen = async () => { pruefe(w + ' verbunden', await warte(() => p.evaluate('window.VERBUNDEN'))); await F().evaluate('act("mauto:0")'); await ruhig() }, st = () => F().evaluate('AUTO.stand()'), text = () => F().evaluate('document.getElementById("tafelR").innerText'), minuten = (n) => p.clock.runFor(n * 60000)
  const klick = async (d) => { const l = F().locator(`#tafelR [data-do="${d}"]`).first(); await l.scrollIntoViewIfNeeded(); await l.click() }, bild = async (n) => { if (BILD) { await F().evaluate('(document.querySelector("#tafelR .ap-stand")||document.getElementById("tafelR")).scrollIntoView({block:"center"})'); await p.screenshot({ path: path.join(BILD, `${n}-${w}.png`) }) } }
  await offen(); await p.evaluate((m) => window.mensch(m), GF); let s = await st()
  pruefe(w + ' Alter von der echten Lesung', s.echt && s.alter === 0 && s.z === 1, s.alter); pruefe(w + ' Uhr von Berlin', s.gelesen === '09:00', s.gelesen)
  await minuten(50); await db.exec(`update schichten set wert='erfunden B'`); await p.evaluate(() => window.geaendert(['schichten'])); await minuten(0.1); await new Promise((r) => setTimeout(r, 200)); await minuten(0.1); s = await st()
  pruefe(w + ' eine Tabelle neu macht die anderen nicht jünger', s.alter === 50 && s.z === 1, s.alter); pruefe(w + ' Ziffern laufen ohne Klick mit', /50 Min\./.test(await F().evaluate('document.getElementById("apZeitA").textContent')))
  await minuten(9); s = await st(); pruefe(w + ' unter 60 läuft er', s.z === 1 && s.alter === 59, s.alter); await minuten(1.5); s = await st()
  pruefe(w + ' ab 60 hält er von selbst an', s.z === 2 && s.selbst === 'veraltet' && !s.lauf, [s.z, s.selbst, s.alter]); pruefe(w + ' Tafel sagt es', /Unterbrochen: Daten veraltet/.test(await text())); await bild('1-ausgesetzt')
  await klick('apFrei'); s = await st(); pruefe(w + ' Mensch ohne neue Daten: nein', s.z === 2 && /Noch nicht/.test(await text())); await F().evaluate('AUTO.lauf();AUTO.lauf()'); pruefe(w + ' nichts ausgeführt', (await st()).getan === 0)
  await p.evaluate(() => { window.gleiche = true }); const a0 = (await st()).alter; await klick('apLesen'); await warte(async () => /keine neueren Daten/.test(await text())); s = await st(); pruefe(w + ' dieselbe Kopie bleibt alt', s.alter >= a0 && s.z === 2, [a0, s.alter]); pruefe(w + ' und es wird gesagt', /keine neueren Daten/.test(await text()))
  await p.evaluate(() => { window.gleiche = false }); await klick('apLesen'); pruefe(w + ' neue Daten kommen an', await warte(async () => (await st()).alter < 5)); s = await st(); pruefe(w + ' neue Daten allein: bleibt unterbrochen', s.z === 2 && /bleibt unterbrochen/.test(await text())); await bild('2-neue-daten')
  await F().evaluate('AUTO.lauf()'); s = await st(); pruefe(w + ' ein Durchgang führt weiter nichts aus', s.z === 2 && s.getan === 0)
  await p.evaluate((m) => window.mensch(m), { name: 'Lager', darf: false }); pruefe(w + ' ohne Recht ist der Knopf zu', await F().evaluate('document.querySelector("#tafelR [data-do=apFrei]").disabled')); await F().evaluate('AUTO.frei()'); pruefe(w + ' ohne Recht: nein', (await st()).z === 2)
  await F().evaluate('S.profil="gf";AUTO.frei()'); pruefe(w + ' Ansicht als Geschäftsführung ist kein Recht', (await st()).z === 2)
  await p.reload(); await p.evaluate(() => 0); await offen(); await p.evaluate((m) => window.mensch(m), GF); s = await st(); pruefe(w + ' Neuladen gibt nicht frei', s.z === 2 && s.alter < 5 && s.spur.length > 3, [s.z, s.alter, s.spur.length])
  await klick('apFrei'); s = await st(); pruefe(w + ' neue Daten und Mensch: weiter', s.z === 1, s.grund); const e = s.spur.at(-1); pruefe(w + ' Spur nennt wer und welche Daten', e.was === 'freigegeben' && e.wer === 'Geschäftsführung' && e.lesung > T0, e); await bild('3-freigegeben')
  await F().evaluate('act("mauto:3")'); pruefe(w + ' eine Lesung ist kein Eingriff von Hand', !/Lesung · Eingriff/.test(await text())); pruefe(w + ' Spur steht im Protokoll', /Von einem Menschen freigegeben/i.test(await text()) && /Freigabe abgelehnt/i.test(await text())); if (BILD) await p.screenshot({ path: path.join(BILD, `4-spur-${w}.png`) })
  kaputt = 'regeln'; await p.evaluate(() => window.geaendert(['regeln'])); pruefe(w + ' ein Teil fehlt: hält an', await warte(async () => (await st()).selbst === 'luecke')); await F().evaluate('AUTO.frei()'); s = await st(); pruefe(w + ' mit Lücke keine Freigabe', s.z === 2 && s.fehlt.length === 3, s.fehlt)
  kaputt = ''; await p.evaluate(() => window.geaendert(['regeln'])); pruefe(w + ' Lücke zu', await warte(async () => (await st()).fehlt.length === 0)); pruefe(w + ' bleibt trotzdem unterbrochen', (await st()).z === 2); await F().evaluate('AUTO.frei()'); pruefe(w + ' danach frei', (await st()).z === 1)
  await F().evaluate('AUTO.sprung()'); s = await st(); pruefe(w + ' Probe-Uhr vor: veraltet', s.z === 2 && s.alter >= 1440, s.alter)
  pruefe(w + ' kein Fehler', !fehler.length, fehler); pruefe(w + ' kein Netz nach außen', !netz.length, netz); const breit = await F().evaluate('document.getElementById("seite").scrollWidth-document.getElementById("seite").clientWidth'); pruefe(w + ' nichts läuft quer', breit <= 0, breit); await cx.close()
  /* nicht verbunden: die Kopie allein */
  const q = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }); await q.goto('file://' + SEITE); await q.waitForFunction('window.FERTIG'); await q.evaluate('act("mauto:0")'); const Q = (x) => q.evaluate(x)
  const vor = await Q('AUTO.stand()'); await Q('AUTO.sprung()'); const alt = await Q('AUTO.alter()'); await Q('AUTO.lesen()'); const nach = await Q('AUTO.alter()'); await Q('AUTO.frei()'); const z = await Q('AUTO.stand()')
  pruefe(w + ' Kopie: Start wie bisher', vor.z === 1 && vor.alter === 0 && !vor.echt); pruefe(w + ' Kopie: „Neu lesen“ macht nicht jünger', nach === alt && alt >= 1440, [alt, nach]); pruefe(w + ' Kopie: Freigabe abgelehnt', z.z === 2, z.z); await q.close()
}
await b.close(); srv.close(); await db.close(); console.log(`${gruen} grün, ${rot} rot`); process.exit(rot ? 1 : 0)
