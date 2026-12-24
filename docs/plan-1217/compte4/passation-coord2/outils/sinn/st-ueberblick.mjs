// st-ueberblick.mjs <breite> <höhe> : wie lange sagt „Mein Überblick“ noch „wird gelesen“? Nur Zeiten und Anker, keine Namen.
import { oeffne } from './st-oeffnen.mjs'
const [, , W = '1440', H = '900'] = process.argv; const { p, ende, fehler } = await oeffne({ drole: process.env.DROLE || 'chefin', W: +W, H: +H, sw: 'block' })
await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(+(process.env.VOR || 3000))
const ruf = []; p.on('response', (r) => { const u = r.url(); if (/supabase/.test(u)) { const t = r.request().timing(); ruf.push([new URL(u).pathname.replace(/^\/(rest|functions|auth|storage)\/v1\//, '').slice(0, 46), r.status(), Math.round(t.responseEnd > 0 ? t.responseEnd : t.responseStart)]) } })
for (let runde = 1; runde <= 2; runde++) {
  await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')) }); const T = Date.now(); let letzte = ''; const n0 = ruf.length
  while (Date.now() - T < 30000) { const z = await p.evaluate(() => { const r = document.querySelector('[data-anker="mein-zwilling-neu"]') || document.querySelector('.content') || document.body, o = []; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) if (/wird (gelesen|geladen)/i.test(x.textContent) && x.parentElement.getClientRects().length) o.push((x.parentElement.closest('[data-anker]') || {}).dataset?.anker || x.parentElement.className); return { l: [...new Set(o)].join(','), n: r.innerText.length } }); if (z.l !== letzte) { console.log('Runde', runde, ((Date.now() - T) / 1000).toFixed(1) + ' s', 'lädt noch: [' + z.l + ']', z.n, 'Zeichen'); letzte = z.l } if (!z.l && Date.now() - T > 4000) break; await p.waitForTimeout(250) }
  console.log('Runde', runde, 'Ende', ((Date.now() - T) / 1000).toFixed(1), 's · Anfragen', ruf.length - n0, '· langsamste', JSON.stringify(ruf.slice(n0).sort((a, b) => b[2] - a[2]).slice(0, 6)))
  await p.evaluate(() => { history.pushState({}, '', '/lage'); dispatchEvent(new PopStateEvent('popstate')) }); await p.waitForTimeout(2500)
}
console.log('Fehler', fehler.length); await ende?.(); process.exit(0)
