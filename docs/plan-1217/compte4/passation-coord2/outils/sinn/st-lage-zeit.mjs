// st-lage-zeit.mjs <ziel> <breite> <höhe> : wann hat die Lage der Test-App ihre Zahlen? Druckt nur Zeiten, Höhen, Zahl der Karten.
import fs from 'node:fs'; import { oeffne } from './st-oeffnen.mjs'
const [, , ZIEL, W = '360', H = '780'] = process.argv; fs.mkdirSync(ZIEL, { recursive: true }); const t0 = Date.now()
const { p, ende, fehler } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, sw: 'block' }); const t1 = Date.now()
let zuletzt = '', n = 0; const bis = Date.now() + +(process.env.BIS || 45000)
while (Date.now() < bis) {
  const z = await p.evaluate(() => { const r = document.querySelector('[data-anker="lage.neu"]') || document.querySelector('main') || document.body; const alle = [...r.querySelectorAll('*')];
    const skel = alle.filter((x) => /skel|shimmer|platzhalter|lade-/i.test(String(x.className?.baseVal ?? x.className ?? '')) && x.getClientRects().length).length
    const b = r.querySelector('[data-anker="lage.beidir"]'); return { neu: !!document.querySelector('[data-anker="lage.neu"]'), skel, hoehe: Math.round(r.getBoundingClientRect().height), ziffern: (r.innerText.match(/\d+/g) || []).length, beiDir: b ? b.innerText.replace(/\s+/g, ' ') : null } }).catch(() => null)
  const k = JSON.stringify(z); if (k !== zuletzt) { console.log(((Date.now() - t1) / 1000).toFixed(1), k); zuletzt = k; n = 0 } else n++
  if (z && z.neu && z.skel === 0 && n > 12) break
  await p.waitForTimeout(500)
}
await p.screenshot({ path: `${ZIEL}/${W}-lage-fertig.png` }); 
const hoch = await p.evaluate(() => { const r = document.querySelector('[data-anker="lage.neu"]'); return r ? Math.round(r.getBoundingClientRect().height) : 0 })
if (hoch > 0) { await p.setViewportSize({ width: +W, height: Math.min(3200, hoch + 420) }); await p.waitForTimeout(1200); await p.screenshot({ path: `${ZIEL}/${W}-lage-ganz.png` }) }
console.log('Anmeldung bis Seite', ((t1 - t0) / 1000).toFixed(1), 's · Fehler', (fehler || []).length); await ende?.(); process.exit(0)
