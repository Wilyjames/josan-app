// st-frisch.mjs <ziel> : wie st-warten, wartet aber, bis « vollständig gelesen » und der Stand von jetzt da steht (Staging, Testkonto ; keine Namen in der Ausgabe)
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '1440', H = '900', MAX = '75'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true })
const { b, c, p, fehler, ende } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, vor: undefined })
const kons = []; p.on('console', (m) => { if (m.type() === 'error' || /planspiel-fassung/.test(m.text())) kons.push(m.text().slice(0, 200)) })
const schlecht = {}; p.on('response', (r) => { if (r.status() >= 400) { const k = r.status() + ' ' + new URL(r.url()).pathname; schlecht[k] = (schlecht[k] || 0) + 1 } })
await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }).catch(() => console.log('kein nav')); await p.waitForTimeout(3000)
await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')) }); await p.waitForTimeout(5000)
const t0 = Date.now(); await p.evaluate(() => { const x = [...document.querySelectorAll('[role=tab],button')].find((y) => (y.textContent || '').trim().startsWith('Planspiel')); x && x.click() })
let stadt = 0, fertig = 0, letzte = '', letzterStand = ''
while (Date.now() - t0 < +MAX * 1000) {
  await p.waitForTimeout(500)
  const f = p.frames().find((x) => /planspiel-fassung\/(stadt|index)|planspiel-fassung\/$/.test(x.url())); if (!f) continue
  const t = await f.evaluate(() => (document.body && document.body.innerText) || '').catch(() => ''); if (t.length < 200) continue
  if (!stadt) { stadt = Date.now() - t0; await p.screenshot({ path: ZIEL + '/w-stadt.png' }) }
  const n = (t.match(/wird gelesen/gi) || []).length; const s = `gelesen-offen=${n} fehlen=${(t.match(/(\d+) Angaben fehlen/) || [])[1] || '-'} nicht=${(t.match(/nicht gelesen/gi) || []).length}`
  if (s !== letzte) { console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s', s); letzte = s }
  const st = (t.match(/Stand (\d\d:\d\d)/) || [])[1] || '-', voll = /vollständig gelesen/.test(t); const k = st + (voll ? ' vollständig' : ' liest noch'); if (k !== letzterStand) { console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s  Stand ' + k); letzterStand = k } if (voll && !fertig) { const j = new Date(), m = j.getHours() * 60 + j.getMinutes(), x = st.split(':'), d = m - (+x[0] * 60 + +x[1]); if (d >= 0 && d <= 2) { fertig = Date.now() - t0; await p.waitForTimeout(1500); await p.screenshot({ path: ZIEL + '/w-fertig.png' }); break } }
}
if (!fertig) await p.screenshot({ path: ZIEL + '/w-ende.png' })
console.log('Stadt', (stadt / 1000).toFixed(1), 's ; fertig', fertig ? (fertig / 1000).toFixed(1) + ' s' : 'NICHT in ' + MAX + ' s', '; Fehler', JSON.stringify(schlecht), '\n' + kons.join('\n').slice(0, 2500))
await ende().catch(() => {}); process.exit(0)
