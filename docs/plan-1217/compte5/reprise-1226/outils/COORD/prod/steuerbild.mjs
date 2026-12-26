// steuerbild.mjs <ziel-ordner> <liste breite:hoehe:query:name:klick> : mein Prüfstand der Seite Zwilling-Steuerung (erfundene Daten)
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright')
const [, , Z, ...L] = process.argv; fs.mkdirSync(Z, { recursive: true }); const b = await chromium.launch()
for (const x of L) { const [w, h, q, name, klick, ganz] = x.split('|'), c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +(process.env.SKALA || 1), reducedMotion: process.env.RUHE ? 'reduce' : 'no-preference' }), p = await c.newPage(), f = []
  p.on('pageerror', (e) => f.push(String(e.message).slice(0, 200))); p.on('console', (m) => m.type() === 'error' && f.push(m.text().slice(0, 200)))
  await p.goto(`http://127.0.0.1:5199/src/modules/zwillingNeu/steuerung/__tests__/browser/steuerung.html?${q || ''}`, { waitUntil: 'load' }); await p.waitForSelector('.zst', { timeout: 60000 }); await p.waitForTimeout(1800)
  for (const k of (klick || '').split('>').filter(Boolean)) { await p.click(k, { timeout: 5000 }).catch((e) => f.push('klick ' + k + ' ' + String(e).slice(0, 80))); await p.waitForTimeout(700) }
  const quer = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, Math.round(document.querySelector('.zst').getBoundingClientRect().height)])
  await p.screenshot({ path: `${Z}/${name}.png`, fullPage: ganz === 'ganz' }); console.log(name, 'quer', quer[0], 'hoch', quer[1], f.length ? 'FEHLER ' + JSON.stringify([...new Set(f)].slice(0, 4)) : 'ohne Fehler'); await c.close() }
await b.close()
