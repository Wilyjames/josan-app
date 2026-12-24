// st-kopf.mjs <ziel.json> <breite> <höhe> <wege> : misst Kopf, Reiterleiste, Menü und untere Leiste der Test-App (Ort, Größe, Schrift, Farben). Kein Text, nur Längen.
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '360', H = '780', WEGE = 'lage,planung,entscheidungen,personal_docs,unterkunft,lohn,qm,projekte'] = process.argv
const { p, ende, fehler } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, sw: 'block' }); await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(4500)
const mass = () => p.evaluate(() => {
  const wurzeln = [...document.querySelectorAll('header, .mainbar, .zentrale-band, .zentrale-kopf, .tabbar, .botnav, nav, [role=navigation], .side')].filter((x) => x.getClientRects().length), seen = new Set(), aus = []
  for (const w of wurzeln) for (const e of [w, ...w.querySelectorAll('*')]) { if (seen.has(e) || !e.getClientRects().length || e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue; seen.add(e); const r = e.getBoundingClientRect(), s = getComputedStyle(e)
    if (r.bottom < 0 || r.top > innerHeight + 5 || r.right < 0 || r.left > innerWidth) continue
    aus.push([e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || '').trim().split(/\s+/).join('.'), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), s.fontSize, s.fontWeight, s.color, s.backgroundColor, s.padding, s.borderRadius].join('|')) }
  return aus })
const alles = {}
for (const w of WEGE.split(',')) { await p.evaluate((x) => { history.pushState({}, '', '/' + x); dispatchEvent(new PopStateEvent('popstate')) }, w); await p.waitForTimeout(+(process.env.WARTE || 5000)); await p.evaluate(() => scrollTo(0, 0)); alles[w] = await mass(); console.log(w, alles[w].length) }
fs.writeFileSync(ZIEL, JSON.stringify(alles)); console.log('Fehler', fehler.length); await ende?.(); process.exit(0)
