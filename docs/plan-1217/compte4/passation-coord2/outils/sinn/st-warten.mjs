// st-warten.mjs <ziel> : misst je Profil, wann die Stadt steht und wann nichts mehr « wird gelesen » sagt (Staging, Testkonto ; keine Namen in der Ausgabe)
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '1440', H = '900', MAX = '75'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true })
const { b, c, p, fehler, ende } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, vor: undefined })
const kons = []; p.on('console', (m) => { if (m.type() === 'error' || /planspiel-fassung/.test(m.text())) kons.push(m.text().slice(0, 200)) })
const schlecht = {}; p.on('response', (r) => { if (r.status() >= 400) { const k = r.status() + ' ' + new URL(r.url()).pathname; schlecht[k] = (schlecht[k] || 0) + 1 } })
await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }).catch(() => console.log('kein nav')); await p.waitForTimeout(3000)
await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')) }); await p.waitForTimeout(5000)
const t0 = Date.now(); await p.evaluate(() => { const x = [...document.querySelectorAll('[role=tab],button')].find((y) => (y.textContent || '').trim().startsWith('Planspiel')); x && x.click() })
let stadt = 0, fertig = 0, letzte = ''
while (Date.now() - t0 < +MAX * 1000) {
  await p.waitForTimeout(500)
  const f = p.frames().find((x) => /planspiel-fassung\/(stadt|index)|planspiel-fassung\/$/.test(x.url())); if (!f) continue
  const t = await f.evaluate(() => (document.body && document.body.innerText) || '').catch(() => ''); if (t.length < 200) continue
  if (!stadt) { stadt = Date.now() - t0; await p.screenshot({ path: ZIEL + '/w-stadt.png' }) }
  const n = (t.match(/wird gelesen/gi) || []).length; const s = `gelesen-offen=${n} fehlen=${(t.match(/(\d+) Angaben fehlen/) || [])[1] || '-'} nicht=${(t.match(/nicht gelesen/gi) || []).length}`
  if (s !== letzte) { console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s', s); letzte = s }
  if (!n && !fertig) { fertig = Date.now() - t0; await p.waitForTimeout(4000); await p.screenshot({ path: ZIEL + '/w-fertig.png' }); break }
}
if (!fertig) await p.screenshot({ path: ZIEL + '/w-ende.png' })
console.log('Stadt', (stadt / 1000).toFixed(1), 's ; fertig', fertig ? (fertig / 1000).toFixed(1) + ' s' : 'NICHT in ' + MAX + ' s', '; Fehler', JSON.stringify(schlecht), '\n' + kons.join('\n').slice(0, 2500))
await ende().catch(() => {}); process.exit(0)
