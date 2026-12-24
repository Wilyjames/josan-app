// st-grund.mjs <ziel> <breite> <höhe> : Lage, Menü und untere Leiste der Test-App. Druckt nur Zahlen und die Namen der Menüpunkte (keine Personen).
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '360', H = '780'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true })
const { p, ende, fehler } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, sw: 'block' })
const ruh = (ms) => p.waitForTimeout(ms), bild = (n) => p.screenshot({ path: `${ZIEL}/${W}-${n}.png` }).catch(() => {})
await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }).catch(() => {}); await ruh(9000); await bild('lage')
console.log(JSON.stringify(await p.evaluate(() => { const u = [...document.querySelectorAll('nav, [role=navigation]')].filter((x) => x.getClientRects().length).map((x) => { const r = x.getBoundingClientRect(); return { oben: Math.round(r.top), hoehe: Math.round(r.height), breite: Math.round(r.width), punkte: [...x.querySelectorAll('button, a')].filter((b) => b.getClientRects().length).map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28)).slice(0, 12) } }); return { ueber: document.documentElement.scrollWidth - innerWidth, hoehe: document.documentElement.scrollHeight, leisten: u } })))
await ende?.(); console.log('Fehler der Seite', (fehler || []).length); process.exit(0)
