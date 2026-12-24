// st-nicht.mjs : wo steht « nicht gelesen » in der Lage ? (Testkonto, Staging ; Namen maskiert)
import { oeffne } from './st-oeffnen.mjs'
const { p, ende } = await oeffne({ drole: process.env.DROLE || 'master', W: 1440, H: 900, vor: undefined })
await p.waitForSelector('nav, [role=navigation]', { timeout: 90000 }).catch(() => {}); await p.waitForTimeout(+(process.env.WARTE || 25000))
const l = await p.evaluate(() => { const o = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode.nodeValue || ''; if (/nicht gelesen/i.test(t)) { let e = w.currentNode.parentElement, k = e; for (let i = 0; i < 4 && k && (k.innerText || '').length < 60; i++) k = k.parentElement; o.push(((k && k.innerText) || t).replace(/\s+/g, ' ').slice(0, 130) + ' ‹' + (e.closest('[data-anker]') || { getAttribute: () => '' }).getAttribute('data-anker') + '›' + (e.getClientRects().length ? '' : ' (unsichtbar)')) } } return o })
const z = {}; l.map((x) => x.replace(/[A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]+/g, 'N N')).forEach((x) => { z[x] = (z[x] || 0) + 1 }); for (const [k, n] of Object.entries(z)) console.log(n, k); console.log('gesamt', l.length)
await ende().catch(() => {}); process.exit(0)
