// st-seiten.mjs <ziel> <breite> <höhe> <weg,weg…> : öffnet Seiten der Test-App, Bild oben und Bild ganz. Druckt nur Höhe, Fehler, Menü.
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '360', H = '780', WEGE = 'mein_zwilling'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true })
const { p, ende, fehler } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, sw: 'block' }); await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(3500)
const leiste = await p.evaluate(() => [...document.querySelectorAll('nav, [role=navigation]')].filter((x) => x.getClientRects().length).map((x) => { const r = x.getBoundingClientRect(); return r.top > innerHeight - 140 ? x.innerText.split('\n').map((y) => y.trim()).filter(Boolean) : null }).filter(Boolean)); console.log('untere Leiste', JSON.stringify(leiste))
for (const w of WEGE.split(',')) {
  const t0 = Date.now(); await p.evaluate((x) => { history.pushState({}, '', '/' + x); dispatchEvent(new PopStateEvent('popstate')) }, w); await p.waitForTimeout(+(process.env.WARTE || 9000))
  const m = await p.evaluate(() => { const c = document.querySelector('main') || document.body; return { hoehe: Math.round(document.documentElement.scrollHeight), text: c.innerText.length, nicht: (c.innerText.match(/nicht gelesen/g) || []).length, laden: (c.innerText.match(/wird geladen|wird gelesen/gi) || []).length } })
  await p.screenshot({ path: `${ZIEL}/${W}-${w}.png` }); if (process.env.GANZ) { await p.setViewportSize({ width: +W, height: Math.min(4200, Math.max(+H, m.hoehe)) }); await p.waitForTimeout(900); await p.screenshot({ path: `${ZIEL}/${W}-${w}-ganz.png` }); await p.setViewportSize({ width: +W, height: +H }) }
  console.log(w, JSON.stringify(m), ((Date.now() - t0) / 1000).toFixed(1) + ' s')
}
console.log('Fehler', fehler.length, fehler.slice(0, 3).join(' | ').slice(0, 300)); await ende?.(); process.exit(0)
